import type { Credit, Film } from './rideFilm';

/** A film ends by itself after this long, s: the browser keeps all of it until then. */
export const LONGEST = 600;
/** Pictures a second in the film, as most clips have: a game that draws 60 is read half as often and keeps its pace. */
const PICTURES = 30;
/** Each song's name stands in the film this long, s. */
const NAMED = 5;

/** What became of a film: it is in the downloads because the player ended it, or because it had grown too long; or there is none. */
export type Ending = 'saved' | 'full' | 'failed';

export interface RideVideoParts {
  begin(broke: () => void): Film;
  /** The song that plays, if one does. */
  song(): Credit | undefined;
  /** What the ride is called in the file's name: "Canyon". */
  place(): string;
  save(file: Blob, name: string): void;
  /** The button's words may have changed: it began, a second went by, it is over. */
  changed(): void;
  tell(ending: Ending): void;
  /** Milliseconds, running on. */
  now(): number;
}

/** "Breakline Canyon 2026-12-29 15.48.mp4": the day and the time the film began, as the player's clock has them. */
export function filmName(place: string, began: Date, type: string): string {
  const two = (n: number) => String(n).padStart(2, '0');
  const day = [began.getFullYear(), two(began.getMonth() + 1), two(began.getDate())].join('-');
  return `Breakline ${place} ${day} ${two(began.getHours())}.${two(began.getMinutes())}.${type.includes('mp4') ? 'mp4' : 'webm'}`;
}

/** "0:12" */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Asks before the page is closed: the film would be lost. */
const hold = (event: Event) => event.preventDefault();

/** The recording of a ride, from the press that starts it to the file: its time, the pauses, the songs' names, and its end. */
export class RideVideo {
  longest = LONGEST;
  private film?: Film;
  private began = new Date();
  private place = '';
  /** Film seconds before the last wait, and since when it has run on, ms; undefined while it waits. */
  private before = 0;
  private since?: number;
  private waiting = false;
  private said = 0;
  /** The next picture is due at this second of the film. */
  private due = 0;
  private song?: Credit;
  private namedUntil = 0;

  constructor(private readonly parts: RideVideoParts) {}

  get running(): boolean { return this.film !== undefined; }

  /** How long the film is, s: the time ridden, without what it waited. */
  get seconds(): number {
    return this.before + (this.since === undefined ? 0 : (this.parts.now() - this.since) / 1000);
  }

  toggle(): void {
    if (this.film) this.stop();
    else this.start();
  }

  private start(): void {
    try {
      this.film = this.parts.begin(() => this.stop('failed'));
    } catch (error) {
      console.warn('No video of the ride', error);
      this.parts.tell('failed');
      return;
    }
    this.began = new Date();
    this.place = this.parts.place();
    this.since = this.parts.now();
    this.before = this.said = this.due = this.namedUntil = 0;
    this.song = undefined;
    if (this.waiting) this.rest();
    window.addEventListener('beforeunload', hold);
    this.parts.changed();
  }

  /** The ride stands still, or can't be seen. The film goes on with it. */
  wait(on: boolean): void {
    this.waiting = on;
    if (!this.film || on === (this.since === undefined)) return;
    if (on) this.rest();
    else {
      this.since = this.parts.now();
      this.film.wait(false);
    }
  }

  private rest(): void {
    this.before = this.seconds;
    this.since = undefined;
    this.film?.wait(true);
  }

  /** The game has just drawn a picture. */
  picture(): void {
    if (!this.film || this.since === undefined) return;
    const { seconds } = this, song = this.parts.song();
    if (song?.title !== this.song?.title || song?.maker !== this.song?.maker) {
      this.song = song;
      this.namedUntil = seconds + NAMED;
    }
    // A little early is on time: the game's own pictures never come quite evenly.
    if (seconds >= this.due - .004) {
      this.due = Math.max(this.due + 1 / PICTURES, seconds);
      this.film.picture(seconds < this.namedUntil ? this.song : undefined);
    }
    if (seconds >= this.longest) this.stop('full');
    else if (Math.floor(seconds) !== this.said) {
      this.said = Math.floor(seconds);
      this.parts.changed();
    }
  }

  /** Ends the film and saves it: at the player's press, at the end of the ride, when it is full, or with what there is when the browser gave up. */
  stop(ending: Ending = 'saved'): void {
    const { film, began, place } = this;
    if (!film) return;
    this.film = undefined;
    this.since = undefined;
    this.parts.changed();
    void film.end().then((file) => {
      if (!this.film) window.removeEventListener('beforeunload', hold);
      if (file.size) this.parts.save(file, filmName(place, began, file.type));
      this.parts.tell(file.size ? ending === 'full' ? 'full' : 'saved' : 'failed');
    });
  }
}
