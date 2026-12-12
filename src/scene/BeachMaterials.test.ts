import { Group, Texture, TextureLoader } from 'three';
import { expect, it, vi } from 'vitest';
import { beachMaterials } from './BeachMaterials';

it('loads only the requested maps, lights the counter at dusk and ignores late loads', () => {
  const requests: string[] = [];
  const pending: (() => void)[] = [];
  const loader = vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((url, done) => {
    requests.push(url);
    const texture = new Texture<HTMLImageElement>();
    pending.push(() => done?.(texture));
    return texture;
  });
  try {
    const root = new Group();
    const grain = new Texture();
    const bar = beachMaterials(root, grain, 0.1);
    bar.setDetail('low');
    expect(requests).toHaveLength(0);
    bar.setDetail('medium');
    expect(requests).toEqual(['/assets/medao/wood-1k.jpg', '/assets/medao/sand-1k.jpg']);
    expect(root.children).toHaveLength(0);
    bar.setDetail('high');
    expect(root.children).toHaveLength(1);
    bar.setDetail('ultra');
    bar.setDetail('ultra');
    expect(root.children).toHaveLength(3);
    expect(requests).toHaveLength(10);
    expect(requests.slice(-4).every(url => url.includes('2k'))).toBe(true);
    pending.slice(-4).forEach(load => load());
    expect(bar.wood.normalMap).toBeInstanceOf(Texture);
    expect(bar.sand.map?.anisotropy).toBe(8);
    bar.setDetail('low');
    pending.slice(0, 6).forEach(load => load());
    expect(bar.wood.map).toBe(grain);
    expect(bar.sand.normalMap).toBeNull();
    expect(root.children).toHaveLength(0);
    bar.dispose();
    const day = beachMaterials(root, grain, 0.8);
    day.setDetail('ultra');
    expect(root.children).toHaveLength(0);
    day.dispose();
  } finally {
    loader.mockRestore();
  }
});

it('keeps the beach colour at every tier and reserves clearcoat for high detail', () => {
  const loader = vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((_, ready) => {
    const map = new Texture<HTMLImageElement>();
    ready?.(map);
    return map;
  });
  const bar = beachMaterials(new Group(), new Texture(), 0.8);
  try {
    for (const tier of ['medium', 'high', 'ultra', 'low'] as const) {
      bar.setDetail(tier);
      expect(bar.sand.color.getHexString()).toBe('d6c69c');
      expect(bar.glass.roughness).toBeLessThan(bar.wood.roughness);
      expect(bar.metal.metalness).toBeGreaterThan(0.8);
      expect(bar.resin.clearcoat > 0).toBe(tier === 'high' || tier === 'ultra');
    }
  } finally {
    bar.dispose();
    loader.mockRestore();
  }
});
