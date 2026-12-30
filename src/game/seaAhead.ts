import { solverStage } from '../wave/solverStage';
import { barrelCaseBytes, surfZoneConfigFor, waveCaseBytes, type HostExtras, type PhysicalSettings, type SurfZoneHostFactory } from './PhysicalMode';
import type { SurfZoneHost } from './SurfZoneHost';
import { sweptBarrelOn } from '../wave/SurfZoneSimulation';

/** A rehearsal may read the ride's water, but cannot step it or end it. */
function lent(host: SurfZoneHost): SurfZoneHost {
  return new Proxy(host, {
    get(own, name) {
      if (name === 'advance' || name === 'dispose') return () => { /* only lent */ };
      const value: unknown = Reflect.get(own, name, own);
      return typeof value === 'function' ? value.bind(own) : value;
    },
    set: (own, name, value) => Reflect.set(own, name, value, own),
  });
}

/** Which sea a surf zone is: its whole config, and what else its maker was given. */
const keyOf = (config: unknown, maker: unknown): string => JSON.stringify([config, maker]);

/**
 * The sea of the next ride, made while the player is still in the menus. It is the ride's own surf zone, spun up in its own worker and then left alone:
 * a surf zone takes no step it is not asked for, so the ride begins on the very water it would have begun on. A ride that asks for another sea makes
 * its own, as if nothing had been made.
 */
export class SeaAhead {
  private made?: { key: string; host: SurfZoneHost; dropped: Promise<void>; release(): void };
  /** While the tier or the sea's files are on their way, a later request wins. */
  private making?: () => void;

  /**
   * Makes the sea of these settings, or finds it made; resolves once it stands here, true, or once it was taken, let go or failed, false.
   * `maker` names what `make` gives a surf zone besides its config (the stance, for one).
   */
  async prepare(settings: PhysicalSettings, seed: number, maker: unknown, make: SurfZoneHostFactory, gpuTier?: () => Promise<boolean>): Promise<boolean> {
    this.making?.();
    let release!: () => void;
    const dropped = new Promise<void>((resolve) => { release = resolve; });
    this.making = release;
    const wait = <T>(work: Promise<T>) => Promise.race([work, dropped]);
    // As `PhysicalMode.start` works them out. Were they to part, the ride would make its own sea; the test holds them together.
    const stage = solverStage(settings.spot, settings.stage), compute = stage !== settings.stage ? 'auto' : settings.compute;
    const tier = stage === 2 && compute === 'auto' && gpuTier !== undefined && await wait(gpuTier()) === true;
    if (this.making !== release) return false;
    const config = surfZoneConfigFor(settings, seed, tier), key = keyOf(config, maker);
    // One whose worker has broken down since is no sea.
    if (this.made?.key !== key || this.made.host.broke) {
      this.drop();
      const barrelCases = sweptBarrelOn(config) ? await wait(barrelCaseBytes(config.spot, config.poolTubeCase)) : undefined;
      if (this.making !== release) return false;
      const waveCases = config.wave === 'library' ? await wait(waveCaseBytes()) : undefined;
      if (this.making !== release) return false;
      const extras: HostExtras = { ...(barrelCases ? { barrelCases } : {}), ...(waveCases ? { waveCases } : {}) };
      this.made = { key, host: make(config, Object.keys(extras).length ? extras : undefined), dropped, release };
    }
    this.making = undefined;
    const { host, dropped: released } = this.made!;
    try {
      // A terminated worker may never settle ready. Everyone waiting for this sea shares its release.
      await Promise.race([host.ready, released]);
    } catch {
      if (this.made?.host === host) this.drop();
      return false;
    }
    return this.made?.host === host;
  }

  /** `make`, but for the sea that stands ready, or is on its way: that one is handed over. Any other sea lets it go, unless it is to be kept (the menu's own waves). */
  handingOver(maker: unknown, make: SurfZoneHostFactory, keep = false): SurfZoneHostFactory {
    return (config, extra) => {
      const { made } = this;
      if (made && made.key === keyOf(config, maker) && !made.host.broke) {
        made.release();
        this.made = undefined;
        this.making?.();
        this.making = undefined;
        return made.host;
      }
      if (!keep) this.letGo();
      return make(config, extra);
    };
  }

  /**
   * `make`, but for the sea that stands ready: that one is lent, to set its ride's scene up behind the menus. It stays here, and whoever it was lent to can't end
   * it: the ride itself takes the same sea afterwards.
   */
  lending(maker: unknown, make: SurfZoneHostFactory): SurfZoneHostFactory {
    return (config, extra) => (this.made?.key === keyOf(config, maker) ? lent(this.made.host) : make(config, extra));
  }

  /** Nobody will take it: its worker ends. */
  letGo(): void {
    this.making?.();
    this.making = undefined;
    this.drop();
  }

  private drop(): void {
    this.made?.release();
    this.made?.host.dispose();
    this.made = undefined;
  }
}
