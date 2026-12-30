// The preprocessor of GLSL ES 3.00 over the finished text three.js hands to the card: gives the words that are left. Dev only.

/** Runs the preprocessor's lines. Each word keeps the line it stands on; `macro` marks what a #define brought. */
export function preprocess(source, given = {}) {
  const text = source.replace(/\\\r?\n/g, '').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, '');
  const macros = new Map(Object.entries({ GL_ES: '1', __VERSION__: '300', GL_FRAGMENT_PRECISION_HIGH: '1', ...given }).map(([k, v]) => [k, { body: words(String(v), 0) }]));
  const out = [], stack = [], on = (list = stack) => list.every((s) => s.on);
  text.split('\n').forEach((line, i) => {
    const m = line.match(/^\s*#\s*(\w+)?\s*(.*?)\s*$/);
    if (!m) { if (on()) out.push(...words(line, i + 1)); return; }
    const [, word, rest] = m;
    if (word === 'ifdef' || word === 'ifndef') { const yes = macros.has(rest.trim()) === (word === 'ifdef'); stack.push({ on: yes, done: yes }); }
    else if (word === 'if') { const yes = on() && truth(rest, macros); stack.push({ on: yes, done: yes }); }
    else if (word === 'elif') { const s = stack.at(-1); s.on = !s.done && on(stack.slice(0, -1)) && truth(rest, macros); s.done ||= s.on; }
    else if (word === 'else') { const s = stack.at(-1); s.on = !s.done; s.done = true; }
    else if (word === 'endif') stack.pop();
    else if (!on() || !word || ['version', 'extension', 'pragma', 'line'].includes(word)) return;
    else if (word === 'define') { const d = rest.match(/^(\w+)(\(([^)]*)\))?\s*([\s\S]*)$/); macros.set(d[1], { params: d[2] ? d[3].split(',').map((p) => p.trim()).filter(Boolean) : undefined, body: words(d[4], i + 1) }); }
    else if (word === 'undef') macros.delete(rest.trim());
    else throw new Error(`line ${i + 1}: #${word} ${rest}`);
  });
  if (stack.length) throw new Error('an #if without its #endif');
  return expand(out, macros);
}

const WORD = /\s*(?:([A-Za-z_]\w*)|((?:\d+\.\d*|\.\d+)(?:[eE][+-]?\d+)?[fF]?|\d+[eE][+-]?\d+[fF]?|0[xX][\da-fA-F]+[uU]?|\d+[uU]?)|(<<=|>>=|\+\+|--|<=|>=|==|!=|&&|\|\||\^\^|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|##|[-+*/%<>=!&|^~?:.,;(){}[\]#]))/y;
/** Cuts a line into words: names (n), numbers (d) and signs (s). */
export function words(line, at) {
  const out = []; let from = 0; WORD.lastIndex = 0;
  for (;;) {
    const m = WORD.exec(line);
    if (!m) { if (line.slice(from).trim()) throw new Error(`line ${at}: cannot read "${line.slice(from, from + 30)}"`); return out; }
    from = WORD.lastIndex; out.push({ k: m[1] ? 'n' : m[2] ? 'd' : 's', t: m[1] ?? m[2] ?? m[3], line: at });
  }
}

function expand(list, macros, hidden = new Set()) {
  const out = [];
  for (let i = 0; i < list.length; i += 1) {
    const w = list[i], macro = w.k === 'n' && !hidden.has(w.t) ? macros.get(w.t) : undefined;
    if (!macro || (macro.params && list[i + 1]?.t !== '(')) { out.push(w); continue; }
    const inner = new Set(hidden).add(w.t), here = (x) => ({ ...x, line: w.line, macro: true });
    if (!macro.params) { out.push(...expand(macro.body.map(here), macros, inner)); continue; }
    const args = [[]]; let depth = 0, j = i + 1;
    for (; j < list.length; j += 1) {
      const t = list[j].t;
      if (t === '(' || t === '[') depth += 1; else if (t === ')' || t === ']') { depth -= 1; if (!depth) break; }
      if (depth === 1 && t === '(' && args.length === 1 && !args[0].length && j === i + 1) continue;
      if (depth === 1 && t === ',') args.push([]); else args.at(-1).push(list[j]);
    }
    if (j === list.length) throw new Error(`line ${w.line}: ${w.t}( is not closed`);
    const filled = args.map((a) => expand(a, macros, hidden)), body = [];
    for (const b of macro.body) { const p = b.k === 'n' ? macro.params.indexOf(b.t) : -1; if (p < 0) body.push(here(b)); else body.push(...filled[p].map((x) => ({ ...x, line: w.line }))); }
    for (let k = 1; k < body.length - 1; k += 1) if (body[k].t === '##') { body.splice(k - 1, 3, { ...body[k - 1], t: body[k - 1].t + body[k + 1].t }); k -= 1; }
    out.push(...expand(body, macros, inner)); i = j;
  }
  return out;
}

const LEVELS = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
const DO = { '||': (a, b) => +(a || b), '&&': (a, b) => +(a && b), '|': (a, b) => a | b, '^': (a, b) => a ^ b, '&': (a, b) => a & b, '==': (a, b) => +(a === b), '!=': (a, b) => +(a !== b), '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b), '<<': (a, b) => a << b, '>>': (a, b) => a >> b, '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => Math.trunc(a / b), '%': (a, b) => a % b };
/** What an #if says. */
function truth(text, macros) {
  const raw = words(text, 0), list = [];
  for (let i = 0; i < raw.length; i += 1) if (raw[i].t === 'defined') { const bare = raw[i + 1].t !== '('; list.push({ k: 'd', t: macros.has(raw[i + (bare ? 1 : 2)].t) ? '1' : '0' }); i += bare ? 1 : 3; } else list.push(raw[i]);
  const all = expand(list, macros); let at = 0;
  const one = () => { const w = all[at]; at += 1; if (!w) throw new Error(`#if ${text}`); if (w.t === '(') { const v = level(0); at += 1; return v; } if (w.t === '!') return +!one(); if (w.t === '-') return -one(); if (w.t === '+') return one(); return w.k === 'n' ? 0 : Number.parseInt(w.t); };
  const level = (n) => { if (n === LEVELS.length) return one(); let v = level(n + 1); while (LEVELS[n].includes(all[at]?.t)) { const op = all[at].t; at += 1; v = DO[op](v, level(n + 1)); } return v; };
  const v = level(0); if (at < all.length) throw new Error(`#if ${text}`); return Boolean(v);
}

/** The words as a text again, line by line. */
export function textOf(list) { let out = '', line = list[0]?.line; for (const w of list) { out += w.line === line ? ' ' : '\n'; line = w.line; out += w.t; } return out; }
