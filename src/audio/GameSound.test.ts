import { afterEach, describe, expect, it, vi } from 'vitest';
import { SettingsStore, defaultSettings } from '../game/Settings';
import { AudioEngine } from './AudioEngine';
import { GameSound } from './GameSound';

describe("the sound's recordings", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("are fetched once, after the first click and once the first ride's files are there, whichever comes last", () => {
    for (const clickFirst of [true, false]) {
      const heard = new Map<string, () => void>(), fetched: string[] = [];
      const target = { addEventListener: (name: string, listener: () => void) => { heard.set(name, listener); }, removeEventListener() {} };
      vi.stubGlobal('window', target);
      vi.stubGlobal('document', { ...target, hidden: false });
      vi.stubGlobal('fetch', (url: string) => { fetched.push(url); return new Promise(() => {}); });
      vi.spyOn(AudioEngine, 'create').mockReturnValue({ setVolumes() {}, setMono() {}, setMuted() {}, resume() {}, suspend() {} } as unknown as AudioEngine);
      const sound = new GameSound(new SettingsStore(undefined, defaultSettings()));
      const steps = [() => heard.get('pointerdown')!(), () => sound.fetchRecordings()];
      if (!clickFirst) steps.reverse();
      steps[0]();
      expect(fetched).toEqual([]);
      steps[1]();
      sound.fetchRecordings();
      expect(fetched).toEqual(['assets/audio/sounds.json']);
    }
  });
});
