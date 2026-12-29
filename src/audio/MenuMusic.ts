import type { TimeOfDay } from '../game/SurfConditions';

interface Song {
  file: string;
  title: string;
  maker: string;
  when: 'day' | 'evening' | 'both';
  licence: string;
  page?: string;
  level?: number;
}

export function parseSongs(raw: unknown): Song[] {
  const songs = (raw as { songs?: unknown } | null)?.songs;
  if (!Array.isArray(songs)) return [];
  return songs.filter(song => {
    const valid = song && ['file', 'title', 'maker', 'licence'].every(key => typeof song[key] === 'string' && song[key].trim())
      && ['day', 'evening', 'both'].includes(song.when);
    if (!valid) console.warn('Skipping incomplete song', song);
    return valid;
  });
}

interface Output {
  audio: Pick<HTMLAudioElement, 'src' | 'currentTime' | 'play' | 'pause' | 'paused' | 'ended' | 'error' | 'addEventListener'>;
  fade(level: number, seconds: number): void;
}

type Cancel = () => void;

const RIDE_DB = -4;

export class MenuMusic {
  private place: 'menu' | 'ride' | 'off' = 'off';
  private stoppedByPlayer = false;
  private history: Song[] = [];
  private index = 0;
  private enabled = false;
  private hour: 'day' | 'evening' = 'day';
  private songs?: Song[];
  private readonly rounds = { day: new Set<Song>(), evening: new Set<Song>() };
  private last?: Song;
  private current?: Song;
  private output?: Output;
  private stopFade?: Cancel;
  private gap?: Cancel;
  private blocked = false;
  private attempt?: Promise<void>;
  private readonly listeners = new Set<() => void>();
  private heard?: Pick<Song, 'title' | 'maker' | 'licence'>;

  constructor(
    private readonly read: () => unknown,
    private readonly connect: () => Output,
    private readonly later: (ms: number, task: () => void) => Cancel,
    private readonly random: () => number,
  ) {}

  get stopped() { return this.stoppedByPlayer; }
  get nowPlaying() { return this.heard; }

  subscribe(listener: () => void): Cancel {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private tell(song?: Song): void {
    if (!song && !this.heard) return;
    this.heard = song && { title: song.title, maker: song.maker, licence: song.licence };
    for (const listener of this.listeners) listener();
  }

  menu(shown: boolean, time: TimeOfDay, whileSurfing = false): void {
    const place = shown ? 'menu' : whileSurfing ? 'ride' : 'off';
    const hour = time === 'sunset' ? 'evening' : 'day';
    const changed = hour !== this.hour;
    this.hour = hour;
    if (place === this.place) {
      if (changed && !this.current) this.start();
      return;
    }
    this.place = place;
    if (place !== 'off') {
      if (this.attempt && !this.stopFade) {
        if (this.heard) this.fadeIn(1);
      } else this.start();
    } else if (this.heard && this.attempt) {
      this.output!.fade(0, 1.2);
      this.stopFade = this.later(1200, () => this.pause());
    } else this.pause();
  }

  enable(on: boolean): void {
    if (on === this.enabled) return;
    this.enabled = on;
    if (on) this.start();
    else this.pause();
  }

  retry(): void {
    if (!this.blocked || this.place === 'off' || !this.enabled) return;
    this.blocked = false;
    this.start();
  }

  stop(): void {
    if (!this.current || !this.enabled || this.place === 'off') return;
    this.stoppedByPlayer = true;
    this.pause(true);
    this.tell(this.current);
  }

  play(): void {
    if (!this.enabled || this.place === 'off' || this.attempt) return;
    this.stoppedByPlayer = false;
    this.blocked = false;
    this.gap?.();
    this.gap = undefined;
    this.start(0.2);
  }

  next(): void {
    if (!this.enabled || this.place === 'off') return;
    if (!this.current) this.play();
    else this.change(Math.min(this.index + 1, this.history.length));
  }

  previous(): void {
    if (!this.enabled || this.place === 'off') return;
    if (this.index && (!this.current || this.output!.audio.currentTime < 3)) {
      this.change(this.index - 1);
    } else if (this.current) {
      this.output!.audio.currentTime = 0;
      this.play();
    }
  }

  private change(index: number): void {
    // Keep the buttons in place while the new file opens.
    this.pause(true);
    this.index = index;
    this.current = undefined;
    this.play();
  }

  private ended(): void {
    if (!this.attempt) return;
    this.pause();
    this.current = undefined;
    this.index++;
    this.gap = this.later(1500, () => {
      this.gap = undefined;
      this.start();
    });
  }

  private pick(): Song | undefined {
    this.songs ??= parseSongs(this.read());
    const pool = this.songs.filter(s => s.when === 'both' || s.when === this.hour);
    if (!pool.length) return;
    const round = this.rounds[this.hour];
    const choices = pool.length === 1 ? pool : pool.filter(s => s !== this.last);
    let left = choices.filter(s => !round.has(s));
    if (!left.length) {
      round.clear();
      left = choices;
    }
    const song = left[Math.floor(this.random() * left.length)];
    round.add(song);
    return song;
  }

  private start(seconds = 1.5): void {
    if (this.place === 'off' || !this.enabled || this.blocked || this.gap) return;
    if (this.stopped) {
      this.tell(this.current);
      return;
    }
    if (this.stopFade) {
      this.stopFade();
      this.stopFade = undefined;
      this.fadeIn(seconds);
      return;
    }
    if (!this.current) {
      this.current = this.history[this.index] ?? this.pick();
      if (!this.current) return this.tell();
      this.output ??= this.open();
      this.output.audio.src = 'music/' + this.current.file;
    }
    const { audio } = this.output!;
    // A previous play can settle after a pause or even after the next song starts.
    const attempt = this.attempt = audio.play();
    attempt.then(() => {
      if (attempt !== this.attempt || audio.paused) return;
      this.last = this.current!;
      this.history[this.index] = this.last;
      this.fadeIn(seconds);
      this.tell(this.current);
    }, error => {
      if (attempt !== this.attempt) return;
      this.attempt = undefined;
      if (error.name === 'NotAllowedError') {
        this.blocked = true;
        this.tell();
      } else if (error.name !== 'AbortError') this.fail();
    });
  }

  private fadeIn(seconds: number): void {
    const level = this.current?.level;
    const db = (typeof level === 'number' && Number.isFinite(level) ? level : 0) + (this.place === 'ride' ? RIDE_DB : 0);
    this.output!.fade(10 ** (db / 20), seconds);
  }

  private open(): Output {
    const output = this.connect(), { audio } = output;
    audio.addEventListener('play', () => { if (!this.attempt) audio.pause(); });
    audio.addEventListener('ended', () => { if (audio.ended) this.ended(); });
    audio.addEventListener('error', () => { if (audio.error) this.fail(); });
    audio.addEventListener('pause', () => {
      // A pause from the system stands until the next menu entry or unmute.
      if (audio.paused && !audio.ended && !audio.error && this.attempt) this.pause();
    });
    return output;
  }

  private pause(keepName = false): void {
    this.stopFade?.();
    this.stopFade = undefined;
    this.attempt = undefined;
    if (!keepName) this.tell();
    this.output?.fade(0, 0);
    this.output?.audio.pause();
  }

  private fail(): void {
    if (!this.current) return;
    this.blocked = false;
    this.songs = this.songs!.filter(s => s !== this.current);
    this.index = this.history.slice(0, this.index).filter(s => s !== this.current).length;
    this.history = this.history.filter(s => s !== this.current);
    this.pause();
    this.current = undefined;
    this.start();
  }
}

/** One session for the page. A browser can know some of the actions and refuse others. */
export function mediaKeys(music: MenuMusic): void {
  const session = globalThis.navigator?.mediaSession;
  if (!session) return;
  const actions = {
    play: () => music.play(), pause: () => music.stop(), stop: () => music.stop(),
    previoustrack: () => music.previous(), nexttrack: () => music.next(),
  };
  for (const action of Object.keys(actions) as (keyof typeof actions)[]) {
    try { session.setActionHandler(action, actions[action]); } catch { /* unsupported */ }
  }
  const update = () => {
    const song = music.nowPlaying;
    session.playbackState = !song ? 'none' : music.stopped ? 'paused' : 'playing';
    if (typeof MediaMetadata !== 'undefined') session.metadata = song ? new MediaMetadata({ title: song.title, artist: song.maker }) : null;
  };
  music.subscribe(update);
  update();
}
