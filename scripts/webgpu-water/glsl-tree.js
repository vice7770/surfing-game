// Reads the words of glsl-words.js into a tree. Only what the game's finished texts use; anything else stops with its line. Dev only.
const TYPE = /^(void|bool|int|uint|float|[biu]?vec[234]|mat[234](x[234])?|[iu]?sampler(2D|3D|Cube|2DArray)|sampler(2D|Cube|2DArray)Shadow)$/;
const SKIP = new Set(['highp', 'mediump', 'lowp', 'invariant', 'smooth']), MARKS = new Set(['uniform', 'in', 'out', 'const', 'centroid', 'flat']);
const LEVELS = [['||'], ['^^'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=']);

/** `{structs, globals, functions}`; a node is `{k: kind, line, …}`; a type is still `{base, sizes}`, its lengths expressions. */
export function parse(list) {
  let at = 0; const structs = new Map(), globals = [], functions = [];
  const peek = (n = 0) => list[at + n]?.t, line = () => list[at]?.line ?? list.at(-1)?.line ?? 0;
  const fail = (what) => { throw new Error(`line ${line()}: ${what} at "${list.slice(at, at + 6).map((w) => w.t).join(' ')}"`); };
  const take = (t) => { if (t !== undefined && peek() !== t) fail(`"${t}" is missing`); at += 1; return list[at - 1]; };
  const name = () => { if (list[at]?.k !== 'n') fail('a name is missing'); return take().t; };
  const isType = (t) => TYPE.test(t ?? '') || structs.has(t), skip = () => { while (SKIP.has(peek())) at += 1; };
  const sizes = () => { const out = []; while (peek() === '[') { take(); out.push(peek() === ']' ? null : expression()); take(']'); } return out; };
  const typeOf = () => { skip(); if (!isType(peek())) fail('a type is missing'); return { base: take().t, sizes: sizes() }; };
  const both = (t, more) => ({ base: t.base, sizes: [...more, ...t.sizes] });

  function primary() {
    const w = list[at]; if (!w) fail('the text ends'); const l = w.line;
    if (w.t === '(') { take(); const e = expression(); take(')'); return e; }
    if (w.k === 'd') { take(); return /^0x|^\d+u?$/i.test(w.t) ? { k: 'int', v: w.t.replace(/u$/i, ''), unsigned: /u$/i.test(w.t), line: l } : { k: 'float', v: w.t.replace(/f$/i, ''), line: l }; }
    if (w.t === 'true' || w.t === 'false') { take(); return { k: 'bool', v: w.t, line: l }; }
    if (w.k !== 'n') fail('nothing begins so');
    if (isType(w.t)) { const type = typeOf(); return { k: 'make', type, args: args(), line: l }; }
    take(); return peek() === '(' ? { k: 'call', name: w.t, args: args(), line: l } : { k: 'name', name: w.t, line: l };
  }
  function args() { take('('); const out = []; if (peek() === 'void') take(); while (peek() !== ')') { out.push(assignment()); if (peek() === ',') take(); else if (peek() !== ')') fail('"," is missing'); } take(')'); return out; }
  function postfix() {
    let e = primary();
    for (;;) {
      const l = line(), t = peek();
      if (t === '[') { take(); const i = expression(); take(']'); e = { k: 'index', of: e, i, line: l }; }
      else if (t === '.') { take(); const field = name(); if (field === 'length' && peek() === '(') { args(); e = { k: 'length', of: e, line: l }; } else e = { k: 'field', of: e, field, line: l }; }
      else if (t === '++' || t === '--') { take(); e = { k: 'step', op: t, of: e, line: l }; } else return e;
    }
  }
  function unary() { const t = peek(), l = line(); if (t === '++' || t === '--') { take(); return { k: 'step', op: t, of: unary(), first: true, line: l }; } if (['+', '-', '!', '~'].includes(t)) { take(); return { k: 'unary', op: t, of: unary(), line: l }; } return postfix(); }
  function binary(n = 0) { if (n === LEVELS.length) return unary(); let a = binary(n + 1); while (LEVELS[n].includes(peek())) { const l = line(), op = take().t; a = { k: 'binary', op, a, b: binary(n + 1), line: l }; } return a; }
  function assignment() {
    const l = line(), a = binary();
    if (peek() === '?') { take(); const yes = assignment(); take(':'); return { k: 'choose', if: a, yes, no: assignment(), line: l }; }
    if (ASSIGN.has(peek())) { const op = take().t; return { k: 'assign', op, to: a, v: assignment(), line: l }; }
    return a;
  }
  const expression = () => { const e = assignment(); if (peek() === ',') fail('two expressions behind each other'); return e; };

  /** `float a = 1.0, b[ 2 ];` */
  function declaration(marks) {
    const type = typeOf(), out = [];
    for (;;) { const l = line(), n = name(), own = both(type, sizes()); let value; if (peek() === '=') { take(); value = assignment(); } out.push({ k: 'var', name: n, type: own, value, line: l, ...marks }); if (peek() !== ',') break; take(); }
    take(';'); return out;
  }
  function block() { const l = line(), body = []; take('{'); while (peek() !== '}') body.push(...statement()); take('}'); return { k: 'block', body, line: l }; }
  const nested = () => { const l = line(), s = statement(); return s.length === 1 && s[0].k === 'block' ? s[0] : { k: 'block', body: s, line: l }; };
  const head = () => { take('('); const e = expression(); take(')'); return e; };
  function statement() {
    const t = peek(), l = line();
    if (t === '{') return [block()];
    if (t === ';') { take(); return []; }
    if (t === 'if') { take(); const c = head(), yes = nested(); let no; if (peek() === 'else') { take(); no = nested(); } return [{ k: 'if', if: c, yes, no, line: l }]; }
    if (t === 'for') { take(); take('('); const from = statement(), c = peek() === ';' ? undefined : expression(); take(';'); const step = peek() === ')' ? undefined : expression(); take(')'); return [{ k: 'for', from, if: c, step, body: nested(), line: l }]; }
    if (t === 'while') { take(); const c = head(); return [{ k: 'for', from: [], if: c, body: nested(), line: l }]; }
    if (t === 'return') { take(); const v = peek() === ';' ? undefined : expression(); take(';'); return [{ k: 'return', v, line: l }]; }
    if (t === 'break' || t === 'continue' || t === 'discard') { take(); take(';'); return [{ k: t, line: l }]; }
    if (t === 'do' || t === 'switch') fail(`${t} is not read`);
    if (t === 'const') { take(); return declaration({ const: true }); }
    if (SKIP.has(t) || (isType(t) && (list[at + 1]?.k === 'n' || (peek(1) === '[' && declares())))) return declaration({});
    const e = expression(); take(';'); return [{ k: 'do', e, line: l }];
  }
  /** `float[ 3 ] a` and not `float[ 3 ]( … )`. */
  function declares() { let i = at + 1; while (list[i].t === '[') { let d = 0; do { if (list[i].t === '[') d += 1; if (list[i].t === ']') d -= 1; i += 1; } while (d); } return list[i].k === 'n'; }

  while (at < list.length) {
    const marks = {}, l = line();
    if (peek() === ';') { take(); continue; }
    if (peek() === 'precision') { at += 3; take(';'); continue; }
    for (;;) {
      const t = peek();
      if (t === 'layout') { take(); take('('); while (peek() !== ')') { const key = name(); if (peek() === '=') { take(); marks[key] = Number(take().t); } if (peek() === ',') take(); } take(')'); }
      else if (MARKS.has(t)) { marks[t] = true; take(); } else if (SKIP.has(t)) take(); else break;
    }
    if (peek() === 'struct') {
      take(); const n = name(), members = []; take('{'); while (peek() !== '}') members.push(...declaration({})); take('}'); structs.set(n, { name: n, members, line: l });
      if (peek() !== ';') globals.push({ k: 'var', type: { base: n, sizes: [] }, name: name(), line: l, ...marks }); take(';'); continue;
    }
    const start = at, type = typeOf(), n = name();
    if (peek() !== '(') { at = start; globals.push(...declaration(marks)); continue; }
    take('('); const params = [];
    while (peek() !== ')') {
      if (peek() === 'void') { take(); continue; }
      let way = 'in'; while (['in', 'out', 'inout', 'const'].includes(peek()) || SKIP.has(peek())) { const t = take().t; if (t === 'out' || t === 'inout') way = t; }
      const pt = typeOf(), pn = list[at]?.k === 'n' ? name() : `unnamed${params.length}`; params.push({ name: pn, type: both(pt, sizes()), way }); if (peek() === ',') take(); else if (peek() !== ')') fail('"," is missing');
    }
    take(')'); if (peek() === ';') { take(); continue; }
    const body = block(); functions.push({ name: n, type, params, body, line: l, end: list[at - 1].line });
  }
  return { structs, globals, functions };
}
