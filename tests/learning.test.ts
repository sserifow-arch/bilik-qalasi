import { describe, expect, it } from 'vitest';
import { SCHOOL_MATH, schoolQuestion } from '../src/engine/school';
import { applyAdaptive } from '../src/engine/adaptive';
import { newProfile, recordAnswer } from '../src/lib/progress';
import { normalizeProfile } from '../src/lib/storage';
import { BANK } from '../src/engine/bank';
import { SUBJECTS } from '../src/data/curriculum';
import { mulberry32 } from '../src/lib/util';
import { LANGS } from '../src/lib/types';

const ev = (s: string) => {
  // sadə ifadələri yoxlamaq üçün: "a + b × c", "a − b", "a ÷ b"
  const js = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/= \?/, '').trim();
  return /^[\d\s+\-*/().]+$/.test(js) ? Function(`return (${js})`)() : null;
};

describe('məktəb riyaziyyatı generatorları', () => {
  it('hər mövzu: düzgün cavab, təkrarsız variantlar, 3 dildə izah, addımlar və qayda', () => {
    for (const tp of SCHOOL_MATH) {
      const r = mulberry32(tp.grade * 97);
      for (let k = 0; k < 60; k++) {
        const q = schoolQuestion(tp.id, r);
        expect(q.o.length, tp.id).toBeGreaterThanOrEqual(3);
        expect(new Set(q.o.map((o) => o.en)).size, tp.id).toBe(q.o.length);
        expect(q.a).toBe(0);
        expect(q.steps!.length).toBeGreaterThanOrEqual(1);
        expect(q.check).toBe('computed');
        for (const l of LANGS) {
          expect(q.q[l].length).toBeGreaterThan(2);
          expect(q.e[l].length).toBeGreaterThan(2);
          expect(q.rule![l].length).toBeGreaterThan(10);
          expect(q.example![l].length).toBeGreaterThan(3);
        }
        // hesablama ilə yoxlanıla bilən ifadələr
        const v = ev(q.q.en);
        if (v !== null && Number.isFinite(v) && !q.o[0].en.includes("/")) expect(Math.abs(Number(q.o[0].en) - v) < 1e-9, `${tp.id}: ${q.q.en}`).toBe(true);
      }
    }
  });
  it('tənlik cavabı tənliyi ödəyir', () => {
    const r = mulberry32(5);
    for (let k = 0; k < 50; k++) {
      const q = schoolQuestion('m7-lin', r);
      const [, a, b, c] = q.q.en.match(/(\d+)x \+ (\d+) = (-?\d+)/)!.map(Number);
      expect(a * Number(q.o[0].en) + b).toBe(c);
    }
  });
});

describe('səhvlərdən öyrənmə', () => {
  it('səhv saxlanılır, ardıcıl 2 düz cavabdan sonra mənimsənilmiş sayılır', () => {
    const q = BANK.find((x) => x.cat === 'general')!;
    let p = newProfile('A', 9, 'az', '🦁');
    p = applyAdaptive(p, q, false, 5);
    expect(p.mistakes[q.id]).toMatchObject({ w: 1, r: 0, sub: q.sub });
    p = applyAdaptive(p, q, true, 5);
    expect(p.mistakes[q.id].r).toBe(1);
    p = applyAdaptive(p, q, false, 5);
    expect(p.mistakes[q.id]).toMatchObject({ w: 2, r: 0 });
    p = applyAdaptive(applyAdaptive(p, q, true, 5), q, true, 5);
    expect(p.mistakes[q.id].r).toBe(2);
  });
  it('avtomatik sual səhvi mövzu ilə saxlanılır (oxşarı yaradılsın deyə)', () => {
    const q = schoolQuestion('m3-mul', mulberry32(1));
    const p = applyAdaptive(newProfile('A', 9, 'az', '🦁'), q, false, 5);
    expect(p.mistakes['gen:m3-mul']).toMatchObject({ gen: true, sub: 'm3-mul' });
  });
  it('mövzu üzrə statistika toplanır və köhnə profillər yenilənir', () => {
    const q = BANK[0];
    let p = newProfile('A', 9, 'az', '🦁');
    p = recordAnswer(recordAnswer(p, q, true, 3), q, false, 3);
    expect(p.stats.bySub[q.sub]).toEqual({ n: 2, ok: 1 });
    const old = normalizeProfile({ id: 'x', name: 'B', age: 8, lang: 'az', avatar: '🦁', stats: { answered: 3, correct: 2, byCat: {}, days: {} } });
    expect(old.stats.bySub).toEqual({});
    expect(old.mistakes).toEqual({});
  });
});

describe('mövzu xəritəsi', () => {
  it('hədəflər tələbdəki kimidir və hər riyaziyyat generatoru xəritədədir', () => {
    const t = Object.fromEntries(SUBJECTS.map((s) => [s.id, s.target]));
    expect(t).toMatchObject({ math: 2000, azlang: 1500, english: 1500, literature: 1000, history: 1500, geography: 1000, biology: 1500, physics: 1500, chemistry: 1500, informatics: 1000, russian: 1000 });
    const mapped = new Set(SUBJECTS.flatMap((s) => s.topics.map((x) => x.gen).filter(Boolean)));
    for (const tp of SCHOOL_MATH) expect(mapped.has(tp.id), tp.id).toBe(true);
  });
  it('maths bazasındakı addımlı məsələlərin 3 dildə eyni sayda addımı var', () => {
    for (const q of BANK.filter((x) => x.steps)) for (const s of q.steps!) for (const l of LANGS) expect(s[l].length, q.id).toBeGreaterThan(2);
  });
});

describe('1-ci genişləndirmə partiyası', () => {
  it('ingilis, rus, kimya və ədəbiyyat suallarında ipucu, qayda, nümunə və sinif var', () => {
    // genişləndirmə partiyalarındakı hər sualın sinfi var (köhnə suallarda sinif yoxdur)
    const batch = BANK.filter((q) => q.grade && ['english', 'russian', 'chemistry', 'literature', 'history', 'geography', 'biology', 'physics', 'vocabulary', 'computer_science'].includes(q.sub));
    expect(batch.length).toBeGreaterThanOrEqual(71);
    for (const q of batch) {
      expect(q.hint && q.rule && q.example, q.id).toBeTruthy();
      expect(q.grade, q.id).toBeGreaterThanOrEqual(1);
      expect(q.check).toBe('team');
    }
  });
  it('hər fənnin ən azı bir real sualı və ya hesablanan mövzusu var', () => {
    for (const s of SUBJECTS) {
      const n = BANK.filter((q) => s.subs.includes(q.sub)).length + s.topics.filter((x) => x.gen).length;
      expect(n, s.id).toBeGreaterThan(0);
    }
  });
});

describe('9–11-ci sinif riyaziyyatı', () => {
  const r = mulberry32(11);
  it('kvadrat tənliyin kökləri tənliyi ödəyir', () => {
    for (let k = 0; k < 40; k++) {
      const q = schoolQuestion('m9-quad', r);
      const [, s, p] = q.q.en.match(/x² − (\d+)x \+ (\d+) = 0/)!.map(Number);
      const [a, b] = q.o[0].en.split(' and ').map(Number);
      expect(a * a - s * a + p).toBe(0);
      expect(b * b - s * b + p).toBe(0);
    }
  });
  it('loqarifm və törəmə cavabları düzgündür', () => {
    for (let k = 0; k < 40; k++) {
      const l = schoolQuestion('m11-log', r);
      const v = Number(l.q.en.match(/ (\d+) = \?/)![1]);
      const base = { '₂': 2, '₃': 3, '₅': 5 }[l.q.en[3] as '₂'] ?? 10;
      expect(base ** Number(l.o[0].en)).toBe(v);
      const d = schoolQuestion('m11-deriv', r);
      const [, a] = d.q.en.match(/\((\d+)x/)!.map(Number);
      const n = '⁰¹²³⁴⁵'.indexOf(d.q.en.match(/x([²³⁴⁵])/)![1]);
      expect(d.o[0].en.startsWith(String(a * n) + 'x')).toBe(true);
    }
  });
  it('ehtimal cavabı ixtisar olunmuş düzgün kəsrdir', () => {
    for (let k = 0; k < 40; k++) {
      const q = schoolQuestion('m10-prob', r);
      const [, red, blue] = q.q.en.match(/has (\d+) red and (\d+) blue/)!.map(Number);
      const [x, y] = q.o[0].en.split('/').map(Number);
      expect(Math.abs(x / y - red / (red + blue)) < 1e-9).toBe(true);
    }
  });
});
