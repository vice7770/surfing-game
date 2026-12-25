/** Every wave whose white runs over the reef (x 55 to -45): when, how high beside the white, and how long its shape stands there. Seen once a step of the sea, 1/60 s. */
const STEP = 1 / 60, middle = (v: number[]) => [...v].sort((a, b) => a - b)[v.length >> 1];

export class Tally {
  private readonly waves = new Map<number, { from: number; to: number; H: number[]; g: number[] }>();

  see(tracker: any, time: number): void {
    for (const wave of tracker.waves) {
      if (wave.front > 55 || wave.front < -45 || time - wave.seen > 0.4) continue;
      const lane = wave.lanes.get(Math.round(wave.front / 2));
      if (!lane?.live) continue;
      let w = this.waves.get(wave.id);
      if (!w) this.waves.set(wave.id, w = { from: time, to: 0, H: [], g: [] });
      w.to = time; w.H.push(lane.top - lane.low); w.g.push(lane.g);
    }
  }

  /** A line a wave; and how many of those `high` m or more stand whole (a share of 0.9 or more) for 2 and for 6 s. */
  report(high: number): string {
    let count = 0, some = 0, whole = 0;
    const lines: string[] = [];
    for (const [id, w] of this.waves) {
      const H = middle(w.H), t = (least: number) => w.g.filter((g) => g >= least).length * STEP;
      if (w.to - w.from < 2) continue;
      if (H >= high) { count += 1; if (t(0.9) >= 2) some += 1; if (t(0.9) >= 6) whole += 1; }
      lines.push(`  wave ${id}: ${w.from.toFixed(1)}-${w.to.toFixed(1)} s, height ${H.toFixed(2)} (${Math.min(...w.H).toFixed(1)}-${Math.max(...w.H).toFixed(1)}), half ${t(0.5).toFixed(1)} s, whole ${t(0.9).toFixed(1)} s`);
    }
    return `${lines.length} waves over the reef, ${count} of ${high} m or more; ${some} of those whole for 2 s, ${whole} for 6 s\n${lines.join('\n')}`;
  }
}
