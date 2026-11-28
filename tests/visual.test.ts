import { describe, expect, it } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ART, FLAGS } from '../src/data/art';
import { TRAVEL } from '../src/data/travel';
import { LANDMARKS } from '../src/data/landmarks';
import { AZ_CITIES, PIN } from '../src/data/geo';
import { ACHIEVEMENTS } from '../src/lib/progress';
import { STR } from '../src/i18n/strings';

const pub = join(process.cwd(), 'public');

describe('vizual materiallar', () => {
  it('reyestrdəki hər şəkil faylı mövcuddur və kiçikdir', () => {
    for (const f of Object.values(ART)) {
      const p = join(pub, 'art', f + '.webp');
      expect(existsSync(p), f).toBe(true);
      expect(statSync(p).size).toBeLessThan(20000);
    }
    for (const c of Object.values(FLAGS)) expect(existsSync(join(pub, 'flags', c + '.webp')), c).toBe(true);
  });
  it('lisenziya faylları tətbiqlə birlikdədir', () => {
    expect(existsSync(join(pub, 'art', 'LICENSE-fluent-emoji.txt'))).toBe(true);
    expect(existsSync(join(pub, 'flags', 'LICENSE-flag-icons.txt'))).toBe(true);
  });
  it('bütün ölkə bayraqlarının və məşhur yerlərin şəkli var', () => {
    for (const c of TRAVEL) expect(FLAGS[c.flag], c.id).toBeTruthy();
    for (const l of LANDMARKS) expect(ART[l.emoji] ?? ART[l.emoji.replace(/️/g, '')], l.id).toBeTruthy();
  });
});

describe('dünya xəritəsi', () => {
  it('hər ölkənin xəritədə yeri var', () => {
    for (const c of TRAVEL) expect(PIN[c.id], c.id).toBeTruthy();
  });
  it('Azərbaycan şəhərləri ölkənin sərhədləri daxilindədir (təxmini)', () => {
    for (const c of AZ_CITIES) {
      expect(c.at[0]).toBeGreaterThan(38.3);
      expect(c.at[0]).toBeLessThan(42);
      expect(c.at[1]).toBeGreaterThan(44.7);
      expect(c.at[1]).toBeLessThan(50.5);
    }
  });
});

describe('nailiyyət təbriki', () => {
  it('hər nailiyyətin 3 dildə adı və səbəbi var', () => {
    for (const a of ACHIEVEMENTS) {
      const n = (STR as any)['a_' + a.id], d = (STR as any)['ad_' + a.id];
      expect(n?.az && n?.ru && n?.en, a.id).toBeTruthy();
      expect(d?.az && d?.ru && d?.en, a.id).toBeTruthy();
    }
  });
});
