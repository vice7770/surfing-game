import type { Direction, Rect } from '../spatialNav';

/**
 * The word an arrow or a pad moves the mark to on a page of the magazine, or none. The words are of very different widths, so what counts is the way from
 * edge to edge, not between middles (`spatialNext`): the nearest that way, and rather one beside it than one off to the side.
 */
export function nextWord(rects: readonly Rect[], from: number, direction: Direction): number | undefined {
  const a = rects[from], across = direction === 'left' || direction === 'right';
  let best: number | undefined, least = Infinity;
  rects.forEach((b, index) => {
    if (index === from) return;
    const right = b.x - (a.x + a.width), left = a.x - (b.x + b.width), down = b.y - (a.y + a.height), up = a.y - (b.y + b.height);
    const ahead = { left, right, up, down }[direction];
    if (ahead < -Math.min(a.height, b.height) / 2) return;
    const aside = Math.max(0, ...(across ? [up, down] : [left, right]));
    const off = across ? Math.abs(b.y + b.height / 2 - a.y - a.height / 2) : Math.abs(b.x + b.width / 2 - a.x - a.width / 2);
    const way = Math.max(0, ahead) + aside * 3 + off * (across ? 0.6 : 0.12);
    if (way < least) [best, least] = [index, way];
  });
  return best;
}
