import { describe, expect, it } from 'vitest';
import { COUNTRY_QUIZ, INFO, TRAVEL, TRAVEL_BY_ID, stampKey, stampsOf } from '../src/data/travel';
import { LIVE as LIVEQ } from '../src/engine/select';
import { BANK } from '../src/engine/bank';
import { AGE_GROUPS, LANGS } from '../src/lib/types';
import { checkAchievements, newProfile } from '../src/lib/progress';
import { emptyData } from '../src/lib/storage';

const forCountry = (id: string) => BANK.filter((q) => (id === 'az' ? q.cat === 'azerbaijan' : q.cat === 'world' && q.tags.includes(id)));

describe('Dünyanı kəşf et', () => {
  it('hər ölkənin profili tamdır (3 dil, paytaxt, dil, yer, məşhur yerlər, fakt)', () => {
    for (const c of TRAVEL) {
      for (const l of LANGS) {
        expect(c.name[l].length).toBeGreaterThan(1);
        expect(c.capital[l].length).toBeGreaterThan(1);
        expect(c.fact[l].length).toBeGreaterThan(10);
        for (const s of c.sights) expect(s.name[l].length).toBeGreaterThan(1);
      }
      expect(INFO[c.id]).toBeTruthy();
      expect(c.sights.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('hər ölkə üçün hər yaş qrupuna ən azı 2 sual var (möhür qazanmaq mümkündür)', () => {
    for (const c of TRAVEL) for (const g of AGE_GROUPS) expect(forCountry(c.id).filter((q) => q.ages.includes(g)).length, `${c.id}/${g}`).toBeGreaterThanOrEqual(2);
  });
  it('«world» kateqoriyasındakı hər sual mövcud ölkəyə bağlıdır', () => {
    for (const q of BANK.filter((x) => x.cat === 'world')) expect(q.tags.some((t) => TRAVEL_BY_ID[t]), q.id).toBe(true);
  });
  it('möhürlər sayılır və nailiyyət yalnız real möhürlərlə verilir', () => {
    const p = newProfile('A', 9, 'az', '🦁');
    expect(stampsOf(p.awarded)).toBe(0);
    for (const c of TRAVEL.slice(0, 5)) p.awarded[stampKey(c.id)] = 1;
    expect(stampsOf(p.awarded)).toBe(5);
    const [, ids] = checkAchievements(p, emptyData());
    expect(ids).toContain('traveller');
    expect(ids).not.toContain('explorer');
  });
});

describe('Ölkə viktorinası: qarışıq suallar', () => {
  const poolOf = (id: string, g: string) => LIVEQ.filter((q) => q.ages.includes(g as never) && (id === 'az' ? q.cat === 'azerbaijan' : q.cat === 'world' && q.tags.includes(id)));
  it('hər ölkə üçün ən azı 8 sual var, 10–12 yaş üçün viktorina tam 10 sualdır', () => {
    for (const c of TRAVEL) {
      expect(poolOf(c.id, 'c').length + poolOf(c.id, 'd').length, c.id).toBeGreaterThan(7);
      expect(Math.min(COUNTRY_QUIZ, poolOf(c.id, 'd').length), c.id).toBeGreaterThan(5);
    }
    expect(poolOf('az', 'c').length).toBeGreaterThan(COUNTRY_QUIZ * 3);
  });
  it('hər ölkənin pul vahidi haqqında sualı var', () => {
    for (const c of TRAVEL) {
      const pool = c.id === 'az' ? LIVEQ.filter((q) => q.cat === 'azerbaijan') : LIVEQ.filter((q) => q.tags.includes(c.id));
      expect(pool.some((q) => /pul vahidi/.test(q.q.az)), c.id).toBe(true);
    }
  });
});
