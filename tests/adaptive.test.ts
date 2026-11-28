import { describe, expect, it } from 'vitest';
import { applyAdaptive, nextSkill, skillOf, targetDiff } from '../src/engine/adaptive';
import { LIVE, pickQuestions } from '../src/engine/select';
import { newProfile } from '../src/lib/progress';
import { normalizeProfile } from '../src/lib/storage';
import { insights } from '../src/lib/insights';
import { AGE_GROUPS, CATEGORIES, DIFF_BAND, ageGroupOf } from '../src/lib/types';
import { addDays, mulberry32 } from '../src/lib/util';
import { BANK } from '../src/engine/bank';

const q = (d: number, cat = 'general') => ({ ...BANK.find((x) => x.cat === cat && x.d === d)! });

describe('adaptiv çətinlik', () => {
  it('düz cavablar səviyyəni qaldırır, səhvlər endirir', () => {
    expect(nextSkill(2, { d: 2, time: 25 }, true, 5)).toBeGreaterThan(2);
    expect(nextSkill(2, { d: 2, time: 25 }, false, 5)).toBeLessThan(2);
  });
  it('ipucu və gecikmə düz cavabın təsirini azaldır, amma vaxt tək göstərici deyil', () => {
    const plain = nextSkill(2, { d: 2, time: 25 }, true, 5);
    const hint = nextSkill(2, { d: 2, time: 25 }, true, 5, { hint: true });
    const slow = nextSkill(2, { d: 2, time: 25 }, true, 60);
    expect(hint).toBeLessThan(plain);
    expect(slow).toBeLessThan(plain);
    expect(slow).toBeGreaterThan(2); // yavaş, amma düz cavab yenə də irəliləyişdir
  });
  it('səviyyə heç vaxt yaş qrupunun aralığından çıxmır', () => {
    for (const age of [4, 8, 11, 14]) {
      const g = ageGroupOf(age);
      let p = newProfile('Test', age, 'az', '🦁');
      for (let i = 0; i < 60; i++) p = applyAdaptive(p, q(5), true, 3);
      expect(skillOf(p, 'general')).toBeLessThanOrEqual(DIFF_BAND[g][1]);
      for (let i = 0; i < 120; i++) p = applyAdaptive(p, q(1), false, 3);
      expect(skillOf(p, 'general')).toBeGreaterThanOrEqual(DIFF_BAND[g][0]);
    }
  });
  it('səhv cavablanan sual təkrar siyahısına düşür, düz cavabdan sonra çıxır', () => {
    let p = newProfile('Test', 9, 'az', '🦁');
    const x = q(2);
    p = applyAdaptive(p, x, false, 4);
    expect(p.review).toContain(x.id);
    p = applyAdaptive(p, x, true, 4);
    expect(p.review).not.toContain(x.id);
  });
  it('təkrar siyahısındakı suallar növbəti seçimə daxil olur', () => {
    const p = newProfile('Test', 9, 'az', '🦁');
    const wrong = LIVE.filter((x) => x.cat === 'general' && x.ages.includes('b')).slice(0, 3).map((x) => x.id);
    const qs = pickQuestions({ profile: { ...p, review: wrong }, cats: ['general'], n: 10, rng: mulberry32(3), reviewShare: 0.3 });
    expect(qs.filter((x) => wrong.includes(x.id)).length).toBe(3);
  });
  it('yüksək səviyyəli uşağa daha çətin suallar düşür', () => {
    const low = { ...newProfile('A', 11, 'az', '🦁'), skill: { general: 2 } };
    const high = { ...newProfile('B', 11, 'az', '🦁'), skill: { general: 5 } };
    expect(targetDiff(high, ['general'])).toBeGreaterThan(targetDiff(low, ['general']));
    const avg = (p: typeof low) => {
      const qs = pickQuestions({ profile: p, cats: ['general'], n: 10, rng: mulberry32(9), reviewShare: 0 });
      return qs.reduce((s, x) => s + x.d, 0) / qs.length;
    };
    expect(avg(high)).toBeGreaterThan(avg(low));
  });
  it('seçilən suallar həmişə qrupun çətinlik aralığındadır (generatorlar daxil)', () => {
    for (const g of AGE_GROUPS) {
      const age = { a: 5, b: 8, c: 11, d: 14 }[g];
      for (let s = 0; s < 5; s++) {
        const qs = pickQuestions({ profile: { age, seen: {} }, cats: CATEGORIES, n: 15, rng: mulberry32(s) });
        for (const x of qs) {
          if (x.gen) continue;
          expect(x.ages).toContain(g);
          expect(x.status).toBe('approved');
        }
      }
    }
  });
});

describe('profil miqrasiyası', () => {
  it('köhnə profilə yeni sahələr əlavə olunur və yaş 4–15 aralığına salınır', () => {
    const p = normalizeProfile({ id: 'x', name: 'Ali', age: 3, lang: 'az', avatar: '🦁', xp: 50 });
    expect(p.age).toBe(4);
    expect(p.skill).toEqual({});
    expect(p.log).toEqual([]);
    expect(p.review).toEqual([]);
    expect(p.records.survival).toBe(0);
    expect(p.xp).toBe(50);
  });
});

describe('valideyn tövsiyələri', () => {
  it('az məlumat olanda uydurma nəticə vermir', () => {
    const r = insights(newProfile('A', 8, 'az', '🦁'));
    expect(r.map((x) => x.key)).toEqual(['insNoData']);
  });
  it('zəif mövzunu real statistikadan tapır', () => {
    const today = '2026-11-20';
    const p = newProfile('A', 8, 'az', '🦁');
    p.stats.answered = 30;
    p.stats.correct = 18;
    p.stats.byCat = { general: { n: 20, ok: 17 }, math: { n: 10, ok: 3 } };
    p.stats.days = { [today]: { n: 20, ok: 12, sec: 300 }, [addDays(today, -2)]: { n: 10, ok: 6, sec: 200 } };
    const r = insights(p, today);
    const keys = r.map((x) => x.key);
    expect(keys).toContain('insActiveDays');
    expect(r.find((x) => x.key === 'insWeak')?.cat).toBe('math');
    expect(r.find((x) => x.key === 'insStrong')?.cat).toBe('general');
  });
});
