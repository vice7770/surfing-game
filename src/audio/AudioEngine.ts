import type { AudioSettings } from '../game/Settings';
import { SoundBank } from './SoundBank';
import { AIR_REFERENCE_M, UNMUFFLED_LOOPS, airCutoff, oneShotJitter, type LoopId, type OneShotId, type SoundTargets } from './soundMapping';
import { RECORDING_RATE, type SoundManifest } from './soundManifest';

/** The camera as the listener: where it is and which way it looks. */
export interface ListenerPose {
  x: number;
  y: number;
  z: number;
  forward: { x: number; y: number; z: number };
}

type Bus = 'sea' | 'board' | 'ui';
const LOOP_BUS: Record<LoopId, Bus> = { roar: 'sea', distant: 'sea', wind: 'sea', bubbles: 'sea', rush: 'board', rail: 'board' };
const ONE_SHOT_BUS: Record<OneShotId, Bus> = {
  lipJet: 'sea', lipRoller: 'sea', paddle: 'board', popUp: 'board', plunge: 'board', leashSnap: 'board', knock: 'board', duckDive: 'board',
};

/** Seconds for a level, rate or place to settle on a new target. */
const RAMP = 0.08;
// Foam lingers after a crest falls. Keep the distant surf steadier than the close breakers.
const ROAR_RELEASE = 0.36;
const DISTANT_RAMP = 0.5;
/** The muffle filter's cutoff, clear and fully muffled, Hz. */
const CLEAR_HZ = 18000;
const MUFFLED_HZ = 400;
/** A loop silent this long, s, is stopped until it is heard again. */
const SILENT_STOP = 2;
const AUDIBLE = 0.001;
// Below this gain at the listener, the wash peaks around −60 LUFS and blends into the surf bed.
const MIN_SPILL_GAIN = 0.01;

interface Loop {
  buffer: AudioBuffer;
  source: AudioBufferSourceNode;
  gain: GainNode;
  /** Positional loops only: the air's low-pass, whose cutoff falls with distance. */
  air?: BiquadFilterNode;
  panner?: PannerNode;
  silentFor: number;
}

/**
 * Plays the sound targets through Web Audio (S1). Each source → the air's
 * low-pass and its panner (positional sounds) → its bus (Sea, Board and rider,
 * Interface); the world's buses pass a muffle low-pass, except what is made under
 * water (the bubbles), which meets Master by a path at the Sea level that skips the
 * water's muffle but not the pause menu's; all meet at Master, then a mute gain.
 * Loops keep their source nodes and glide to each frame's targets; one-shots start
 * new sources, taking the next recording of their pool, a little detuned. Browser
 * only: its decisions live in `soundTargets`, `oneShotJitter`, `airCutoff` and
 * `audioState`.
 */
export class AudioEngine {
  private readonly master: GainNode;
  private readonly mute: GainNode;
  private readonly muffle: BiquadFilterNode;
  private readonly buses: Record<Bus, GainNode>;
  /** The Sea level again, on a path that skips the water's muffle (see `UNMUFFLED_LOOPS`). */
  private readonly seaDry: GainNode;
  /** That path's low-pass: the pause menu's share of the muffle only. */
  private readonly dryMuffle: BiquadFilterNode;
  private readonly loops = new Map<string, Loop>();
  private bank: SoundBank;

  static create(): AudioEngine | undefined {
    const Context = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return undefined;
    // Safari 16.4+: an ambient session, so the iPhone's silent switch mutes the game.
    const session = (globalThis.navigator as unknown as { audioSession?: { type: string } } | undefined)?.audioSession;
    if (session) session.type = 'ambient';
    return new AudioEngine(openContext(Context));
  }

  private constructor(readonly context: AudioContext) {
    const c = context;
    // Control the combined level of overlapping breakers.
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    // A sudden pile-up of lips can beat the compressor's attack. Pass normal
    // samples through unchanged, rounding only the last 20% towards ±0.9.
    const peaks = c.createWaveShaper();
    const curve = new Float32Array(1001);
    for (let i = 0; i < curve.length; i++) {
      const x = 2 * i / (curve.length - 1) - 1;
      const excess = Math.max(0, Math.abs(x) - 0.8);
      curve[i] = x - Math.sign(x) * 2.5 * excess * excess;
    }
    peaks.curve = curve;
    limiter.connect(peaks).connect(c.destination);
    this.mute = c.createGain();
    this.mute.connect(limiter);
    this.master = c.createGain();
    this.master.connect(this.mute);
    this.muffle = c.createBiquadFilter();
    this.muffle.type = 'lowpass';
    this.muffle.frequency.value = CLEAR_HZ;
    this.muffle.connect(this.master);
    this.buses = { sea: c.createGain(), board: c.createGain(), ui: c.createGain() };
    this.buses.sea.connect(this.muffle);
    this.buses.board.connect(this.muffle);
    this.buses.ui.connect(this.master);
    this.dryMuffle = c.createBiquadFilter();
    this.dryMuffle.type = 'lowpass';
    this.dryMuffle.frequency.value = CLEAR_HZ;
    this.dryMuffle.connect(this.master);
    this.seaDry = c.createGain();
    this.seaDry.connect(this.dryMuffle);
    this.bank = new SoundBank(c, { sounds: {} });
  }

  /** Load the recordings a manifest names; until each arrives, its synthesised sound plays. */
  useManifest(manifest: SoundManifest): Promise<void> {
    this.bank = new SoundBank(this.context, manifest);
    return this.bank.ready;
  }

  get soundBank(): SoundBank {
    return this.bank;
  }

  resume(): void {
    if (this.context.state !== 'running') void this.context.resume();
  }

  suspend(): void {
    if (this.context.state === 'running') void this.context.suspend();
  }

  setMuted(muted: boolean): void {
    this.mute.gain.setTargetAtTime(muted ? 0 : 1, this.context.currentTime, RAMP);
  }

  setVolumes(audio: AudioSettings): void {
    const now = this.context.currentTime;
    this.master.gain.setTargetAtTime(audio.master, now, RAMP);
    this.buses.sea.gain.setTargetAtTime(audio.sea, now, RAMP);
    this.seaDry.gain.setTargetAtTime(audio.sea, now, RAMP);
    this.buses.board.gain.setTargetAtTime(audio.board, now, RAMP);
    this.buses.ui.gain.setTargetAtTime(audio.ui, now, RAMP);
  }

  /** Mono: the output is folded down to one channel, so positional sound reaches a single ear whole. */
  setMono(mono: boolean): void {
    const destination = this.context.destination;
    destination.channelCountMode = 'explicit';
    destination.channelInterpretation = 'speakers';
    destination.channelCount = mono ? 1 : Math.min(2, destination.maxChannelCount || 2);
  }

  /** The current level of a bus, for checks in the page. */
  busLevel(bus: Bus | 'master'): number {
    return bus === 'master' ? this.master.gain.value : this.buses[bus].gain.value;
  }

  /** The sound check (dev tools): play a buffer once, unplaced, at a gain. */
  audition(buffer: AudioBuffer, gain: number): void {
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const level = this.context.createGain();
    level.gain.value = gain;
    source.connect(level).connect(this.buses.ui);
    source.onended = () => level.disconnect();
    source.start();
    // A loop is auditioned for four seconds.
    if (buffer.duration > 4) source.stop(this.context.currentTime + 4);
  }

  /** The sound check: set one bus's level directly, without touching the saved settings. */
  setBusLevel(bus: Bus | 'master', level: number): void {
    const node = bus === 'master' ? this.master : this.buses[bus];
    node.gain.setTargetAtTime(level, this.context.currentTime, RAMP);
    if (bus === 'sea') this.seaDry.gain.setTargetAtTime(level, this.context.currentTime, RAMP);
  }

  playUi(id: 'click' | 'chime'): void {
    const source = this.context.createBufferSource();
    source.buffer = this.bank.buffer(id);
    const gain = this.context.createGain();
    gain.gain.value = this.bank.gain(id) * (id === 'click' ? 0.35 : 0.6);
    source.connect(gain).connect(this.buses.ui);
    source.onended = () => gain.disconnect();
    source.start();
  }

  update(targets: SoundTargets, listener: ListenerPose, dt: number): void {
    const c = this.context;
    if (c.state !== 'running') return;
    const now = c.currentTime;
    this.placeListener(listener, now);
    this.muffle.frequency.setTargetAtTime(muffleCutoff(targets.muffle), now, RAMP * 2);
    this.dryMuffle.frequency.setTargetAtTime(muffleCutoff(targets.pauseMuffle), now, RAMP * 2);
    for (const target of targets.loops) {
      let loop = this.loops.get(target.key);
      const buffer = this.bank.buffer(target.id);
      let starting = false;
      if (!loop || loop.buffer !== buffer) {
        if (target.gain < AUDIBLE) continue;
        if (loop) this.stopLoop(target.key, loop);
        loop = this.startLoop(target.id, buffer, target.position ? airCutoff(distance(listener, target.position)) : undefined);
        this.loops.set(target.key, loop);
        starting = true;
      }
      const level = target.gain * this.bank.gain(target.id);
      let ramp = RAMP;
      if (!targets.pauseMuffle) {
        if (target.id === 'roar' && level < loop.gain.gain.value) ramp = ROAR_RELEASE;
        if (target.id === 'distant' && level > 0) ramp = DISTANT_RAMP;
      }
      loop.gain.gain.setTargetAtTime(level, now, ramp);
      loop.source.playbackRate.setTargetAtTime(target.rate * targets.playbackRate, now, RAMP);
      if (loop.panner && target.position) this.place(loop.panner, target.position, now, starting);
      if (loop.air && target.position) loop.air.frequency.setTargetAtTime(airCutoff(distance(listener, target.position)), now, RAMP);
      loop.silentFor = level < AUDIBLE ? loop.silentFor + dt : 0;
      if (loop.silentFor > SILENT_STOP) this.stopLoop(target.key, loop);
    }
    for (const shot of targets.oneShots) {
      const metres = distance(listener, shot.position);
      const level = shot.gain * this.bank.gain(shot.id);
      // Skip the spatial audio graph for faint, far-away spills. Use the panner's inverse falloff.
      if (shot.id === 'lipRoller') {
        const attenuation = AIR_REFERENCE_M / Math.max(AIR_REFERENCE_M, metres);
        if (level * attenuation < MIN_SPILL_GAIN) continue;
      }
      const source = c.createBufferSource();
      // The next recording of the sound's pool (never the one just played), a little off in pitch each time; its level is the shot's own.
      source.buffer = this.bank.variant(shot.id);
      source.playbackRate.value = shot.rate * oneShotJitter(shot.id, Math.random()) * targets.playbackRate;
      const gain = c.createGain();
      gain.gain.value = level;
      const air = this.air(airCutoff(metres));
      const panner = this.panner();
      this.place(panner, shot.position, now, true);
      // A nearby lip lands with a low thump. Let the foam tail return to its original colour.
      source.connect(gain);
      let impact: BiquadFilterNode | undefined;
      if (shot.impactBassDb) {
        impact = c.createBiquadFilter();
        impact.type = 'lowshelf';
        impact.frequency.value = 340;
        impact.gain.value = shot.impactBassDb;
        impact.gain.setTargetAtTime(0, now, 0.32);
        gain.connect(impact).connect(air);
      } else gain.connect(air);
      air.connect(panner).connect(this.buses[ONE_SHOT_BUS[shot.id]]);
      source.onended = () => {
        gain.disconnect();
        impact?.disconnect();
        air.disconnect();
        panner.disconnect();
      };
      source.start();
    }
  }

  /** A loop with an air cutoff is positional (it has a panner); one without plays unplaced. */
  private startLoop(id: LoopId, buffer: AudioBuffer, airHz?: number): Loop {
    const c = this.context;
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = c.createGain();
    gain.gain.value = 0;
    const air = airHz === undefined ? undefined : this.air(airHz);
    const panner = airHz === undefined ? undefined : this.panner();
    const output = UNMUFFLED_LOOPS.includes(id) ? this.seaDry : this.buses[LOOP_BUS[id]];
    source.connect(gain);
    if (air && panner) gain.connect(air).connect(panner).connect(output);
    else gain.connect(output);
    // Loops of one sound start at different points, so the roar's sectors never sound in phase.
    source.start(0, Math.random() * buffer.duration);
    return { buffer, source, gain, air, panner, silentFor: 0 };
  }

  private stopLoop(key: string, loop: Loop): void {
    loop.source.stop();
    loop.source.disconnect();
    loop.gain.disconnect();
    loop.air?.disconnect();
    loop.panner?.disconnect();
    this.loops.delete(key);
  }

  /** The air's low-pass: a 12 dB/octave Butterworth at the cutoff for the source's distance. */
  private air(hz: number): BiquadFilterNode {
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = -3.01;
    filter.frequency.value = hz;
    return filter;
  }

  private panner(): PannerNode {
    const panner = this.context.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = AIR_REFERENCE_M;
    panner.rolloffFactor = 1;
    panner.maxDistance = 2000;
    return panner;
  }

  private place(panner: PannerNode, at: { x: number; y: number; z: number }, now: number, jump = false): void {
    if (panner.positionX) {
      if (jump) {
        panner.positionX.value = at.x;
        panner.positionY.value = at.y;
        panner.positionZ.value = at.z;
      } else {
        panner.positionX.setTargetAtTime(at.x, now, RAMP);
        panner.positionY.setTargetAtTime(at.y, now, RAMP);
        panner.positionZ.setTargetAtTime(at.z, now, RAMP);
      }
    } else {
      panner.setPosition(at.x, at.y, at.z);
    }
  }

  private placeListener(pose: ListenerPose, now: number): void {
    const listener = this.context.listener;
    if (listener.positionX) {
      listener.positionX.setTargetAtTime(pose.x, now, RAMP / 2);
      listener.positionY.setTargetAtTime(pose.y, now, RAMP / 2);
      listener.positionZ.setTargetAtTime(pose.z, now, RAMP / 2);
      listener.forwardX.setTargetAtTime(pose.forward.x, now, RAMP / 2);
      listener.forwardY.setTargetAtTime(pose.forward.y, now, RAMP / 2);
      listener.forwardZ.setTargetAtTime(pose.forward.z, now, RAMP / 2);
      listener.upX.value = 0;
      listener.upY.value = 1;
      listener.upZ.value = 0;
    } else {
      listener.setPosition(pose.x, pose.y, pose.z);
      listener.setOrientation(pose.forward.x, pose.forward.y, pose.forward.z, 0, 1, 0);
    }
  }
}

/**
 * A context at the recordings' rate, or at the device's own where a browser refuses that rate. decodeAudioData
 * resamples a file to its context's rate as a clip with two ends, so at another rate (48 kHz is common) every loop's
 * wrap would carry the resampler's edge, a treble burst the file does not have. At the recordings' rate a loop plays
 * its decoded samples as they are, and the browser resamples the context's output as one stream, which has no edges.
 */
function openContext(Context: typeof AudioContext): AudioContext {
  try {
    return new Context({ sampleRate: RECORDING_RATE });
  } catch {
    return new Context();
  }
}

/** A muffle's cutoff, Hz: clear at 0, fully muffled at 1, log-spaced between. */
function muffleCutoff(amount: number): number {
  return CLEAR_HZ * (MUFFLED_HZ / CLEAR_HZ) ** amount;
}

/** Metres between the camera and a source. */
function distance(listener: ListenerPose, at: { x: number; y: number; z: number }): number {
  return Math.hypot(at.x - listener.x, at.y - listener.y, at.z - listener.z);
}
