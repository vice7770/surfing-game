/**
 * Tests only (foam-near, 2026-12-26): the live foam's GLSL run in JavaScript. Node has no graphics card, so the foam's passes are worked out here from the
 * shaders' own text, translated statement by statement, as `src/wave/gpu/wgslTestSupport.ts` does it for the sea's step. What the translation doesn't know
 * (a matrix but `mat4` times a vector, a new builtin, a struct in a struct) it refuses to translate.
 *
 * `glslProgram` translates one shader; every vector becomes so many plain numbers, which keeps a step of some 10,000 pieces at about a second.
 * `foamCard` is a stand-in renderer for `FoamPass`, `FoamState`, `FoamPile` and `FoamMotion`: their own code runs on it unchanged. Its textures hold 32 bit
 * numbers (the card's half floats are coarser); between two stores all is worked out in 64.
 */
import { AdditiveBlending, Color, FloatType, LinearFilter, Points, RepeatWrapping, UnsignedByteType, type BufferGeometry, type Mesh, type RawShaderMaterial, type Scene, type Texture, type WebGLRenderer, type WebGLRenderTarget } from 'three';

// ---------------------------------------------------------------- reading the text

interface Kind { base: 'float' | 'int' | 'uint' | 'bool' | 'sampler' | 'void'; size: number; array?: number }
interface Node { op: string; name?: string; a?: Node; b?: Node; c?: Node; list?: Node[]; kind?: Kind }
interface Param { name: string; kind: Kind; out: boolean }
interface Declared { name: string; kind: Kind; value?: Node }
interface Statement { op: string; a?: Node; body?: Statement[]; other?: Statement[]; first?: Statement; next?: Node; vars?: Declared[] }
interface Routine { name: string; kind: Kind; params: Param[]; body: Statement[] }
interface Program { uniforms: Declared[]; ins: (Declared & { flat: boolean })[]; outs: Declared[]; globals: Declared[]; routines: Map<string, Routine> }

const KINDS: Record<string, Kind> = { void: { base: 'void', size: 0 }, mat4: { base: 'float', size: 16 }, sampler2D: { base: 'sampler', size: 1 }, float: { base: 'float', size: 1 }, int: { base: 'int', size: 1 }, uint: { base: 'uint', size: 1 }, bool: { base: 'bool', size: 1 } };
for (const n of [2, 3, 4]) { KINDS[`vec${n}`] = { base: 'float', size: n }; KINDS[`ivec${n}`] = { base: 'int', size: n }; KINDS[`uvec${n}`] = { base: 'uint', size: n }; KINDS[`bvec${n}`] = { base: 'bool', size: n }; }
const POWER: Record<string, number> = { '||': 1, '^^': 2, '&&': 3, '|': 4, '^': 5, '&': 6, '==': 7, '!=': 7, '<': 8, '>': 8, '<=': 8, '>=': 8, '<<': 9, '>>': 9, '+': 10, '-': 10, '*': 11, '/': 11, '%': 11 };

/** The defines with their words put in, and the comments gone. */
function plain(text: string): string {
  text = text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
  const out: string[] = [], words: { name: string; params?: string[]; body: string }[] = [];
  for (let line of text.split('\n')) {
    const made = line.match(/^\s*#define (\w+)(?:\(([^)]*)\))? (.*)$/);
    if (made) { words.push({ name: made[1], params: made[2]?.split(',').map((p) => p.trim()), body: made[3] }); continue; }
    if (/^\s*#/.test(line)) throw new Error(`GLSL not known here: ${line}`);
    for (const { name, params, body } of words) for (let at = line.search(new RegExp(`\\b${name}\\b`)); at >= 0; at = line.search(new RegExp(`\\b${name}\\b`))) {
      let end = at + name.length, put = body;
      if (params) {
        end = line.indexOf('(', end) + 1;
        const args: string[] = [];
        for (let deep = 1, from = end; deep > 0; end += 1) { const c = line[end]; if (c === '(') deep += 1; if (c === ')') deep -= 1; if ((c === ',' && deep === 1) || deep === 0) { args.push(line.slice(from, end)); from = end + 1; } }
        params.forEach((param, k) => { put = put.replace(new RegExp(`\\b${param}\\b`, 'g'), () => `( ${args[k]} )`); });
      }
      line = line.slice(0, at) + put + line.slice(end);
    }
    out.push(line);
  }
  return out.join('\n');
}

function read(text: string): Program {
  const words = plain(text).match(/0x[\da-fA-F]+u?|\d+\.?\d*(?:[eE][+-]?\d+)?u?|\.\d+|[A-Za-z_]\w*|<<=|>>=|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||\^\^|[-+*/%&|^]=|[^\s]/g) ?? [];
  let at = 0;
  const peek = (ahead = 0) => words[at + ahead], take = () => words[at++];
  const want = (word: string) => { if (take() !== word) throw new Error(`GLSL: "${word}" wanted, not "${words[at - 1]}" after "${words.slice(Math.max(0, at - 12), at - 1).join(' ')}"`); };
  const got = (word: string) => { if (peek() !== word) return false; at += 1; return true; };
  const constants = new Map<string, number>();
  // A struct is taken apart at once: `Look k` is so many variables `k$crest`, `k$wave`..., wherever `k` stands. A name is a struct's everywhere or nowhere.
  const structs = new Map<string, Declared[]>(), taken = new Map<string, Declared[]>();
  const apart = (name: string, fields: Declared[]): Declared[] => { taken.set(name, fields); return fields.map((field) => ({ name: `${name}$${field.name}`, kind: field.kind })); };
  const whole = (): number => { const of = (n: Node): number => { if (n.op === 'number') return Number(n.name); if (n.op === 'name' && constants.has(n.name!)) return constants.get(n.name!)!; const [p, q] = [of(n.a!), of(n.b!)]; return n.op === '*' ? p * q : n.op === '+' ? p + q : p - q; }; return of(ternary()); };
  const kindOf = (): Kind => { const word = take(), kind = KINDS[word]; if (!kind) throw new Error(`GLSL type not known here: ${word}`); if (!got('[')) return kind; const array = whole(); want(']'); return { ...kind, array }; };

  const args = (): Node[] => { const list: Node[] = []; while (!got(')')) { const node = assignment(), fields = node.op === 'name' && taken.get(node.name!); if (fields) list.push(...fields.map((field): Node => ({ op: 'name', name: `${node.name}$${field.name}` }))); else list.push(node); got(','); } return list; };
  const primary = (): Node => {
    const word = take();
    if (word === '(') { const node = assignment(); want(')'); return node; }
    if (/^[\d.]/.test(word)) { const kind = /u$/.test(word) ? KINDS.uint : /^0x|^\d+$/.test(word) ? KINDS.int : KINDS.float; return { op: 'number', name: String(Number(word.replace(/u$/, ''))), kind }; }
    if (word === 'true' || word === 'false') return { op: 'number', name: word, kind: KINDS.bool };
    if (KINDS[word]) {
      let kind = KINDS[word];
      if (got('[')) { const array = peek() === ']' ? 0 : whole(); want(']'); kind = { ...kind, array }; }
      want('(');
      return { op: 'make', kind, list: args() };
    }
    if (got('(')) return { op: 'call', name: word, list: args() };
    return { op: 'name', name: word };
  };
  const suffix = (): Node => {
    let node = primary();
    for (;;) {
      if (got('[')) { node = { op: 'at', a: node, b: assignment() }; want(']'); } else if (got('.')) node = node.op === 'name' && taken.has(node.name!) ? { op: 'name', name: `${node.name}$${take()}` } : { op: 'part', a: node, name: take() };
      else if (peek() === '++' || peek() === '--') node = { op: 'step', name: take()[0], a: node };
      else return node;
    }
  };
  const unary = (): Node => {
    if (got('-')) return { op: 'minus', a: unary() };
    if (got('+')) return unary();
    if (got('!')) return { op: 'not', a: unary() };
    if (got('~')) return { op: 'flip', a: unary() };
    return suffix();
  };
  const binary = (least: number): Node => {
    let node = unary();
    for (let power = POWER[peek()]; power >= least; power = POWER[peek()]) node = { op: take(), a: node, b: binary(power + 1) };
    return node;
  };
  const ternary = (): Node => { const node = binary(1); if (!got('?')) return node; const b = assignment(); want(':'); return { op: '?', a: node, b, c: assignment() }; };
  const assignment = (): Node => {
    const node = ternary(), word = peek();
    if (word === '=') { at += 1; return { op: '=', a: node, b: assignment() }; }
    if (/^([-+*/%&|^]|<<|>>)=$/.test(word ?? '')) { at += 1; return { op: '=', a: node, b: { op: word.slice(0, -1), a: node, b: assignment() } }; }
    return node;
  };
  const declared = (kind: Kind): Declared[] => {
    const vars: Declared[] = [];
    do {
      const name = take();
      let own = kind;
      if (got('[')) { own = { ...kind, array: whole() }; want(']'); }
      vars.push({ name, kind: own, value: got('=') ? assignment() : undefined });
    } while (got(','));
    want(';');
    return vars;
  };
  const statement = (): Statement => {
    if (got('{')) { const body: Statement[] = []; while (!got('}')) body.push(statement()); return { op: 'block', body }; }
    if (got('if')) { want('('); const a = assignment(); want(')'); const body = [statement()]; return { op: 'if', a, body, other: got('else') ? [statement()] : undefined }; }
    if (got('for')) {
      want('(');
      const first = statement(), a = peek() === ';' ? undefined : assignment();
      want(';');
      const next = peek() === ')' ? undefined : assignment();
      want(')');
      return { op: 'for', first, a, next, body: [statement()] };
    }
    if (got('return')) { const a = peek() === ';' ? undefined : assignment(); want(';'); return { op: 'return', a }; }
    for (const op of ['discard', 'break', 'continue']) if (got(op)) { want(';'); return { op }; }
    if (got(';')) return { op: 'block', body: [] };
    if (structs.has(peek()) && peek(2) === ';') { const vars = apart(peek(1), structs.get(peek())!); at += 3; return { op: 'declare', vars }; }
    const constant = got('const');
    if (constant || (KINDS[peek()] && (/^[A-Za-z_]/.test(peek(1)) || peek(1) === '['))) return { op: 'declare', vars: declared(kindOf()) };
    const a = assignment();
    want(';');
    return { op: 'do', a };
  };

  const program: Program = { uniforms: [], ins: [], outs: [], globals: [], routines: new Map() };
  while (at < words.length) {
    if (got(';')) continue;
    if (got('precision')) { while (take() !== ';') { /* the words of the line */ } continue; }
    if (got('layout')) while (take() !== ')') { /* where it goes: the order says it */ }
    const flat = got('flat');
    if (got('uniform')) { got('highp'); program.uniforms.push(...declared(kindOf())); continue; }
    if (got('in')) { program.ins.push(...declared(kindOf()).map((v) => ({ ...v, flat }))); continue; }
    if (got('out')) { got('highp'); program.outs.push(...declared(kindOf())); continue; }
    if (got('const')) { const vars = declared(kindOf()); for (const v of vars) if (v.value?.op === 'number') constants.set(v.name, Number(v.value.name)); program.globals.push(...vars); continue; }
    if (got('struct')) {
      const name = take(), fields: Declared[] = [];
      want('{');
      while (!got('}')) fields.push(...declared(kindOf()));
      want(';');
      structs.set(name, fields);
      continue;
    }
    const kind = kindOf();
    if (peek(1) !== '(') { program.globals.push(...declared(kind)); continue; }
    const name = take(), params: Param[] = [];
    want('(');
    while (!got(')')) {
      got('const');
      const out = got('out');
      got('in');
      if (structs.has(peek())) { const fields = structs.get(take())!; params.push(...apart(take(), fields).map((field) => ({ ...field, out }))); got(','); continue; }
      let own = kindOf();
      const param = take();
      if (got('[')) { own = { ...own, array: whole() }; want(']'); }
      params.push({ name: param, kind: own, out });
      got(',');
    }
    if (got(';')) continue;
    if (program.routines.has(name)) throw new Error(`GLSL: two of ${name}`);
    want('{');
    const body: Statement[] = [];
    while (!got('}')) body.push(statement());
    program.routines.set(name, { name, kind, params, body });
  }
  return program;
}

// ---------------------------------------------------------------- writing it as JavaScript

/** A value: what it is, and a JavaScript expression without side effects for each of its numbers (an array: its name alone). */
interface Value { kind: Kind; of: string[] }
/** The most numbers a routine hands back. */
const HANDED = 40;
const PARTS = ['xyzw', 'rgba', 'stpq'];
const ONE: Record<string, (x: string) => string> = {
  floor: (x) => `Math.floor(${x})`, ceil: (x) => `Math.ceil(${x})`, sqrt: (x) => `Math.sqrt(${x})`, exp: (x) => `Math.exp(${x})`, exp2: (x) => `Math.pow(2, ${x})`, log2: (x) => `Math.log2(${x})`, log: (x) => `Math.log(${x})`,
  sin: (x) => `Math.sin(${x})`, cos: (x) => `Math.cos(${x})`, tan: (x) => `Math.tan(${x})`, abs: (x) => `Math.abs(${x})`, sign: (x) => `Math.sign(${x})`,
};

/** The program's text as the body of a function of (texel, smooth, got, gone, smoothstep): see `glslProgram`. */
export function glslToJs(text: string): { js: string; program: Program } {
  const program = read(text);
  const lines: string[] = [];
  let count = 0;
  const put = (line: string) => { lines.push(line); };
  type Scope = Map<string, Value>;
  let scopes: Scope[] = [new Map()];
  const look = (name: string): Value => { for (let k = scopes.length - 1; k >= 0; k -= 1) { const v = scopes[k].get(name); if (v) return v; } throw new Error(`GLSL: ${name} is not known`); };
  const own = (name: string, kind: Kind): Value => {
    count += 1;
    const value: Value = { kind, of: kind.array !== undefined ? [`${name}$${count}`] : Array.from({ length: Math.max(1, kind.size) }, (_, k) => `${name}$${count}_${k}`) };
    scopes[scopes.length - 1].set(name, value);
    return value;
  };
  /** An expression that is used more than once, or later, gets a name. */
  const named = (code: string): string => { count += 1; put(`const t${count} = ${code};`); return `t${count}`; };
  const held = (code: string): string => (/^(t\d+|-?\d[\d.e+-]*|true|false)$/.test(code) ? code : named(code));
  const all = (value: Value): Value => ({ kind: value.kind, of: value.kind.array === undefined && value.kind.base !== 'sampler' ? value.of.map(held) : value.of });
  const spread = (value: Value, size: number): string[] => (value.of.length === size ? value.of : Array.from({ length: size }, () => value.of[0]));
  const turned = (value: Value, base: Kind['base']): string[] => {
    const from = value.kind.base;
    if (from === base) return value.of;
    if (base === 'bool') return value.of.map((v) => `(${v} !== 0)`);
    if (from === 'bool') return value.of.map((v) => `(${v} ? 1 : 0)`);
    if (base === 'float') return value.of;
    return value.of.map((v) => (base === 'uint' ? `(Math.trunc(${v}) >>> 0)` : `(Math.trunc(${v}) | 0)`));
  };
  const inBlock = (run: () => void): void => { scopes.push(new Map()); try { run(); } finally { scopes.pop(); } };

  const arithmetic = (op: string, base: Kind['base'], p: string, q: string): string => {
    if (base === 'float') { if (op === '%') throw new Error('GLSL: % of floats'); return `(${p} ${op} ${q})`; }
    const end = base === 'uint' ? '>>> 0' : '| 0';
    if (op === '*') return `(Math.imul(${p}, ${q}) ${end})`;
    if (op === '/') return `(Math.trunc(${p} / ${q}) ${end})`;
    if (op === '>>') return base === 'uint' ? `(${p} >>> ${q})` : `(${p} >> ${q})`;
    return `((${p} ${op} ${q}) ${end})`;
  };

  const call = (name: string, given: Node[]): Value => {
    const routine = program.routines.get(name);
    if (routine) {
      const passed: string[] = [], backs: { node: Node; kind: Kind }[] = [];
      routine.params.forEach((param, k) => {
        if (param.kind.array === undefined && param.out) { backs.push({ node: given[k], kind: param.kind }); return; }
        passed.push(...all(value(given[k])).of);
      });
      const { kind } = routine;
      if (kind.size === 1 && backs.length === 0) return { kind, of: [named(`${name}_(${passed.join(', ')})`)] };
      put(`${name}_(${passed.join(', ')});`);
      let k = 0;
      const back = (from: Kind): Value => ({ kind: from, of: Array.from({ length: from.size }, () => { k += 1; return named(`r${k - 1}`); }) });
      const result = back(kind), others = backs.map((b) => back(b.kind));
      backs.forEach(({ node }, n) => store(node, others[n]));
      return result;
    }
    if (name === 'texelFetch' || name === 'textureLod') {
      const [sheet, at] = given.slice(0, 2).map(value);
      put(`${name === 'texelFetch' ? 'texel' : 'smooth'}(${sheet.of[0]}, ${at.of.join(', ')});`);
      return { kind: KINDS.vec4, of: ['got[0]', 'got[1]', 'got[2]', 'got[3]'].map(named) };
    }
    if (name === 'textureSize') { const [sheet] = value(given[0]).of; return { kind: KINDS.ivec2, of: [`${sheet}.width`, `${sheet}.height`] }; }
    const values = given.map((node) => all(value(node)));
    const [a, b, c] = values, size = Math.max(...values.map((v) => v.of.length)), kind: Kind = { base: a.kind.base, size };
    const each = (make: (p: string, q: string, r: string) => string): Value => {
      const [p, q, r] = [a, b ?? a, c ?? a].map((v) => spread(v, size));
      return { kind, of: p.map((_, k) => make(p[k], q[k], r[k])) };
    };
    const squares = () => a.of.map((v) => `${v} * ${v}`).join(' + ');
    if (ONE[name]) return each(ONE[name]);
    switch (name) {
      case 'fract': return each((x) => `(${x} - Math.floor(${x}))`);
      case 'min': case 'max': return each((x, y) => `Math.${name}(${x}, ${y})`);
      case 'pow': return each((x, y) => `Math.pow(${x}, ${y})`);
      case 'mod': return each((x, y) => `(${x} - ${y} * Math.floor(${x} / ${y}))`);
      case 'step': return each((edge, x) => `(${x} < ${edge} ? 0 : 1)`);
      case 'clamp': return each((x, low, high) => `Math.min(Math.max(${x}, ${low}), ${high})`);
      case 'mix': return each((x, y, t) => `(${x} * (1 - ${t}) + ${y} * ${t})`);
      case 'smoothstep': { const v = each((from, to, x) => `smoothstep(${from}, ${to}, ${x})`); return { kind: { base: 'float', size }, of: v.of }; }
      case 'dot': return { kind: KINDS.float, of: [`(${a.of.map((v, k) => `${v} * ${b.of[k]}`).join(' + ')})`] };
      case 'length': return { kind: KINDS.float, of: [`Math.sqrt(${squares()})`] };
      case 'distance': return { kind: KINDS.float, of: [`Math.hypot(${a.of.map((v, k) => `${v} - ${b.of[k]}`).join(', ')})`] };
      case 'normalize': { const long = named(`Math.sqrt(${squares()})`); return { kind, of: a.of.map((v) => `(${v} / ${long})`) }; }
      case 'any': return { kind: KINDS.bool, of: [`(${a.of.join(' || ')})`] };
      case 'all': return { kind: KINDS.bool, of: [`(${a.of.join(' && ')})`] };
      case 'lessThan': case 'greaterThan': return { kind: { base: 'bool', size }, of: a.of.map((v, k) => `(${v} ${name === 'lessThan' ? '<' : '>'} ${b.of[k]})`) };
      default: throw new Error(`GLSL: ${name}() is not known here`);
    }
  };

  /** The code of `make` runs only when `when` holds. */
  const only = (when: string, make: () => void, other?: () => void) => { put(`if (${when}) {`); inBlock(make); if (other) { put('} else {'); inBlock(other); } put('}'); };

  const value = (node: Node): Value => {
    switch (node.op) {
      case 'number': return { kind: node.kind!, of: [node.name!] };
      case 'name': return look(node.name!);
      case 'minus': { const v = value(node.a!); return { kind: v.kind, of: v.of.map((x) => (v.kind.base === 'float' ? `(-${x})` : `(-${x} | 0)`)) }; }
      case 'not': return { kind: KINDS.bool, of: [`(!${value(node.a!).of[0]})`] };
      case 'flip': { const v = value(node.a!); return { kind: v.kind, of: v.of.map((x) => `(~${x})`) }; }
      case 'part': {
        const v = value(node.a!), letters = node.name!.split(''), set = PARTS.find((p) => letters.every((l) => p.includes(l)))!;
        return { kind: { base: v.kind.base, size: letters.length }, of: letters.map((l) => v.of[set.indexOf(l)]) };
      }
      case 'at': {
        const v = value(node.a!), index = value(node.b!).of[0], kind: Kind = { base: v.kind.base, size: 1 };
        if (v.kind.array !== undefined) { const i = held(index), many = v.kind.size; return { kind: { base: v.kind.base, size: many }, of: Array.from({ length: many }, (_, k) => (many === 1 ? `${v.of[0]}[${i}]` : `${v.of[0]}[${many} * ${i} + ${k}]`)) }; }
        if (v.kind.size === 16) return { kind: KINDS.vec4, of: v.of.slice(4 * Number(index), 4 * Number(index) + 4) };
        if (/^\d+$/.test(index)) return { kind, of: [v.of[Number(index)]] };
        const i = held(index);
        // A part of an array's vector, by number: the array holds them side by side, and can be written to.
        const place = v.of[0].match(/^(.+)\[(.+) \+ 0\]$/);
        if (place) return { kind, of: [`${place[1]}[${place[2]} + ${i}]`] };
        return { kind, of: [`(${v.of.slice(0, -1).map((x, k) => `${i} === ${k} ? ${x} : `).join('')}${v.of[v.of.length - 1]})`] };
      }
      case 'make': {
        const kind = node.kind!, list = node.list!.flatMap((n) => turned(value(n), kind.base));
        if (kind.array !== undefined) return { kind: { ...kind, array: list.length / kind.size }, of: [`[${list.join(', ')}]`] };
        if (list.length === 1 && kind.size > 1) { const one = held(list[0]); return { kind, of: Array.from({ length: kind.size }, () => one) }; }
        if (list.length < kind.size) throw new Error(`GLSL: too few numbers for a vector of ${kind.size}`);
        return { kind, of: list.slice(0, kind.size) };
      }
      case 'call': return call(node.name!, node.list!);
      case '=': store(node.a!, value(node.b!)); return value(node.a!);
      case 'step': { const v = value(node.a!), was = named(v.of[0]); store(node.a!, { kind: v.kind, of: [`(${was} ${node.name} 1)`] }); return { kind: v.kind, of: [was] }; }
      case '&&': case '||': {
        const first = value(node.a!).of[0];
        count += 1;
        const name = `t${count}`;
        put(`let ${name} = ${first};`);
        only(node.op === '&&' ? name : `!${name}`, () => put(`${name} = ${value(node.b!).of[0]};`));
        return { kind: KINDS.bool, of: [name] };
      }
      case '?': {
        const when = value(node.a!).of[0], first = count + 1;
        count += 4;
        // The kind is only known once a side is written: the line that makes the names is put in afterwards.
        const at = lines.length;
        put('');
        let kind: Kind = KINDS.float;
        const side = (n: Node) => () => { const v = value(n); kind = v.kind; v.of.forEach((x, k) => put(`t${first + k} = ${x};`)); };
        only(when, side(node.b!), side(node.c!));
        const of = Array.from({ length: kind.size }, (_, k) => `t${first + k}`);
        lines[at] = `let ${of.map((n) => `${n} = 0`).join(', ')};`;
        return { kind, of };
      }
      default: {
        let p = value(node.a!), q = value(node.b!);
        if (node.op === '*' && p.kind.size === 16 && q.kind.size === 4) { const by = all(q).of, m = p.of; return { kind: KINDS.vec4, of: [0, 1, 2, 3].map((row) => `(${by.map((b, column) => `${m[4 * column + row]} * ${b}`).join(' + ')})`) }; }
        const size = Math.max(p.of.length, q.of.length), { base } = p.kind;
        if (p.kind.base !== q.kind.base && !['<<', '>>'].includes(node.op)) throw new Error(`GLSL: ${p.kind.base} ${node.op} ${q.kind.base}`);
        if (['==', '!='].includes(node.op)) return { kind: KINDS.bool, of: [`(${p.of.map((v, k) => `${v} ${node.op}= ${q.of[k]}`).join(node.op === '==' ? ' && ' : ' || ')})`] };
        if (['<', '>', '<=', '>='].includes(node.op)) return { kind: KINDS.bool, of: [`(${p.of[0]} ${node.op} ${q.of[0]})`] };
        if (p.of.length < size) p = all(p);
        if (q.of.length < size) q = all(q);
        const x = spread(p, size), y = spread(q, size);
        return { kind: { base, size }, of: x.map((v, k) => arithmetic(node.op, base, v, y[k])) };
      }
    }
  };

  const store = (node: Node, from: Value): void => {
    const to = value(node);
    // All of it is read before any of it is written.
    const codes = to.of.length > 1 ? spread(from, to.of.length).map(held) : from.of;
    to.of.forEach((name, k) => put(`${name} = ${codes[k]};`));
  };

  const zero = (kind: Kind) => (kind.array !== undefined ? `new Float64Array(${kind.array * kind.size})` : kind.base === 'bool' ? 'false' : '0');
  const declare = ({ name, kind, value: first }: Declared) => {
    const from = first && value(first), codes = from && (kind.array !== undefined ? from.of : spread(from, kind.size).map(held)), made = own(name, kind);
    put(`let ${made.of.map((n, k) => `${n} = ${codes?.[k] ?? zero(kind)}`).join(', ')};`);
  };
  let back: Routine;
  const outsOf = (routine: Routine) => routine.params.filter((p) => p.out && p.kind.array === undefined);
  const leave = (result?: Value) => {
    const outs = outsOf(back);
    if (back.kind.size === 1 && outs.length === 0) { put(`return ${result!.of[0]};`); return; }
    const handed = [...(result ? result.of : []), ...outs.flatMap((p) => look(p.name).of)];
    if (handed.length > HANDED) throw new Error('GLSL: a routine hands back too much');
    handed.map((v) => v).forEach((v, k) => put(`r${k} = ${v};`));
    put('return;');
  };
  let loops = 0;
  const inside: number[] = [];
  const write = (s: Statement): void => {
    switch (s.op) {
      case 'block': put('{'); inBlock(() => s.body!.forEach(write)); put('}'); break;
      case 'declare': s.vars!.forEach(declare); break;
      case 'do': value(s.a!); break;
      case 'if': only(value(s.a!).of[0], () => s.body!.forEach(write), s.other && (() => s.other!.forEach(write))); break;
      case 'for': {
        loops += 1;
        const loop = loops;
        put('{');
        inBlock(() => {
          write(s.first!);
          put(`l${loop}: while (true) {`);
          if (s.a) put(`if (!${value(s.a).of[0]}) break;`);
          put(`n${loop}: {`);
          inside.push(loop);
          inBlock(() => s.body!.forEach(write));
          inside.pop();
          put('}');
          if (s.next) value(s.next);
          put('}');
        });
        put('}');
        break;
      }
      case 'break': put(`break l${inside[inside.length - 1]};`); break;
      case 'continue': put(`break n${inside[inside.length - 1]};`); break;
      case 'discard': put('throw gone;'); break;
      case 'return': if (s.a) leave(all(value(s.a))); else leave(); break;
      default: throw new Error(`GLSL: ${s.op}`);
    }
  };

  put(`let ${Array.from({ length: HANDED }, (_, k) => `r${k} = 0`).join(', ')};`);
  for (const [name, kind] of Object.entries({ gl_VertexID: KINDS.int, gl_FragCoord: KINDS.vec4, gl_Position: KINDS.vec4, gl_PointSize: KINDS.float })) put(`let ${own(name, kind).of.map((n) => `${n} = 0`).join(', ')};`);
  for (const v of [...program.uniforms, ...program.ins, ...program.outs, ...program.globals]) {
    if (v.kind.base === 'sampler') put(`let ${own(v.name, v.kind).of[0]} = undefined;`); else declare(v);
  }
  const outer = scopes;
  for (const routine of program.routines.values()) {
    scopes = [outer[0], new Map()];
    back = routine;
    const params = routine.params.filter((p) => !p.out || p.kind.array !== undefined).flatMap((p) => own(p.name, p.kind).of);
    put(`function ${routine.name}_(${params.join(', ')}) {`);
    for (const p of outsOf(routine)) put(`let ${own(p.name, p.kind).of.map((n) => `${n} = 0`).join(', ')};`);
    routine.body.forEach(write);
    if (routine.kind.size === 0) leave();
    put('}');
  }
  scopes = outer;
  const flatten = (list: Declared[]) => list.flatMap((v) => { const { of } = look(v.name); return v.kind.array === undefined ? of : Array.from({ length: v.kind.array * v.kind.size }, (_, k) => `${of[0]}[${k}]`); });
  const ins = flatten(program.ins), outs = flatten(program.outs);
  put('return {');
  put(`set: { ${program.uniforms.map(({ name }) => { const { of } = look(name); return `${name}: (v) => { ${of.length === 1 ? `${of[0]} = v;` : of.map((n, k) => `${n} = v[${k}];`).join(' ')} }`; }).join(', ')} },`);
  put(`load: (v, o) => { ${ins.map((n, k) => `${n} = v[o + ${k}];`).join(' ')} },`);
  put(`save: (v, o) => { ${outs.map((n, k) => `v[o + ${k}] = ${n};`).join(' ')} },`);
  put(`corner: (id, at) => { ${look('gl_VertexID').of[0]} = id; main_(); ${look('gl_Position').of.map((n, k) => `at[${k}] = ${n};`).join(' ')} at[4] = ${look('gl_PointSize').of[0]}; },`);
  put(`pixel: (x, y) => { ${look('gl_FragCoord').of[0]} = x + 0.5; ${look('gl_FragCoord').of[1]} = y + 0.5; main_(); },`);
  put(`routines: { ${[...program.routines.values()].filter((r) => r.kind.size === 1 && outsOf(r).length === 0).map((r) => `${r.name}: ${r.name}_`).join(', ')} },`);
  put('};');
  return { js: lines.join('\n'), program };
}

/** A picture the programs read: four numbers a place. */
export interface Sheet { width: number; height: number; data: Float32Array; linear: boolean; repeats: boolean }
interface Runs {
  set: Record<string, (value: unknown) => void>;
  load(from: Float64Array, at: number): void;
  save(into: Float64Array, at: number): void;
  corner(id: number, at: Float64Array): void;
  pixel(x: number, y: number): void;
  /** The program's own functions that give back one number, their vectors as so many numbers. */
  routines: Record<string, (...v: number[]) => number>;
}

const got = new Float64Array(4);
/** What `discard` throws. */
const gone = { discard: true };
function texel(sheet: Sheet, x: number, y: number): void {
  if (x < 0 || y < 0 || x >= sheet.width || y >= sheet.height) { got.fill(0); return; }
  const { data } = sheet, o = 4 * (y * sheet.width + x);
  got[0] = data[o]; got[1] = data[o + 1]; got[2] = data[o + 2]; got[3] = data[o + 3];
}
const wrap = (n: number, size: number, repeats: boolean) => (repeats ? ((n % size) + size) % size : Math.min(size - 1, Math.max(0, n)));
function smooth(sheet: Sheet, u: number, v: number): void {
  const { width, height, data, linear, repeats } = sheet;
  if (!linear) { const o = 4 * (wrap(Math.floor(v * height), height, repeats) * width + wrap(Math.floor(u * width), width, repeats)); for (let k = 0; k < 4; k += 1) got[k] = data[o + k]; return; }
  const x = u * width - 0.5, y = v * height - 0.5, i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j;
  const i0 = wrap(i, width, repeats), i1 = wrap(i + 1, width, repeats), j0 = wrap(j, height, repeats) * width, j1 = wrap(j + 1, height, repeats) * width;
  const a = 4 * (j0 + i0), b = 4 * (j0 + i1), c = 4 * (j1 + i0), d = 4 * (j1 + i1), wa = (1 - s) * (1 - t), wb = s * (1 - t), wc = (1 - s) * t, wd = s * t;
  got[0] = wa * data[a] + wb * data[b] + wc * data[c] + wd * data[d];
  got[1] = wa * data[a + 1] + wb * data[b + 1] + wc * data[c + 1] + wd * data[d + 1];
  got[2] = wa * data[a + 2] + wb * data[b + 2] + wc * data[c + 2] + wd * data[d + 2];
  got[3] = wa * data[a + 3] + wb * data[b + 3] + wc * data[c + 3] + wd * data[d + 3];
}
const smoothstep = (from: number, to: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };

/** A shader as it runs here. */
export function glslProgram(text: string): Runs & { program: Program } {
  const { js, program } = glslToJs(text);
  return { ...(new Function('texel', 'smooth', 'got', 'gone', 'smoothstep', js)(texel, smooth, got, gone, smoothstep) as Runs), program };
}

// ---------------------------------------------------------------- a renderer for the foam's passes

const flat = (value: unknown): number[] => {
  if (typeof value === 'number') return [value];
  if (typeof value === 'boolean') return [value ? 1 : 0];
  if (Array.isArray(value)) return value.flatMap(flat);
  const v = value as { x?: number; y?: number; z?: number; w?: number; elements?: number[] };
  if (v.elements) return v.elements;
  return [v.x, v.y, v.z, v.w].filter((n): n is number => n !== undefined);
};

export interface FoamCard {
  renderer: WebGLRenderer;
  /** A target's picture as it is now, four numbers a place. */
  read(texture: Texture): Float32Array;
  /** Milliseconds spent here for each pass, by what it writes. */
  ms: Map<string, number>;
}

/** A stand-in for the renderer: step a `FoamMotion` on it as on the card. */
export function foamCard(): FoamCard {
  const sheets = new WeakMap<Texture, Sheet & { version: number }>();
  const programs = new Map<string, ReturnType<typeof glslProgram>>();
  const programOf = (text: string) => { let made = programs.get(text); if (!made) programs.set(text, made = glslProgram(text)); return made; };
  const ms = new Map<string, number>();
  const none: Sheet = { width: 1, height: 1, data: new Float32Array(4), linear: false, repeats: false };
  const sheetOf = (texture: Texture | null): Sheet => {
    if (!texture) return none;
    const image = texture.image as { width: number; height: number; data?: ArrayLike<number> }, { width, height, data } = image, was = sheets.get(texture);
    if (was && (was.version === texture.version || !data) && was.width === width && was.height === height) return was;
    const sheet = { width, height, data: new Float32Array(4 * width * height), linear: texture.magFilter === LinearFilter, repeats: texture.wrapS === RepeatWrapping, version: texture.version };
    if (data) {
      const many = data.length / (width * height), over = texture.type === UnsignedByteType ? 1 / 255 : 1;
      if (texture.type !== UnsignedByteType && texture.type !== FloatType) throw new Error('foamCard: a picture of another type');
      for (let n = 0; n < width * height; n += 1) for (let k = 0; k < 4; k += 1) sheet.data[4 * n + k] = k < many ? data[many * n + k] * over : k === 3 ? 1 : 0;
    }
    sheets.set(texture, sheet);
    return sheet;
  };
  let target: WebGLRenderTarget | null = null, clearAlpha = 1;
  const clearColor = new Color(0, 0, 0);
  const fill = (texture: Texture, value: ArrayLike<number>) => { const { data } = sheetOf(texture); for (let n = 0; n < data.length; n += 1) data[n] = value[n & 3]; };

  const render = (scene: Scene): void => {
    const since = performance.now();
    const thing = scene.children[0] as Mesh<BufferGeometry, RawShaderMaterial>, { material, geometry } = thing, many = geometry.drawRange.count;
    const vertex = programOf(material.vertexShader), pixels = programOf(material.fragmentShader);
    for (const { set, program } of [vertex, pixels]) for (const { name, kind } of program.uniforms) {
      const uniform = material.uniforms[name];
      if (!uniform) throw new Error(`foamCard: no ${name}`);
      const { value } = uniform;
      set[name](kind.base === 'sampler' ? sheetOf(value as Texture | null) : ArrayBuffer.isView(value) ? value : kind.array !== undefined ? Float64Array.from(flat(value)) : kind.size === 1 ? Number(value) : flat(value));
    }
    const into = target!.textures.map(sheetOf), { width, height } = target!, adds = material.blending === AdditiveBlending;
    const sizes = pixels.program.outs.map((v) => v.kind.size), outs = new Float64Array(sizes.reduce((sum, size) => sum + size, 0));
    const pixel = (x: number, y: number): void => {
      try { pixels.pixel(x, y); } catch (error) { if (error === gone) return; throw error; }
      pixels.save(outs, 0);
      const o = 4 * (y * width + x);
      for (let n = 0, from = 0; n < sizes.length; from += sizes[n], n += 1) { const { data } = into[n]; for (let k = 0; k < sizes[n]; k += 1) { if (adds) data[o + k] += outs[from + k]; else data[o + k] = outs[from + k]; } }
    };
    // The corners hand over by name; each program lists them in its own order.
    const slotOf = new Map<string, number>(), order: number[] = [], isFlat: boolean[] = [];
    let slots = 0;
    for (const v of vertex.program.outs) { slotOf.set(v.name, slots); slots += v.kind.size * (v.kind.array ?? 1); }
    for (const v of pixels.program.ins) for (let k = 0; k < v.kind.size * (v.kind.array ?? 1); k += 1) { if (!slotOf.has(v.name)) throw new Error(`foamCard: no corner says ${v.name}`); order.push(slotOf.get(v.name)! + k); isFlat.push(v.flat); }
    const raw = new Float64Array(slots), given = new Float64Array(order.length), varies = order.length > 0;
    const at = [0, 1, 2].map(() => new Float64Array(5)), says = [0, 1, 2].map(() => new Float64Array(order.length));
    const corner = (id: number, n: number): void => { vertex.corner(id, at[n]); if (!varies) return; vertex.save(raw, 0); for (let k = 0; k < order.length; k += 1) says[n][k] = raw[order[k]]; };
    if (thing instanceof Points) {
      for (let id = 0; id < many; id += 1) {
        corner(id, 0);
        const [x, y, z, w, size] = at[0];
        if (Math.abs(x) > w || Math.abs(y) > w || Math.abs(z) > w) continue;
        const mx = ((x / w) * 0.5 + 0.5) * width, my = ((y / w) * 0.5 + 0.5) * height;
        if (varies) pixels.load(says[0], 0);
        for (let j = Math.max(0, Math.ceil(my - size / 2 - 0.5)); j < Math.min(height, my + size / 2 - 0.5); j += 1) for (let i = Math.max(0, Math.ceil(mx - size / 2 - 0.5)); i < Math.min(width, mx + size / 2 - 0.5); i += 1) pixel(i, j);
      }
    } else for (let id = 0; id < many; id += 3) {
      for (const n of [0, 1, 2]) corner(id + n, n);
      if (at.every((v) => Math.abs(v[2]) > v[3])) continue;
      const px = at.map((v) => [((v[0] / v[3]) * 0.5 + 0.5) * width, ((v[1] / v[3]) * 0.5 + 0.5) * height]);
      const area = (px[1][0] - px[0][0]) * (px[2][1] - px[0][1]) - (px[1][1] - px[0][1]) * (px[2][0] - px[0][0]), turn = Math.sign(area);
      if (area === 0) continue;
      const low = [0, 1].map((k) => Math.max(0, Math.ceil(Math.min(...px.map((p) => p[k])) - 0.5))), high = [0, 1].map((k) => Math.min(k ? height : width, Math.floor(Math.max(...px.map((p) => p[k])) + 0.5)));
      const edges = [[1, 2], [2, 0], [0, 1]].map(([p, q]) => ({ x: px[p][0], y: px[p][1], dx: turn * (px[q][0] - px[p][0]), dy: turn * (px[q][1] - px[p][1]) }));
      const share = [0, 0, 0];
      for (let k = 0; k < order.length; k += 1) if (isFlat[k]) given[k] = says[2][k];
      for (let j = low[1]; j < high[1]; j += 1) for (let i = low[0]; i < high[0]; i += 1) {
        let inside = true;
        for (let e = 0; e < 3 && inside; e += 1) {
          const { x, y, dx, dy } = edges[e], side = dx * (j + 0.5 - y) - dy * (i + 0.5 - x);
          // A pixel on a line belongs to one of the two triangles that share it.
          inside = side > 0 || (side === 0 && (dy < 0 || (dy === 0 && dx > 0)));
          share[e] = side / Math.abs(area);
        }
        if (!inside) continue;
        if (varies) { for (let k = 0; k < order.length; k += 1) if (!isFlat[k]) given[k] = share[0] * says[0][k] + share[1] * says[1][k] + share[2] * says[2][k]; pixels.load(given, 0); }
        pixel(i, j);
      }
    }
    const name = pixels.program.outs.map((v) => v.name).join('+');
    ms.set(name, (ms.get(name) ?? 0) + performance.now() - since);
  };
  const context = { COLOR: 0x1800, clearBufferfv: (_buffer: number, n: number, value: ArrayLike<number>) => fill(target!.textures[n], value) };
  const renderer = {
    autoClear: true,
    getRenderTarget: () => target, setRenderTarget: (next: WebGLRenderTarget | null) => { target = next; },
    getClearAlpha: () => clearAlpha, getClearColor: (color: Color) => color.copy(clearColor),
    setClearColor: (color: Color | number, alpha = 1) => { clearColor.set(color as Color); clearAlpha = alpha; },
    clear: () => { for (const texture of target!.textures) fill(texture, [clearColor.r, clearColor.g, clearColor.b, clearAlpha]); },
    getContext: () => context, render,
  } as unknown as WebGLRenderer;
  return { renderer, read: (texture) => sheetOf(texture).data, ms };
}
