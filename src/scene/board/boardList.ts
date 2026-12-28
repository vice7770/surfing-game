/** A board's look: resin colours per surface, rails, stringer, an optional spray fading along the board, and the pad. */
export interface BoardDesign {
  id: string;
  deck: string;
  bottom: string;
  rail: string;
  stringer: string;
  /** A spray of colour fading in from `from` to `to` (fractions of the length from the tail). */
  spray?: { color: string; from: number; to: number };
  pad: string;
}

/** Five unbranded designs. */
export const BOARD_DESIGNS: readonly BoardDesign[] = [
  { id: 'classic', deck: '#f2ecdc', bottom: '#efe7d3', rail: '#e3d8bf', stringer: '#8a6a45', pad: '#1d2328' },
  { id: 'sunset-fade', deck: '#f4efe4', bottom: '#f2b37a', rail: '#e07a55', stringer: '#6d4f33', spray: { color: '#e46b4a', from: 0.55, to: 1 }, pad: '#2a2f33' },
  { id: 'sea-glass', deck: '#dcefe9', bottom: '#9fd3cb', rail: '#6fb7ae', stringer: '#4f3c2a', spray: { color: '#6fb7ae', from: 0.35, to: 0 }, pad: '#244e50' },
  { id: 'midnight', deck: '#e8e6e1', bottom: '#1f2a3a', rail: '#2c3a50', stringer: '#c9b27c', pad: '#111418' },
  { id: 'coral-rail', deck: '#f6f2ea', bottom: '#f6f2ea', rail: '#de7860', stringer: '#7b5a3c', pad: '#de7860' },
];
