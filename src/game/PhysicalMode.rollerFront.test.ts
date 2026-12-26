import { Mesh, PerspectiveCamera, Scene, type WebGLRenderer } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROLLER_FRONT_FAR, RollerFrontMesh, rollerFrontMode } from '../scene/RollerFrontMesh';
import { WaterSurface, type SurfaceSource } from '../scene/WaterSurface';
import { BAND_LOOK_FIELD, BAND_LOOK_STRIDE } from '../wave/SpillingCurl';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { PhysicalMode } from './PhysicalMode';
import type { SurfZoneHost } from './SurfZoneHost';

const COLUMNS = 8;

/** The mode over a Rich sea with one band of white in it: `foamEngine` as the sea's config says, `live` with the live pieces under way. */
function withBand({ foamEngine, live = true }: { foamEngine?: 'on'; live?: boolean }) {
  const source: SurfaceSource = {
    grid: { xMin: 0, zMin: 0, spacing: 1, nx: COLUMNS, nz: 8 }, time: 0, bedRevision: 0, cubic: true,
    write: () => {}, writeBed: () => {}, writeFlow: () => {}, rollerColumns: COLUMNS, writeRoller: () => COLUMNS,
  };
  const water = new WaterSurface(source);
  water.setLook('rich');
  water.update();
  const mesh = new RollerFrontMesh(water.materialUniforms);
  const roller = new Float32Array(ROLLER_SLOTS * COLUMNS * ROLLER_STRIDE);
  const rollerLook = new Float32Array(ROLLER_SLOTS * COLUMNS * BAND_LOOK_STRIDE);
  for (let column = 2; column < 6; column += 1) {
    roller[column * ROLLER_STRIDE + ROLLER_FIELD.scale] = 1;
    rollerLook[column * BAND_LOOK_STRIDE + BAND_LOOK_FIELD.height] = 2;
  }
  const mode = new PhysicalMode(new Scene());
  const sea = { status: {}, roller, rollerLook };
  mode.host = { snapshot: sea } as unknown as SurfZoneHost;
  mode.config = { foamEngine } as SurfZoneConfig;
  Object.assign(mode as object, { rollerFront: { mesh, water }, foamLive: live ? {} : undefined });
  const update = vi.spyOn(mesh, 'update');
  const view = new PerspectiveCamera();
  /** Whether a picture of the same snapshot draws the front, the camera `away` m from the band. */
  const picture = (away: number) => { view.position.set(3, 2, away); mode.drawRollerFront(view); return mesh.mesh.visible; };
  return {
    mode, mesh, update, picture,
    /** Whether the front is drawn in a picture of a new snapshot, and in the next picture of the same one, from close by or `away` m off. */
    pictures: (away = 5) => {
      sea.status = {};
      return [0, 1].map(() => picture(away));
    },
  };
}

describe('the roller front beside the live foam', () => {
  afterEach(() => { rollerFrontMode.on = true; });

  it('stays hidden near the camera, where the live foam takes its place, on every new snapshot too', () => {
    const { pictures } = withBand({ foamEngine: 'on' });
    for (let snapshot = 0; snapshot < 3; snapshot += 1) expect(pictures()).toEqual([false, false]);
  });

  it('is drawn where it stands far away, in the pictures between two snapshots too, and goes with the camera, not with the sea', () => {
    const { pictures, picture, mesh } = withBand({ foamEngine: 'on' });
    expect(pictures(100)).toEqual([true, true]);
    expect(picture(5)).toBe(false);
    expect(picture(100)).toBe(true);
    expect(mesh.far.value.toArray()).toEqual([ROLLER_FRONT_FAR.from, ROLLER_FRONT_FAR.to]);
  });

  it('knows no distance until the live foam is under way, nor in a sea without it', () => {
    const { mode, mesh, pictures } = withBand({ foamEngine: 'on', live: false });
    pictures();
    expect(mesh.far.value.y).toBeLessThan(0);
    Object.assign(mode as object, { foamLive: {} });
    pictures();
    expect(mesh.far.value.x).toBe(ROLLER_FRONT_FAR.from);
    mode.config = {} as SurfZoneConfig;
    pictures();
    expect(mesh.far.value.y).toBeLessThan(0);
  });

  it('is drawn until the live foam is under way, and hidden from then on', () => {
    const { mode, pictures } = withBand({ foamEngine: 'on', live: false });
    expect(pictures()).toEqual([true, true]);
    Object.assign(mode as object, { foamLive: {} });
    expect(pictures()).toEqual([false, false]);
  });

  it('is drawn in a sea without the live foam ("New foam" off, the Wave Pool), whatever the sea before it had', () => {
    const { mode, pictures, update } = withBand({});
    expect(pictures()).toEqual([true, true]);
    expect(update).toHaveBeenCalledTimes(1);
    mode.config = { foamEngine: 'on' } as SurfZoneConfig;
    expect(pictures()).toEqual([false, false]);
    mode.config = {} as SurfZoneConfig;
    expect(pictures()).toEqual([true, true]);
  });

  it('is not drawn with `?rollerFront=off`, and comes back with the switch', () => {
    const { pictures } = withBand({});
    rollerFrontMode.on = false;
    expect(pictures()).toEqual([false, false]);
    rollerFrontMode.on = true;
    expect(pictures()).toEqual([true, true]);
  });
});

describe('the board\'s splash behind the loading picture', () => {
  /** A Canyon with the live foam (its splash as `takeBoard` makes it) and a surfer in the water or none. */
  function withSplash(riding = true) {
    const { mode } = withBand({ foamEngine: 'on' }), splash = new Mesh(), foam: Record<string, unknown> = { pieces: { mesh: new Mesh() }, motion: { wind: { set: () => undefined } }, setBody: () => undefined, update: () => undefined };
    foam.takeBoard = vi.fn(() => { foam.board = { places: {}, pieces: { mesh: splash } }; return { mesh: splash }; });
    Object.assign(mode as object, { foamLive: foam, shown: true });
    mode.config = { foamEngine: 'on', boardSplash: 'engine' } as SurfZoneConfig;
    (mode.host as unknown as { config: object }).config = mode.config;
    mode.surfer.group.visible = riding;
    Object.assign(mode as object, { riderState: { ...(mode as unknown as { riderState: object }).riderState } });
    return { mode, splash, foam, draw: () => mode.drawFoamEngine(new PerspectiveCamera(), {} as WebGLRenderer) };
  }

  it('is among what shows later once there is a surfer, and not with the row off or without the switch', () => {
    const { mode, splash, foam, draw } = withSplash();
    draw();
    expect(foam.takeBoard).toHaveBeenCalledTimes(1);
    expect(mode.shownLater).toContain(splash);
    mode.splashAmount = 'off';
    expect(mode.shownLater).not.toContain(splash);
    mode.splashAmount = 'less';
    mode.config = { foamEngine: 'on' } as SurfZoneConfig;
    expect(mode.shownLater).not.toContain(splash);
  });

  it('is not made for a sea without a surfer, nor with the row off', () => {
    const alone = withSplash(false), off = withSplash();
    off.mode.splashAmount = 'off';
    for (const { draw, foam, mode, splash } of [alone, off]) {
      draw();
      expect(foam.takeBoard).not.toHaveBeenCalled();
      expect(mode.shownLater).not.toContain(splash);
    }
    off.mode.splashAmount = 'full';
    off.draw();
    expect(off.foam.takeBoard).toHaveBeenCalledTimes(1);
  });
});
