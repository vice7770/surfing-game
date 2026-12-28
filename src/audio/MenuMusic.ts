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
  audio: Pick<HTMLAudioElement, 'src' | 'play' | 'pause' | 'paused' | 'ended' | 'error' | 'addEventListener'>;
  fade(level: number, seconds: number): void;
}

type Cancel = () => void;

export class MenuMusic {
  private shown = false;
  private enabled = false;
  private hour: 'day' | 'evening' = 'day';
  private songs?: Song[];
  private readonly rounds = { day: new Set<Song>(), evening: new Set<Song>() };
  private last?: Song;
  private current?: Song;
  private output?: Output;
  private stopFade?: Cancel;
  private gap = false;
  private blocked = false;
  private attempt?: Promise<void>;
  private readonly listeners = new Set<() => void>();
  private heard?: Pick<Song, 'title' | 'maker'>;

  constructor(
    private readonly read: () => unknown,
    private readonly connect: () => Output,
    private readonly later: (ms: number, task: () => void) => Cancel,
    private readonly random: () => number,
  ) {}

  get nowPlaying() { return this.heard; }

  subscribe(listener: () => void): Cancel {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private tell(song?: Song): void {
    if (!song && !this.heard) return;
    this.heard = song && { title: song.title, maker: song.maker };
    for (const listener of this.listeners) listener();
  }

  menu(shown: boolean, time: TimeOfDay): void {
    const hour = time === 'sunset' ? 'evening' : 'day';
    const changed = hour !== this.hour;
    this.hour = hour;
    if (shown === this.shown) {
      if (changed && !this.current) this.start();
      return;
    }
    this.shown = shown;
    if (shown) this.start();
    else if (this.heard) {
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
    if (!this.blocked || !this.shown || !this.enabled) return;
    this.blocked = false;
    this.start();
  }

  next(): void {
    if (!this.current) return;
    this.pause();
    this.current = undefined;
    this.gap = true;
    this.later(1500, () => {
      this.gap = false;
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

  private start(): void {
    if (!this.shown || !this.enabled || this.blocked || this.gap) return;
    if (this.stopFade) {
      this.stopFade();
      this.stopFade = undefined;
      this.fadeIn();
      return;
    }
    if (!this.current) {
      this.current = this.pick();
      if (!this.current) return;
      this.output ??= this.open();
      this.output.audio.src = 'music/' + this.current.file;
    }
    const { audio } = this.output!;
    // A previous play can settle after a pause or even after the next song starts.
    const attempt = this.attempt = audio.play();
    attempt.then(() => {
      if (attempt !== this.attempt || audio.paused) return;
      this.last = this.current;
      this.fadeIn();
      this.tell(this.current);
    }, error => {
      if (attempt !== this.attempt) return;
      this.attempt = undefined;
      if (error.name === 'NotAllowedError') this.blocked = true;
      else if (error.name !== 'AbortError') this.fail();
    });
  }

  private fadeIn(): void {
    const level = this.current?.level;
    this.output!.fade(typeof level === 'number' && Number.isFinite(level) ? 10 ** (level / 20) : 1, 1.5);
  }

  private open(): Output {
    const output = this.connect(), { audio } = output;
    audio.addEventListener('play', () => { if (!this.attempt) audio.pause(); });
    audio.addEventListener('ended', () => this.next());
    audio.addEventListener('error', () => { if (audio.error) this.fail(); });
    audio.addEventListener('pause', () => {
      // A pause from the system stands until the next menu entry or unmute.
      if (audio.paused && !audio.ended && !audio.error && this.heard) this.pause();
    });
    return output;
  }

  private pause(): void {
    this.stopFade?.();
    this.stopFade = undefined;
    this.attempt = undefined;
    this.tell();
    this.output?.fade(0, 0);
    this.output?.audio.pause();
  }

  private fail(): void {
    if (!this.current) return;
    this.blocked = false;
    this.songs = this.songs!.filter(s => s !== this.current);
    this.pause();
    this.current = undefined;
    this.start();
  }
}
