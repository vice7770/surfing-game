/** The foot by `LINE.md`: the board's middle comes over it; for a board already on the wall (or a wall that grows under it), the lowest place before it climbs, from the row `from` on. */
export function footOf(rows, I, from = -Infinity) {
  const v = rows.filter((o) => o[I.tS] >= from && o[I.share] > 0.5 && o[I.toCrest] >= -0.3); if (!v.length) return undefined;
  const first = v.findIndex((o) => o[I.toFoot] <= 0); if (first < 0) return undefined;
  if (first > 0) return { row: v[first], how: 'came over it' };
  let top = 0; for (let i = 1; i < v.length; i += 1) if (v[i][I.high] > v[top][I.high]) top = i;
  let low = 0; for (let i = 1; i <= top; i += 1) if (v[i][I.high] < v[low][I.high]) low = i;
  return { row: v[low], how: top === 0 ? 'only goes down' : 'on it already' };
}
