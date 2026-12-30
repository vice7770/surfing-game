// Writes the finished GLSL ES 3.00 of one of the game's programs as WGSL, by rules, with the type of every piece known. Dev only.
//   translateProgram(vs, fs, {upright}) -> {vertex, fragment, uniforms, block, textures, attributes, varyings, outputs, stats}
// It stops with the line on anything it has no rule for, so that it can never be quietly wrong. The same texts always give the same bytes.
// `upright`: the picture's row 0 is its top, as a WebGPU picture lies. Without it the picture is drawn upside down, as WebGL's own targets lie
// in memory, so that every sample falls on the same spot as there.
import { preprocess } from './glsl-words.js';
import { parse } from './glsl-tree.js';

const VEC = /^([biu]?)vec([234])$/, MAT = /^mat([234])(?:x([234]))?$/, LIST = /^(.*)\[(\d+)\]$/, SAMPLER = /sampler/;
const LETTERS = { float: '', bool: 'b', int: 'i', uint: 'u' }, ONE = { float: 'f32', int: 'i32', uint: 'u32', bool: 'bool' }, LETTER = { float: 'f', int: 'i', uint: 'u' };
/** What a type is made of: how many numbers (`n`), of which kind (`of`). */
function kindOf(t) {
  const v = VEC.exec(t); if (v) return { vec: true, n: +v[2], of: { '': 'float', b: 'bool', i: 'int', u: 'uint' }[v[1]] };
  const m = MAT.exec(t); if (m) return { mat: true, cols: +m[1], rows: +(m[2] ?? m[1]), n: m[1] * (m[2] ?? m[1]), of: 'float' };
  return ONE[t] ? { scalar: true, n: 1, of: t } : { n: 0, of: t };
}
const vecOf = (base, n) => (n === 1 ? base : `${LETTERS[base]}vec${n}`);
// Every word WGSL keeps for itself, and the names this writer uses.
const KEPT = new Set(`NULL Self abstract active alignas alignof as asm asm_fragment async attribute auto await become binding_array cast catch class co_await co_return co_yield coherent column_major common compile
  compile_fragment concept const_cast consteval constexpr constinit crate debugger decltype delete demote demote_to_helper do dynamic_cast enum explicit export extends extern external fallthrough filter final finally
  friend from fxgroup get goto groupshared highp impl implements import inline instanceof interface layout lowp macro macro_rules match mediump meta mod module move mut mutable namespace new nil noexcept noinline
  nointerpolation non_coherent noncoherent noperspective null nullptr of operator package packoffset partial pass patch pixelfragment precise precision premerge priv protected pub public readonly ref regardless
  register reinterpret_cast require resource restrict self set shared sizeof smooth snorm static static_assert static_cast std subroutine super target template this thread_local throw trait try type typedef typeid
  typename typeof union unless unorm unsafe unsized use using varying virtual volatile wgsl where with writeonly yield alias break case const const_assert continue continuing default diagnostic discard else enable
  false fn for if let loop override requires return struct switch true var while array atomic bool f16 f32 i32 u32 ptr sampler sampler_comparison vec2 vec3 vec4 vec2f vec3f vec4f vec2i vec3i vec4i vec2u vec3u vec4u
  mat2x2f mat3x3f mat4x4f texture_2d texture_3d texture_cube texture_2d_array texture_depth_2d select all any bitcast dpdx dpdy atan2 inverseSqrt textureSample textureSampleLevel textureSampleGrad textureSampleBias
  textureLoad textureDimensions textureSampleCompareLevel function private uniform read write U_`.split(/\s+/));
const SAME = new Set('sin cos tan asin acos sinh cosh tanh asinh acosh atanh radians degrees exp log exp2 log2 sqrt abs sign floor ceil fract trunc normalize'.split(' '));
const COMPARE = { lessThan: '<', lessThanEqual: '<=', greaterThan: '>', greaterThanEqual: '>=', equal: '==', notEqual: '!=' };
const BUILTIN = { gl_FragCoord: 'vec4', gl_FrontFacing: 'bool', gl_VertexID: 'int', gl_InstanceID: 'int', gl_Position: 'vec4', gl_FragDepth: 'float', gl_PointSize: 'float' };
const PLACE = { '||': 2, '&&': 3, '|': 4, '^': 5, '&': 6, '==': 7, '!=': 7, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const PARTS = (f) => (/^[stpq]+$/.test(f) ? f.replace(/[stpq]/g, (x) => 'xyzw'['stpq'.indexOf(x)]) : f);
/** Goes through every node under `x`. */
function each(x, work) { if (Array.isArray(x)) { for (const y of x) each(y, work); return; } if (!x || typeof x !== 'object') return; if (x.k) work(x); for (const v of Object.values(x)) if (v && typeof v === 'object') each(v, work); }

/** One stage. The program's uniforms and textures are gathered in `shared`. */
class Stage {
  constructor(text, stage, shared, options) {
    const list = preprocess(text), tree = parse(list);
    Object.assign(this, { tree, stage, shared, options, live: new Set(list.map((w) => w.line)), total: text.split('\n').length, rules: new Map(), out: [], depth: 0, temps: 0, scopes: [], wanted: [], done: new Map(), structs: new Map(), helpers: new Map(), usedGlobals: new Map(), builtins: new Set(), lifts: [], lines: new Set(), byName: new Map() });
    for (const f of tree.functions) { if (!this.byName.has(f.name)) this.byName.set(f.name, []); this.byName.get(f.name).push(f); }
    this.globals = new Map(tree.globals.map((g) => [g.name, g])); this.structNames = new Map(tree.structs);
  }

  fail(node, what) { throw new Error(`${this.stage}, line ${node?.line ?? '?'}: ${what}`); }
  /** Notes that a rule was used on a line. `spelling` is only another way to write the same: types, a number's f, where a uniform lies. */
  rule(name, node) { if (!node?.line) return; if (!this.rules.has(name)) this.rules.set(name, new Set()); this.rules.get(name).add(node.line); }
  safe(name) { return KEPT.has(name) || name.startsWith('__') || name === '_' ? `${name}_` : name; }

  // ---- types: 'float', 'vec3', 'mat3', a struct's name, 'vec4[3]'
  type(t, node) { let out = t.base; for (const s of [...t.sizes].reverse()) out = `${out}[${this.number(s, node)}]`; return out; }
  /** The length of a list: a whole number known now. */
  number(e, node) {
    if (e?.k === 'int') return Number(e.v);
    if (e?.k === 'binary') { const a = this.number(e.a, node), b = this.number(e.b, node), v = { '+': a + b, '-': a - b, '*': a * b, '/': Math.trunc(a / b) }[e.op]; if (v !== undefined) return v; }
    if (e?.k === 'name') { const d = this.find(e.name)?.decl ?? this.globals.get(e.name); if (d?.const && d.value) return this.number(d.value, node); }
    return this.fail(e ?? node, 'a length that is not known now');
  }
  wgsl(t) {
    if (ONE[t]) return ONE[t];
    const l = LIST.exec(t); if (l) return `array<${this.wgsl(l[1])}, ${l[2]}>`;
    const k = kindOf(t); if (k.vec) return k.of === 'bool' ? `vec${k.n}<bool>` : `vec${k.n}${LETTER[k.of]}`; if (k.mat) return `mat${k.cols}x${k.rows}f`;
    if (this.structNames.has(t)) { this.struct(t); return this.safe(t); }
    return this.fail(null, `no WGSL type for ${t}`);
  }
  struct(t) {
    if (!this.structs.has(t)) { const members = []; for (const m of this.structNames.get(t).members) { const type = this.type(m.type, m); this.wgsl(type); members.push({ name: m.name, type }); } this.structs.set(t, members); }
    return this.structs.get(t);
  }
  texture(t) { return { sampler2D: 'texture_2d<f32>', sampler3D: 'texture_3d<f32>', samplerCube: 'texture_cube<f32>', sampler2DArray: 'texture_2d_array<f32>', isampler2D: 'texture_2d<i32>', usampler2D: 'texture_2d<u32>', sampler2DShadow: 'texture_depth_2d' }[t] ?? this.fail(null, `no WGSL texture for ${t}`); }

  // ---- names
  find(name) { for (let i = this.scopes.length - 1; i >= 0; i -= 1) { const v = this.scopes[i].get(name); if (v) return v; } return undefined; }
  lookup(name, node) {
    const known = this.find(name) ?? this.usedGlobals.get(name); if (known) return known;
    if (BUILTIN[name]) { this.builtins.add(name); return { type: BUILTIN[name], s: name }; }
    const g = this.globals.get(name); if (!g) this.fail(node, `the name ${name} is not known`);
    const type = g.type.sizes.includes(null) ? `${g.type.base}[${g.value.args.length}]` : this.type(g.type, g), v = { type, decl: g };
    if (g.uniform && SAMPLER.test(type)) { this.shared.texture(name, type, this); v.sampler = { t: `${name}_t`, s: `${name}_s`, uniform: name }; }
    else if (g.uniform) { this.shared.uniform(name, type, this); v.s = `U_.${this.safe(name)}`; v.uniform = true; }
    else { v.s = this.safe(name); v.global = true; v.input = Boolean(g.in); this.wgsl(type); this.rule('spelling', g); }
    this.usedGlobals.set(name, v); this.lines.add(g.line);
    if (g.value) { const e = this.quiet(g, () => this.expr(g.value)); if (!e.c) this.fail(g, `${name} begins with something that is not known now`); v.init = e.s; v.constant = Boolean(g.const); }
    return v;
  }
  /** Works on a value outside of any function: nothing may have to be written before it. */
  quiet(node, work) { const kept = [this.out, this.scopes]; this.out = []; this.scopes = []; const e = work(); if (this.out.length) this.fail(node, 'something has to come before a global value'); [this.out, this.scopes] = kept; return e; }

  // ---- writing lines
  line(text) { this.out.push('  '.repeat(this.depth) + text); }
  temp() { this.temps += 1; return `t_${this.temps}`; }
  /** The lines `work` writes, apart. */
  aside(work) { const kept = this.out; this.out = []; this.depth += 1; const e = work(), lines = this.out; this.out = kept; this.depth -= 1; return { e, lines }; }
  /** An expression that may be written twice. */
  hold(e, node) { if (e.simple || e.c) return e; const t = this.temp(); this.line(`let ${t}: ${this.wgsl(e.t)} = ${e.s};`); this.rule('kept in a name of its own', node); return { s: t, t: e.t, p: 20, simple: true }; }
  wrap(e, least) { return e.p < least ? `(${e.s})` : e.s; }
  /** One number for every place of a vector, where the other side is a vector. */
  fit(e, type) { return e.t === type || !kindOf(type).vec ? e.s : `${this.wgsl(type)}(${e.s})`; }

  // ---- expressions: {s: text, t: type, p: how tightly it binds, c: known before the program runs, simple: may stand twice, heavy: it calls or reads a texture}
  expr(node) {
    this.lines.add(node.line);
    switch (node.k) {
      case 'int': return { s: node.unsigned ? `${node.v}u` : node.v, t: node.unsigned ? 'uint' : 'int', p: 20, c: true };
      case 'float': { this.rule('spelling', node); const v = node.v.replace(/^\./, '0.').replace(/\.(?=[eE]|$)/, '.0'); return { s: `${v}f`, t: 'float', p: 20, c: true }; }
      case 'bool': return { s: node.v, t: 'bool', p: 20, c: true };
      case 'name': return this.name(node);
      case 'unary': return this.unary(node);
      case 'binary': return this.binary(node);
      case 'choose': return this.choose(node);
      case 'index': return this.index(node);
      case 'field': return this.field(node);
      case 'length': { const l = LIST.exec(this.typeOnly(node.of)); if (!l) this.fail(node, 'the length of something that is no list'); this.rule('length of a list', node); return { s: l[2], t: 'int', p: 20, c: true }; }
      case 'make': return this.make(node);
      case 'call': return this.call(node);
      case 'assign': this.rule('a value set inside an expression', node); this.assign(node); return this.expr(node.to);
      default: return this.fail(node, `no rule for ${node.k} inside an expression`);
    }
  }
  name(node) {
    const v = this.lookup(node.name, node), more = { t: v.type, p: 20, simple: true }; if (v.sampler) return { ...more, sampler: v.sampler };
    if (!v.uniform) return { ...more, s: v.s, c: v.constant };
    this.rule('spelling', node); if (v.type === 'bool') { this.rule('yes or no from the uniform block', node); return { ...more, s: `(${v.s} != 0u)` }; }
    return { ...more, s: v.s, pad: this.shared.padded(v.type), block: true };
  }
  unary(node) {
    const e = this.expr(node.of); if (node.op === '+') return e;
    return { s: `${node.op}${e.p < 18 || e.s.startsWith(node.op) ? `(${e.s})` : e.s}`, t: e.t, p: 18, c: e.c, heavy: e.heavy };
  }
  binary(node) {
    const { op } = node, a = this.expr(node.a);
    if (op === '&&' || op === '||') {
      const { e: b, lines } = this.aside(() => this.expr(node.b)), ok = (e) => (e.p >= 7 || e.p === PLACE[op] ? e.s : `(${e.s})`);
      if (!lines.length) return { s: `${ok(a)} ${op} ${b.p >= 7 ? b.s : `(${b.s})`}`, t: 'bool', p: PLACE[op], c: a.c && b.c, heavy: a.heavy || b.heavy };
      this.rule('the second half of && or || only when it is needed', node); const t = this.temp(); this.line(`var ${t}: bool = ${a.s};`); this.line(`if (${op === '&&' ? '' : '!'}${t}) {`); this.out.push(...lines); this.line(`  ${t} = ${b.s};`); this.line('}'); return { s: t, t: 'bool', p: 20, simple: true };
    }
    const b = this.expr(node.b), more = { c: a.c && b.c, heavy: a.heavy || b.heavy }, ka = kindOf(a.t), kb = kindOf(b.t), least = PLACE[op];
    if (op === '^^') { this.rule('one or the other, not both', node); return { ...more, s: `${this.wrap(a, 9)} != ${this.wrap(b, 9)}`, t: 'bool', p: 7 }; }
    if (least === 7) {
      if (a.t !== b.t || !(ka.scalar || (ka.vec && /=$/.test(op) && !/[<>]/.test(op)))) this.fail(node, `${a.t} ${op} ${b.t}`); const s = `${this.wrap(a, 9)} ${op} ${this.wrap(b, 9)}`; if (ka.scalar) return { ...more, s, t: 'bool', p: 7 };
      this.rule('two vectors compared', node); return { ...more, s: `${op === '==' ? 'all' : 'any'}(${s})`, t: 'bool', p: 20 };
    }
    if (least === 8) { this.rule('a shift by a number without a sign', node); return { ...more, s: `${this.wrap(a, 18)} ${op} ${b.t === vecOf('uint', ka.n) ? this.wrap(b, 18) : `${this.wgsl(vecOf('uint', ka.n))}(${b.s})`}`, t: a.t, p: 8 }; }
    if (ka.of !== kb.of || !ka.n) this.fail(node, `${a.t} ${op} ${b.t}`);
    if (least < 7) { const wide = ka.n >= kb.n ? a.t : b.t, side = (e) => (e.t === wide ? this.wrap(e, 18) : (this.rule('one number for a whole vector', node), this.fit(e, wide))); return { ...more, s: `${side(a)} ${op} ${side(b)}`, t: wide, p: least }; }
    let t = ka.n >= kb.n ? a.t : b.t; if (ka.mat || kb.mat) t = op === '*' ? (ka.mat && kb.vec ? vecOf('float', ka.rows) : ka.vec && kb.mat ? vecOf('float', kb.cols) : ka.mat ? a.t : b.t) : a.t === b.t && op !== '/' ? a.t : this.fail(node, `${a.t} ${op} ${b.t}`);
    return { ...more, s: `${this.wrap(a, least)} ${op} ${this.wrap(b, least + 1)}`, t, p: least };
  }
  choose(node) {
    const c = this.expr(node.if), a = this.aside(() => this.expr(node.yes)), b = this.aside(() => this.expr(node.no)); if (a.e.t !== b.e.t) this.fail(node, `${a.e.t} or ${b.e.t}`); const k = kindOf(a.e.t);
    if (!a.lines.length && !b.lines.length && !a.e.heavy && !b.e.heavy && (k.vec || k.scalar)) { this.rule('a choice of two values (select)', node); return { s: `select(${b.e.s}, ${a.e.s}, ${c.s})`, t: a.e.t, p: 20, c: a.e.c && b.e.c && c.c, heavy: c.heavy }; }
    this.rule('a choice with work in it (if)', node); const t = this.temp(); this.line(`var ${t}: ${this.wgsl(a.e.t)};`); this.line(`if (${c.s}) {`); this.out.push(...a.lines); this.line(`  ${t} = ${a.e.s};`); this.line('} else {'); this.out.push(...b.lines); this.line(`  ${t} = ${b.e.s};`); this.line('}');
    return { s: t, t: a.e.t, p: 20, simple: true };
  }
  index(node) {
    const e = this.expr(node.of), l = LIST.exec(e.t), k = kindOf(e.t);
    if (e.sampler) { this.rule('a list of textures', node); const n = this.number(node.i, node); return { sampler: { t: `${e.sampler.t}_${n}`, s: `${e.sampler.s}_${n}`, uniform: e.sampler.uniform, n }, t: l[1], p: 20 }; }
    const i = this.expr(node.i), more = { p: 20, c: e.c && i.c, simple: e.simple && (i.simple || i.c), heavy: e.heavy || i.heavy, block: e.block }, s = `${this.wrap(e, 20)}[${i.s}]`;
    if (l && e.pad) { this.rule('a list in the uniform block, 16 bytes a step', node); return { ...more, s: `${s}.${'xyzw'.slice(0, kindOf(l[1]).n)}`, t: l[1] }; }
    return { ...more, s, t: l ? l[1] : k.vec ? k.of : k.mat ? vecOf('float', k.rows) : this.fail(node, `a place in ${e.t}`) };
  }
  field(node) {
    const e = this.expr(node.of), k = kindOf(e.t), more = { p: 20, c: e.c, simple: e.simple, heavy: e.heavy, block: e.block };
    if (k.vec) { const f = PARTS(node.field); if (!/^([xyzw]{1,4}|[rgba]{1,4})$/.test(f)) this.fail(node, `.${f} of ${e.t}`); return { ...more, s: `${this.wrap(e, 20)}.${f}`, t: vecOf(k.of, f.length) }; }
    const m = this.structNames.has(e.t) && this.struct(e.t).find((x) => x.name === node.field); if (!m) this.fail(node, `.${node.field} of ${e.t}`); if (e.block && (LIST.test(m.type) || /^b/.test(m.type))) this.fail(node, 'a list, or yes and no, inside a struct of the uniform block');
    return { ...more, s: `${this.wrap(e, 20)}.${this.safe(node.field)}`, t: m.type };
  }

  /** The same numbers of another kind. */
  cast(e, base, node) { const k = kindOf(e.t); if (k.of === base) return e; this.rule('numbers of another kind', node); const t = vecOf(base, k.n); return { ...e, s: `${this.wgsl(t)}(${e.s})`, t, p: 20, simple: false }; }
  cut(e, n, node) { this.rule('a longer vector cut', node); return { ...e, s: `${this.wrap(e, 20)}.${'xyzw'.slice(0, n)}`, t: vecOf(kindOf(e.t).of, n), p: 20 }; }
  /** `vec3( … )`, `float[ 2 ]( … )`, a struct filled. */
  make(node) {
    const type = node.type.sizes.includes(null) ? `${node.type.base}[${node.args.length}]` : this.type(node.type, node), args = node.args.map((a) => this.expr(a)), l = LIST.exec(type), k = kindOf(type), given = args.map((a) => a.t).join(', ');
    const more = { p: 20, c: args.every((a) => a.c), heavy: args.some((a) => a.heavy), t: type }, say = (parts) => ({ ...more, s: `${this.wgsl(type)}(${parts.join(', ')})` }), one = args.length === 1 ? args[0] : undefined, ko = one && kindOf(one.t); this.rule('spelling', node);
    if (l || this.structNames.has(type)) { const want = l ? Array(+l[2]).fill(l[1]) : this.struct(type).map((m) => m.type); if (want.join(', ') !== given) this.fail(node, `${type} of ${given}`); return say(args.map((a) => a.s)); }
    if (one && one.t === type) return one;
    if (k.scalar) { if (!one || !ko.n || ko.mat) this.fail(node, `${type} of ${given}`); return this.cast(ko.vec ? this.cut(one, 1, node) : one, type, node); }
    if (k.vec && one && ko.scalar) return say([this.cast(one, k.of, node).s]);
    if (k.vec) {
      let left = k.n; const parts = args.map((a) => { const ka = kindOf(a.t); if (!(ka.vec || ka.scalar) || !left) this.fail(node, `${type} of ${given}`); const e = this.cast(ka.n > left ? this.cut(a, left, node) : a, k.of, node); left -= Math.min(left, ka.n); return e; });
      if (left) this.fail(node, `${type} of ${given}`); return parts.length === 1 ? { ...parts[0], ...more, p: parts[0].p } : say(parts.map((p) => p.s));
    }
    if (!k.mat) this.fail(node, `no way to make ${type}`);
    const row = (c, from = 0) => Array.from({ length: k.rows - from }, (_, r) => (r + from === c ? '1.0f' : '0.0f')).join(', ');
    if (args.length === k.cols && args.every((a) => a.t === vecOf('float', k.rows))) return say(args.map((a) => a.s)); if (args.length === k.n && args.every((a) => a.t === 'float')) return say(args.map((a) => a.s));
    this.rule('a matrix cut, filled up or made of pieces', node);
    if (one && ko.mat) { const m = this.hold(one, node); return say(Array.from({ length: k.cols }, (_, c) => (c >= ko.cols ? `vec${k.rows}f(${row(c)})` : ko.rows === k.rows ? `${m.s}[${c}]` : ko.rows > k.rows ? `${m.s}[${c}].${'xyzw'.slice(0, k.rows)}` : `vec${k.rows}f(${m.s}[${c}], ${row(c, ko.rows)})`))); }
    if (one && ko.scalar) { const v = this.hold(this.cast(one, 'float', node), node); return say(Array.from({ length: k.n }, (_, i) => (i % (k.rows + 1) === 0 ? v.s : '0.0f'))); }
    const parts = args.flatMap((a) => { const { n } = kindOf(a.t); if (n === 1) return [a.s]; const h = this.hold(a, node); return [...'xyzw'.slice(0, n)].map((x) => `${this.wrap(h, 20)}.${x}`); }); if (parts.length !== k.n) this.fail(node, `${type} of ${given}`); return say(parts);
  }

  // ---- calls
  call(node) {
    const own = this.byName.get(node.name); if (own) return this.userCall(node, own);
    if (/^(texture|texel)/.test(node.name)) return this.textureCall(node);
    const { name } = node, args = node.args.map((a) => this.expr(a)), t = args.map((a) => a.t), k = kindOf(t[0]), many = k.n > 1, more = { p: 20, c: args.every((a) => a.c), heavy: args.some((a) => a.heavy) };
    const say = (s, type = t[0], extra = {}) => ({ ...more, s, t: type, ...extra }), plain = args.map((a) => a.s).join(', '), run = { c: false }, widest = args.reduce((w, a) => (kindOf(a.t).n > kindOf(w).n ? a.t : w), t[0]);
    if (SAME.has(name) && args.length === 1) return say(`${name}(${plain})`);
    const fitted = () => { if (args.some((a) => a.t !== widest)) this.rule('one number for a whole vector', node); return args.map((a) => this.fit(a, widest)).join(', '); }, alias = (as) => { this.rule('another name for the same', node); return say(`${as}(${plain})`); };
    switch (name) {
      case 'min': case 'max': case 'clamp': case 'step': case 'pow': return say(`${name}(${fitted()})`, widest);
      // With its two edges turned round WGSL leaves the result open where it is worked out beforehand; written out it is what WebGL's card does.
      case 'smoothstep': { const f = fitted(); if (!args[0].c || !args[1].c) return say(`smoothstep(${f})`, widest); this.rule('smoothstep written out where its edges are known', node); const w = this.wgsl(widest), both = kindOf(widest).n > 1; this.helper(`smooth_${widest}`, `fn glsl_smoothstep_${widest}(a: ${w}, b: ${w}, x: ${w}) -> ${w} { let t = clamp((x - a) / (b - a), ${both ? `${w}(0.0f), ${w}(1.0f)` : '0.0f, 1.0f'}); return t * t * (3.0f - 2.0f * t); }`); return say(`glsl_smoothstep_${widest}(${f})`, widest, run); }
      case 'mix': if (/^b/.test(t[2])) { this.rule('a choice of two values (select)', node); return say(`select(${plain})`); } return say(`mix(${plain})`);
      case 'atan': return args.length === 1 ? say(`atan(${plain})`) : alias('atan2');
      case 'inversesqrt': return alias('inverseSqrt');
      case 'faceforward': return alias('faceForward');
      case 'mod': { this.rule('mod written out', node); const w = this.wgsl(widest); this.helper(`mod_${widest}`, `fn glsl_mod_${widest}(x: ${w}, y: ${w}) -> ${w} { return x - y * floor(x / y); }`); return say(`glsl_mod_${widest}(${args.map((a) => this.fit(a, widest)).join(', ')})`, widest, run); }
      case 'reflect': case 'refract': case 'cross': case 'transpose': return say(`${name}(${plain})`);
      case 'length': case 'distance': case 'dot': case 'determinant': return say(`${name}(${plain})`, 'float');
      case 'any': case 'all': return say(`${name}(${plain})`, 'bool');
      case 'not': return say(`!(${plain})`, t[0], { p: 18 });
      case 'isinf': case 'isnan': { this.rule(`${name} from the bits`, node); const u = this.wgsl(vecOf('uint', k.n)), n = (x) => (many ? `${u}(${x})` : x); return say(`((bitcast<${u}>(${plain}) & ${n('0x7fffffffu')}) ${name === 'isnan' ? '>' : '=='} ${n('0x7f800000u')})`, vecOf('bool', k.n), run); }
      case 'dFdx': case 'dFdy': case 'fwidth': { this.rule('the change from point to point', node); const turned = name === 'dFdy' && this.options.upright; return say(`${turned ? '-' : ''}${{ dFdx: 'dpdx', dFdy: 'dpdy', fwidth: 'fwidth' }[name]}(${plain})`, t[0], { c: false, p: turned ? 18 : 20 }); }
      case 'inverse': { this.rule('the inverse of a matrix written out', node); if (t[0] !== 'mat3') this.fail(node, `the inverse of ${t[0]}`); this.helper('inverse', 'fn glsl_inverse(m: mat3x3f) -> mat3x3f { let a = cross(m[1], m[2]); let b = cross(m[2], m[0]); let c = cross(m[0], m[1]); return transpose(mat3x3f(a, b, c)) * (1.0f / dot(m[0], a)); }'); return say(`glsl_inverse(${plain})`, t[0], run); }
      default: if (!COMPARE[name]) this.fail(node, `no rule for ${name}( ${t.join(', ')} )`); this.rule('two vectors compared', node); return say(`(${this.wrap(args[0], 9)} ${COMPARE[name]} ${this.wrap(args[1], 9)})`, vecOf('bool', k.n));
    }
  }
  helper(key, text) { this.helpers.set(key, text); }
  textureCall(node) {
    const { name } = node, from = this.expr(node.args[0]); if (!from.sampler) this.fail(node, `${name} of no texture`); const { t, s } = from.sampler, kind = from.t, args = node.args.slice(1).map((a) => this.expr(a)), of = { i: 'ivec4', u: 'uvec4' }[kind[0]] ?? 'vec4', say = (text, type = of) => ({ s: text, t: type, p: 20, heavy: true }), rest = (from2) => args.slice(from2).map((a) => `, ${a.s}`).join(''); this.rule('a texture read', node);
    if (name === 'textureSize' && kind !== 'sampler2DArray') { const type = kind === 'sampler3D' ? 'ivec3' : 'ivec2'; return { s: `${this.wgsl(type)}(textureDimensions(${t}, ${args[0].s}))`, t: type, p: 20 }; }
    if (!/^(sampler2D|sampler2DArray|sampler2DShadow|[iu]sampler2D|samplerCube|sampler3D)$/.test(kind)) this.fail(node, `${name} of ${kind}`); const layered = kind === 'sampler2DArray', p = layered || kind === 'sampler2DShadow' ? this.hold(args[0], node) : args[0];
    if (name === 'texelFetch') return say(`textureLoad(${t}, ${layered ? `${p.s}.xy, ${p.s}.z` : p.s}, ${args[1].s})`);
    this.shared.sampled(from.sampler); if (kind === 'sampler2DShadow') return name === 'texture' && args.length === 1 ? say(`textureSampleCompareLevel(${t}, ${s}, ${p.s}.xy, ${p.s}.z)`, 'float') : this.fail(node, `${name} of a shadow`);
    const at = `${t}, ${s}, ${layered ? `${p.s}.xy, i32(round(${p.s}.z))` : p.s}`;
    if (name === 'texture') return this.stage === 'vertex' ? say(`textureSampleLevel(${at}, 0.0f)`) : say(`${args[1] ? 'textureSampleBias' : 'textureSample'}(${at}${rest(1)})`);
    if (name === 'textureLod') return say(`textureSampleLevel(${at}${rest(1)})`); if (name === 'textureGrad') return say(`textureSampleGrad(${at}${rest(1)})`);
    return this.fail(node, `no rule for ${name}`);
  }

  /** Whether a function asks its nth parameter, a texture, through its sampler (texelFetch does not). */
  asks(fn, n) {
    fn.asked ??= []; if (fn.asked[n] !== undefined) return fn.asked[n]; fn.asked[n] = false; const own = fn.params[n].name; let yes = false;
    each(fn.body, (x) => { if (x.k === 'call') x.args.forEach((a, i) => { if (a.k !== 'name' || a.name !== own) return; const to = this.byName.get(x.name); yes ||= to ? to.some((f) => f.params[i] && SAMPLER.test(f.params[i].type.base) && this.asks(f, i)) : !/^(texelFetch|textureSize)$/.test(x.name); }); });
    fn.asked[n] = yes; return yes;
  }
  prepare(fn) {
    if (fn.types) return fn; fn.types = fn.params.map((p) => this.type(p.type, fn)); fn.gives = this.type(fn.type, fn);
    fn.as = fn.name === 'main' ? 'glsl_main' : this.byName.get(fn.name).length > 1 ? `${fn.name}_${fn.types.map((t) => t.replace(/\W+/g, '_')).join('_')}` : this.safe(fn.name); return fn;
  }
  userCall(node, own) {
    own.forEach((f) => this.prepare(f)); const types = node.args.map((a) => this.typeOnly(a)), fn = own.find((f) => f.types.join() === types.join()); if (!fn) this.fail(node, `${node.name}( ${types.join(', ')} ) fits none of ${own.map((f) => f.types.join(', ')).join(' | ')}`);
    if (own.length > 1) this.rule('functions of one name', node); if (!this.done.has(fn)) { this.done.set(fn, null); this.wanted.push(fn); } this.calls?.push(fn);
    const args = [], back = [], given = new Set(), whole = this.whole === node; this.whole = undefined;
    node.args.forEach((a, i) => {
      const p = fn.params[i], e = this.expr(a);
      if (e.sampler) { this.rule('a texture handed on', node); args.push(e.sampler.t); if (this.asks(fn, i)) { this.shared.sampled(e.sampler); args.push(e.sampler.s); } return; }
      if (p.way === 'in') { args.push(e.s); return; }
      this.rule('a value given back (out, inout)', node); const root = a.k === 'name' && !given.has(a.name) ? this.find(a.name) : undefined; given.add(a.name);
      if (root && (root.pointer || root.local)) { args.push(root.pointer ?? `&${root.s}`); return; }
      const t = this.temp(); this.line(`var ${t}: ${this.wgsl(e.t)}${p.way === 'inout' ? ` = ${e.s}` : ''};`); args.push(`&${t}`); back.push([a, { s: t, t: e.t, p: 20, simple: true }]);
    });
    const s = `${fn.as}(${args.join(', ')})`, t = fn.gives; if (fn.params.every((p) => p.way === 'in')) return { s, t, p: 20, heavy: true };
    // What a call gives back has to stand before the rest of the expression is worked out.
    let e = { s: '', t, p: 20 }; if (t === 'void' || whole) this.line(`${s};`); else { e = { s: this.temp(), t, p: 20, simple: true }; this.line(`let ${e.s}: ${this.wgsl(t)} = ${s};`); this.lifted = true; }
    for (const [to, v] of back) this.put(to, v); return e;
  }
  /** Only the type of an expression: what it writes and counts is thrown away. */
  typeOnly(a) { const kept = [this.out, this.temps, this.calls, this.rules, this.lifted, this.whole]; [this.out, this.calls, this.rules, this.whole] = [[], undefined, new Map(), undefined]; try { return this.expr(a).t; } finally { [this.out, this.temps, this.calls, this.rules, this.lifted, this.whole] = kept; } }

  // ---- statements
  /** Sets `to` (a name, a member, a place in a list, or some parts of a vector) to `v`. */
  put(to, v) {
    if (to.k === 'field' && to.field.length > 1 && kindOf(this.typeOnly(to.of)).vec) { this.rule('some parts of a vector set', to); const base = this.expr(to.of), h = this.hold({ ...v, simple: false, c: false }, to); [...PARTS(to.field)].forEach((x, i) => this.line(`${this.wrap(base, 20)}.${x} = ${h.s}.${'xyzw'[i]};`)); return; }
    const e = this.expr(to); if (e.t !== v.t) this.fail(to, `${v.t} into ${e.t}`); this.line(`${e.s} = ${v.s};`);
  }
  assign(node) {
    const v = this.expr(node.v); if (node.op === '=') { this.put(node.to, v); return; }
    const op = node.op.slice(0, -1), e = this.expr(node.to); if (kindOf(e.t).of !== kindOf(v.t).of || PLACE[op] === 8 || (PLACE[op] < 8 && e.t !== v.t)) this.fail(node, `${e.t} ${node.op} ${v.t}`);
    if (node.to.k === 'field' && kindOf(e.t).vec) this.put(node.to, { s: `${e.s} ${op} ${this.wrap(v, PLACE[op] + 1)}`, t: e.t, p: PLACE[op] }); else this.line(`${e.s} ${node.op} ${v.s};`);
  }
  declare(node) {
    const e = node.value && this.expr(node.value), type = node.type.sizes.includes(null) ? e.t : this.type(node.type, node); if (e && e.t !== type) this.fail(node, `${e.t} into ${type}`); this.rule('spelling', node);
    const s = this.safe(node.name), fixed = Boolean(node.const && e); this.scopes.at(-1).set(node.name, { type, s, local: !fixed, constant: fixed && e.c, decl: node });
    return `${fixed ? (e.c ? 'const' : 'let') : 'var'} ${s}: ${this.wgsl(type)}${e ? ` = ${e.s}` : ''}`;
  }
  block(node) { this.depth += 1; this.scopes.push(new Map()); for (const s of node.body) this.write(s); this.scopes.pop(); this.depth -= 1; }
  /** A whole expression: notes which calls stand in it if one of them had to be lifted out. */
  full(work) { this.calls = []; this.lifted = false; const e = work(); if (this.lifted && this.calls.length > 1) this.lifts.push(this.calls); this.calls = undefined; return e; }
  write(node) {
    this.lines.add(node.line);
    switch (node.k) {
      case 'block': this.line('{'); this.block(node); this.line('}'); return;
      case 'var': this.line(`${this.full(() => this.declare(node))};`); return;
      case 'do': this.full(() => this.effect(node.e)); return;
      case 'return': { if (!node.v) { this.line('return;'); return; } const e = this.full(() => this.expr(node.v)); if (e.t !== this.fn.gives) this.fail(node, `${e.t} given back for ${this.fn.gives}`); this.line(`return ${e.s};`); return; }
      case 'break': case 'continue': case 'discard': this.line(`${node.k};`); return;
      case 'if': { const c = this.full(() => this.expr(node.if)); this.line(`if (${c.s}) {`); this.block(node.yes); if (node.no) { this.line('} else {'); this.block(node.no); } this.line('}'); return; }
      case 'for': this.loop(node); return;
      default: this.fail(node, `no rule for the statement ${node.k}`);
    }
  }
  effect(e) {
    if (e.k === 'assign') this.assign(e); else if (e.k === 'step') { const x = this.expr(e.of); this.line(`${x.s} ${e.op[0]}= ${x.t === 'float' ? '1.0f' : '1'};`); }
    else if (e.k === 'call') { this.whole = e; const x = this.expr(e); if (x.s) this.line(`${x.s};`); } else this.fail(e, 'an expression that does nothing');
  }
  loop(node) {
    this.scopes.push(new Map()); const bare = (l) => l.trim().replace(/;$/, ''), first = this.aside(() => node.from.forEach((s) => this.write(s))).lines, c = this.aside(() => (node.if ? this.expr(node.if).s : '')), step = this.aside(() => node.step && this.effect(node.step)).lines;
    if (!c.lines.length && step.length <= 1 && first.length <= 1) { this.line(`for (${bare(first[0] ?? '')}; ${c.e}; ${bare(step[0] ?? '')}) {`); this.block(node.body); this.line('}'); this.scopes.pop(); return; }
    this.rule('a loop taken apart', node); this.line('{'); this.out.push(...first); this.depth += 1; this.line('loop {'); this.out.push(...c.lines); if (c.e) this.line(`  if (!(${c.e})) { break; }`); this.block(node.body); if (step.length) { this.line('  continuing {'); this.out.push(...step); this.line('  }'); } this.line('}'); this.depth -= 1; this.line('}'); this.scopes.pop();
  }

  /** The names a function sets: a parameter among them needs a place of its own. */
  touched(fn) {
    const out = new Set(), root = (x) => { let e = x; while (e.k === 'field' || e.k === 'index') e = e.of; if (e.k === 'name') out.add(e.name); };
    each(fn.body, (x) => { if (x.k === 'assign') root(x.to); if (x.k === 'step') root(x.of); if (x.k === 'call') for (const f of this.byName.get(x.name) ?? []) f.params.forEach((p, i) => { if (p.way !== 'in' && x.args[i]) root(x.args[i]); }); }); return out;
  }
  function(fn) {
    this.prepare(fn); Object.assign(this, { fn, out: [], depth: 1, temps: 0, scopes: [new Map()] }); const set = this.touched(fn), heads = [], here = this.scopes[0]; this.lines.add(fn.line); this.rule('spelling', fn);
    fn.params.forEach((p, i) => {
      const type = fn.types[i], s = this.safe(p.name);
      if (SAMPLER.test(type)) { heads.push(`${s}_t: ${this.texture(type)}`); if (this.asks(fn, i)) heads.push(`${s}_s: ${type.endsWith('Shadow') ? 'sampler_comparison' : 'sampler'}`); here.set(p.name, { type, sampler: { t: `${s}_t`, s: `${s}_s` } }); return; }
      const w = this.wgsl(type); if (p.way !== 'in') { this.rule('a value given back (out, inout)', fn); heads.push(`${s}: ptr<function, ${w}>`); here.set(p.name, { type, s: `(*${s})`, pointer: s }); return; }
      if (set.has(p.name)) { this.rule('a parameter that is changed', fn); heads.push(`${s}_in: ${w}`); this.line(`var ${s}: ${w} = ${s}_in;`); here.set(p.name, { type, s, local: true }); return; }
      heads.push(`${s}: ${w}`); here.set(p.name, { type, s });
    });
    this.scopes.push(new Map()); fn.body.body.forEach((x) => this.write(x)); if (fn.gives !== 'void' && !ends(fn.body)) { this.rule('a last value where none is given', fn); this.line(`return ${this.wgsl(fn.gives)}();`); }
    this.scopes = []; return `fn ${fn.as}(${heads.join(', ')})${fn.gives === 'void' ? '' : ` -> ${this.wgsl(fn.gives)}`} {\n${this.out.join('\n')}\n}`;
  }
  /** Everything `main` reaches. */
  run() { const main = this.byName.get('main')[0]; this.done.set(main, null); this.wanted.push(main); while (this.wanted.length) { const fn = this.wanted.shift(); this.done.set(fn, this.function(fn)); } this.checkOrder(); return this; }
  /** A call that was lifted out of its expression must not set a global that a call beside it reads. */
  checkOrder() {
    const free = (name) => { const g = this.globals.get(name); return g && !g.uniform && !g.const && !g.in; }, known = new Map();
    const reach = (fn) => { if (known.has(fn)) return known.get(fn); const r = { sets: new Set(), reads: new Set() }; known.set(fn, r); each(fn.body, (x) => { if (x.k === 'name' && free(x.name)) r.reads.add(x.name); if (x.k === 'call') for (const f of this.byName.get(x.name) ?? []) { const q = reach(f); q.sets.forEach((g) => r.sets.add(g)); q.reads.forEach((g) => r.reads.add(g)); } }); for (const g of this.touched(fn)) if (free(g)) r.sets.add(g); return r; };
    for (const calls of this.lifts) for (const a of calls) for (const b of calls) if (a !== b) for (const g of reach(a).sets) if (reach(b).reads.has(g)) throw new Error(`${this.stage}: ${a.name} sets ${g}, which ${b.name} reads in the same expression`);
  }
}
/** Whether a block always gives something back. */
function ends(node) { const last = node.body.at(-1); return Boolean(last) && (last.k === 'return' || (last.k === 'block' && ends(last)) || (last.k === 'if' && Boolean(last.no) && ends(last.yes) && ends(last.no))); }

/** The uniforms and textures of a program, both stages together. */
class Shared {
  constructor() { this.uniforms = new Map(); this.textures = new Map(); }
  uniform(name, type, stage) { const was = this.uniforms.get(name); if (was && was.type !== type) throw new Error(`the uniform ${name} is ${was.type} and ${type}`); if (!was) this.uniforms.set(name, { type, stage }); }
  /** A list whose steps are shorter than 16 bytes is laid out as a list of fours. */
  padded(type) { const l = LIST.exec(type), n = l ? kindOf(l[1]).n : 0; return n > 0 && n < 3; }
  texture(name, type, stage) { if (!this.textures.has(name)) this.textures.set(name, { type, sampled: new Set(), stages: new Set() }); this.textures.get(name).stages.add(stage.stage); }
  sampled(sampler) { if (sampler.uniform) this.textures.get(sampler.uniform).sampled.add(sampler.n ?? 0); }
  /** Where every number lies in the block, by the name WebGL gives it. */
  layout() {
    const flat = [], members = [], up = (v, a) => Math.ceil(v / a) * a, LAY = { 1: [4, 4], 2: [8, 8], 3: [16, 12], 4: [16, 16] }; let at = 0;
    const lay = (type, stage) => {
      const l = LIST.exec(type), k = kindOf(type); if (l) { const e = this.padded(type) ? { align: 16, size: 16 } : lay(l[1], stage), step = up(e.size, e.align); if (step % 16) throw new Error(`steps of ${step} bytes in ${type}`); return { align: e.align, size: step * l[2], step }; }
      if (k.mat) return { align: LAY[k.rows][0], size: up(LAY[k.rows][1], LAY[k.rows][0]) * k.cols }; if (k.n) return { align: LAY[k.n][0], size: LAY[k.n][1] };
      let size = 0; const places = stage.struct(type).map((m) => { const e = lay(m.type, stage), o = up(size, e.align); size = o + e.size; return o; }); return { align: 16, size: up(size, 16), places };
    };
    const put = (name, type, offset, stage) => { const l = LIST.exec(type), { step, places } = lay(type, stage); if (l) for (let i = 0; i < l[2]; i += 1) put(`${name}[${i}]`, l[1], offset + i * step, stage); else if (places) stage.struct(type).forEach((m, i) => put(`${name}.${m.name}`, m.type, offset + places[i], stage)); else flat.push({ name, type, offset }); };
    for (const [name, { type, stage }] of this.uniforms) {
      const { align, size } = lay(type, stage), offset = up(at, align), l = LIST.exec(type); at = offset + size; put(name, type, offset, stage); if (/^bvec/.test(type) || (l && /^b/.test(type))) throw new Error(`the uniform ${name}: several of yes and no`);
      members.push(`  ${stage.safe(name)}: ${this.padded(type) ? `array<vec4${LETTER[kindOf(l[1]).of]}, ${l[2]}>` : type === 'bool' ? 'u32' : stage.wgsl(type)},`);
    }
    return { flat, members, size: Math.max(16, up(at, 16)) };
  }
}

/** A type as the pieces that go from stage to stage: a matrix by its columns, a list by its steps. */
function pieces(type) { const l = LIST.exec(type), k = kindOf(type); if (l) return Array.from({ length: +l[2] }, (_, i) => pieces(l[1]).map((c) => ({ at: `[${i}]${c.at}`, type: c.type }))).flat(); return k.mat ? Array.from({ length: k.cols }, (_, i) => ({ at: `[${i}]`, type: vecOf('float', k.rows) })) : [{ at: '', type }]; }

export function translateProgram(vs, fs, options = {}) {
  const shared = new Shared(), V = new Stage(vs, 'vertex', shared, options).run(), F = new Stage(fs, 'fragment', shared, options).run(), up = Boolean(options.upright);
  const varyings = [], attributes = []; // Of what the corners give only what the points read.
  for (const [name, g] of F.usedGlobals) if (g.input) { if (!V.globals.get(name)?.out) throw new Error(`the points read ${name}, the corners do not give it`); V.lookup(name); const marks = F.globals.get(name); if (marks.flat) F.fail(marks, `${name} is flat: WebGL takes a triangle's last corner, WGSL its first`); for (const c of pieces(g.type)) varyings.push({ name, part: c.at, type: c.type, how: marks.centroid ? '@interpolate(perspective, centroid) ' : '' }); }
  // A card has 28 places for them at most, the fine water round the board needs 31: small ones share a place of four numbers, the largest first.
  const places = []; for (const v of [...varyings].sort((a, b) => kindOf(b.type).n - kindOf(a.type).n)) { const { n, of } = kindOf(v.type); let to = places.find((x) => x.how === v.how && x.of === of && x.n + n <= 4); if (!to) { to = { how: v.how, of, n: 0 }; places.push(to); } v.from = `.v${places.indexOf(to)}`; v.at = 'xyzw'.slice(to.n, to.n + n); to.n += n; }
  for (const v of varyings) { const to = places[Number(v.from.slice(2))]; v.from += to.n === kindOf(v.type).n ? '' : `.${v.at}`; }
  for (const [name, g] of V.usedGlobals) if (g.input) pieces(g.type).forEach((c, column) => attributes.push({ name, part: c.at, column, type: c.type, location: attributes.length, field: `a${attributes.length}_${name}` }));
  const outputs = [...F.usedGlobals].filter(([name]) => F.globals.get(name).out).map(([name, g]) => ({ name, type: g.type, location: F.globals.get(name).location ?? 0 }));
  const textures = []; for (const [name, t] of shared.textures) { const l = LIST.exec(t.type); for (let i = 0; i < (l ? +l[2] : 1); i += 1) { const as = l ? `_${i}` : '', place = textures.length * 2; textures.push({ name: l ? `${name}[${i}]` : name, type: l ? l[1] : t.type, texture: { as: `${name}_t${as}`, binding: place }, sampler: t.sampled.has(i) ? { as: `${name}_s${as}`, binding: place + 1 } : undefined, stages: [...t.stages] }); } }
  const { flat, members, size } = shared.layout(), sees = F.builtins.has('gl_FragCoord'), deep = F.builtins.has('gl_FragDepth'), face = F.builtins.has('gl_FrontFacing'), turned = up && sees;
  if (turned) { flat.push({ name: 'glsl_height', type: 'float', offset: size }); members.push('  @align(16) glsl_height: f32,'); }
  const text = (S, other) => {
    for (const { type } of shared.uniforms.values()) { const t = type.replace(/\[.*$/, ''); if (!S.structNames.has(t) && other.structNames.has(t)) S.structNames.set(t, other.structNames.get(t)); if (S.structNames.has(t)) S.struct(t); }
    return ['diagnostic(off, derivative_uniformity);', ...[...S.structs].map(([n, m]) => `struct ${S.safe(n)} {\n${m.map((x, i) => `  ${i ? '' : '@align(16) '}${S.safe(x.name)}: ${S.wgsl(x.type)},`).join('\n')}\n}`),
      ...(shared.uniforms.size ? [`struct Uniforms_ {\n${members.join('\n')}\n}`, '@group(0) @binding(0) var<uniform> U_: Uniforms_;'] : []),
      ...textures.filter((t) => t.stages.includes(S.stage)).flatMap((t) => [`@group(1) @binding(${t.texture.binding}) var ${t.texture.as}: ${S.texture(t.type)};`, ...(t.sampler ? [`@group(1) @binding(${t.sampler.binding}) var ${t.sampler.as}: ${t.type.endsWith('Shadow') ? 'sampler_comparison' : 'sampler'};`] : [])]),
      ...[...S.builtins].map((b) => `var<private> ${b}: ${S.wgsl(BUILTIN[b])};`),
      ...[...S.usedGlobals.values()].filter((g) => g.global).map((g) => `${g.constant ? 'const' : 'var<private>'} ${g.s}: ${S.wgsl(g.type)}${g.init ? ` = ${g.init}` : ''};`), ...S.helpers.values(), ...S.done.values()];
  };
  const vary = places.map((x, i) => `  @location(${i}) ${x.how}v${i}: ${V.wgsl(vecOf(x.of, x.n))},`), list = (...lines) => lines.flat().filter(Boolean).join('\n'), id = V.builtins.has('gl_VertexID'), instance = V.builtins.has('gl_InstanceID'); V.builtins.add('gl_Position');
  const vertex = list(text(V, F), 'struct Corner_ {', '  @builtin(position) at: vec4f,', vary, '}', 'struct Given_ {', attributes.map((a) => `  @location(${a.location}) ${a.field}: ${V.wgsl(a.type)},`), '  @builtin(vertex_index) vertex: u32,', instance && '  @builtin(instance_index) instance: u32,', '}', '@vertex fn corner(given: Given_) -> Corner_ {',
    attributes.map((a) => `  ${V.safe(a.name)}${a.part} = given.${a.field};`), id && '  gl_VertexID = i32(given.vertex);', instance && '  gl_InstanceID = i32(given.instance);', '  glsl_main();', '  var out: Corner_;', varyings.flatMap((v) => { const [, slot, parts] = v.from.split('.'), from = `${V.safe(v.name)}${v.part}`; return !parts || parts.length === 1 ? [`  out${v.from} = ${from};`] : [...parts].map((x, i) => `  out.${slot}.${x} = ${from}.${'xyzw'[i]};`); }), `  out.at = vec4f(gl_Position.x, ${up ? '' : '-'}gl_Position.y, (gl_Position.z + gl_Position.w) * 0.5f, gl_Position.w);`, '  return out;', '}', '');
  const fragment = list(text(F, V), 'struct Point_ {', '  @builtin(position) at: vec4f,', face && '  @builtin(front_facing) front: bool,', vary, '}', 'struct Colour_ {', outputs.map((o) => `  @location(${o.location}) o${o.location}: ${F.wgsl(o.type)},`), deep && '  @builtin(frag_depth) depth: f32,', '}', '@fragment fn point(given: Point_) -> Colour_ {',
    varyings.map((v) => `  ${F.safe(v.name)}${v.part} = given${v.from};`), sees && `  gl_FragCoord = vec4f(given.at.x, ${turned ? 'U_.glsl_height - ' : ''}given.at.y, given.at.z, given.at.w);`, face && '  gl_FrontFacing = given.front;', deep && '  gl_FragDepth = given.at.z;', '  glsl_main();', '  var out: Colour_;', outputs.map((o) => `  out.o${o.location} = ${F.safe(o.name)};`), deep && '  out.depth = gl_FragDepth;', '  return out;', '}', '');
  // How the lines went over: only those of what `main` reaches count.
  const count = (S) => { const reached = [...S.lines].filter(Boolean), spelled = S.rules.get('spelling') ?? new Set(), ruled = new Set(), rules = {}; for (const [n, set] of S.rules) if (n !== 'spelling') { rules[n] = set.size; set.forEach((l) => ruled.add(l)); } return { text: S.total, live: S.live.size, reached: reached.length, asTheyAre: reached.filter((l) => !ruled.has(l) && !spelled.has(l)).length, spelling: reached.filter((l) => !ruled.has(l) && spelled.has(l)).length, byRule: reached.filter((l) => ruled.has(l)).length, functions: S.done.size, rules }; };
  return { vertex, fragment, uniforms: flat, block: size + (turned ? 16 : 0), textures, attributes, varyings: varyings.length, places: places.length, outputs, stats: { vertex: count(V), fragment: count(F) } };
}
