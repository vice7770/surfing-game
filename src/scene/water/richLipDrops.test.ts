import type { Points } from 'three';
import { describe, expect, it } from 'vitest';
import { POOL_CURL_ROWS, PoolCurtain } from '../../wave/pool/PoolCurtain';
import { LipSheetMesh } from '../LipSheetMesh';

describe('Peeling pool crest spray', () => {
  it.each([1.5, 1.8])('sheds fine spray along a pitching %s m roof and stops at closure', height => {
    const curtain = new PoolCurtain();
    const lip = new LipSheetMesh();
    lip.setLook('rich');
    lip.setShade(true, true);
    const stations = 41;
    const points = new Float32Array(4 * stations * POOL_CURL_ROWS);
    const triangles = new Uint32Array(6 * stations * (POOL_CURL_ROWS - 1));
    const section = (age: number, closure: number, time: number) => {
      curtain.update(time, Array.from({ length: stations }, (_, i) => ({
        id: 1, x: i * 0.24, y: 0.75 * height, z: 0, height, age, speed: 5,
      })));
      const sheet = curtain.writeSheet(points, triangles);
      lip.showTriangles(points, sheet.points, 4, triangles, sheet.triangles, time, { closureAt: () => closure });
      return (lip.mesh.getObjectByName('lip-droplets') as Points).geometry;
    };

    // The highest point of a freely pitching roof is H/8 above the crest.
    const apex = (0.75 + 0.125) * height;
    const geometry = section(0.9, 0, 27);
    const position = geometry.getAttribute('position');
    const drop = geometry.getAttribute('drop');
    const seen = new Set<number>();
    let fine = 0;
    for (let i = 0; i < geometry.drawRange.count; i++) {
      if (position.getY(i) < apex + 0.03) continue;
      expect(position.getY(i)).toBeLessThan(apex + 0.28);
      expect(drop.getX(i)).toBeLessThan(0.121);
      if (drop.getX(i) > 0.015) {
        expect(drop.getY(i)).toBeLessThanOrEqual(0.341);
      } else {
        fine++;
        seen.add(Math.floor(position.getX(i)));
      }
    }
    expect(fine).toBeGreaterThan(480);
    expect(seen.size).toBeGreaterThanOrEqual(9);
    const count = geometry.drawRange.count;
    const snapshot = position.array.slice(0, count * 3);
    section(0.9, 0, 27.1);
    expect(position.array.slice(0, count * 3)).not.toEqual(snapshot);
    section(0.9, 0, 27);
    expect(position.array.slice(0, count * 3)).toEqual(snapshot);
    expect(section(0.9, 1, 28).drawRange.count).toBe(0);
    lip.dispose();
  });
});
