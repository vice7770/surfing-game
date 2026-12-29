import type { Credit, Film } from './rideFilm';

/** A film ends by itself after this long, s: the browser keeps all of it until then. */
export const LONGEST = 600;
/** Pictures a second in the film, as most clips have: a game that draws 60 is read half as often and keeps its pace. */
const PICTURES = 30;
/** Each song's name stands in the film this long, s. */
const NAMED = 5;

/** What became of a film: it is in the downloads because the player ended it, because it had grown too long, or as far as it came before something failed; or there is none. */
export type Ending = 'saved' | 'full' | 'short' | 'failed';
/** The film that is being made. `short`: something in it has failed. */
interface Take { film: Film; began: Date; place: string; short: boolean }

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

/** "Breakline Canyon 2026-12-29 15.48.03.mp4": the day and the time the film began, as the player's clock has them. */
export function filmName(place: string, began: Date, type: string): string {
  const two = (n: number) => String(n).padStart(2, '0');
  const day = [began.getFullYear(), two(began.getMonth() + 1), two(began.getDate())].join('-'), time = [began.getHours(), began.getMinutes(), began.getSeconds()].map(two).join('.');
  return `Breakline ${place} ${day} ${time}.${type.includes('mp4') ? 'mp4' : 'webm'}`;
}

/** "0:12" */
export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Asks before the page is closed: the film would be lost. */
const hold = (event: Event) => event.preventDefault();

/** The recording of a ride, from the press that starts it to the file: its time, the pauses, the songs' names, and its end. */
export class RideVideo {
  longest = LONGEST;
  private take?: Take;
  /** Films that have ended and are not in the downloads yet. */
  private saving = 0;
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

  get running(): boolean { return this.take !== undefined; }

  /** How long the film is, s: the time ridden, without what it waited. */
  get seconds(): number {
    return this.before + (this.since === undefined ? 0 : (this.parts.now() - this.since) / 1000);
  }

  toggle(): void {
    if (this.take) this.stop();
    else this.start();
  }

  private start(): void {
    const take: Partial<Take> & Omit<Take, 'film'> = { began: new Date(), place: this.parts.place(), short: false };
    try {
      take.film = this.parts.begin(() => this.breaks(take));
      this.take = take as Take;
    } catch (error) {
      console.warn('No video of the ride', error);
      this.parts.tell('failed');
      return;
    }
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
    if (!this.take || on === (this.since === undefined)) return;
    if (on) this.rest();
    else {
      this.since = this.parts.now();
      this.take.film.wait(false);
    }
  }

  private rest(): void {
    this.before = this.seconds;
    this.since = undefined;
    this.take?.film.wait(true);
  }

  /** The game has just drawn a picture, and waits for this to be over before it asks for its next one. So nothing that fails here may reach it: the film ends, the ride goes on. */
  picture(): void {
    const { take } = this;
    if (!take || this.since === undefined) return;
    try {
      this.shoot(take.film);
    } catch (error) {
      console.warn('The video of the ride ends early', error);
      this.breaks(take);
    }
  }

  private shoot(film: Film): void {
    const { seconds } = this, song = this.parts.song();
    if (song?.title !== this.song?.title || song?.maker !== this.song?.maker) {
      this.song = song;
      this.namedUntil = seconds + NAMED;
    }
    // A little early is on time: the game's own pictures never come quite evenly.
    if (seconds >= this.due - .004) {
      this.due = Math.max(this.due + 1 / PICTURES, seconds);
      film.picture(seconds < this.namedUntil ? this.song : undefined);
    }
    if (seconds >= this.longest) this.stop('full');
    else if (Math.floor(seconds) !== this.said) {
      this.said = Math.floor(seconds);
      this.parts.changed();
    }
  }

  /** Something in this film has failed. What there is of it is saved. */
  private breaks(take: Partial<Take>): void {
    take.short = true;
    if (this.take === take) this.stop();
  }

  /** Ends the film and saves it: at the player's press, at the end of the ride, when it is full, or as far as it came. */
  stop(ending: Ending = 'saved'): void {
    const { take } = this;
    if (!take) return;
    this.take = this.since = undefined;
    this.saving += 1;
    void this.save(take, ending);
    this.parts.changed();
  }

  private async save(take: Take, ending: Ending): Promise<void> {
    let told: Ending = 'failed';
    try {
      const file = await take.film.end();
      if (file.size) {
        this.parts.save(file, filmName(take.place, take.began, file.type));
        told = take.short ? 'short' : ending;
      }
    } catch (error) {
      console.warn('The video could not be saved', error);
    }
    this.saving -= 1;
    // Closing the page is asked about until the last of them is there.
    if (!this.take && !this.saving) window.removeEventListener('beforeunload', hold);
    this.parts.tell(told);
  }
}
