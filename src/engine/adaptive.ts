import type { AgeGroup, Category, Profile, Question } from '../lib/types';
import { DIFF_BAND, ageGroupOf } from '../lib/types';
import { clamp } from '../lib/util';

/** Yaş qrupu üçün başlanğıc çətinlik */
export const BASE_DIFF: Record<AgeGroup, number> = { a: 1.5, b: 2.2, c: 3, d: 3.5 };

export interface AnswerMeta {
  /** ipucu istifadə olunubmu */
  hint?: boolean;
  /** neçənci cəhd (öyrənmə rejimində ikinci cəhd mümkündür) */
  attempt?: number;
}

type SkillProfile = Pick<Profile, 'age'> & Partial<Pick<Profile, 'skill'>>;

/** Uşağın kateqoriya üzrə hazırkı səviyyəsi (1..5, yaş qrupunun aralığında) */
export function skillOf(p: SkillProfile, cat: string): number {
  const g = ageGroupOf(p.age);
  const [lo, hi] = DIFF_BAND[g];
  return clamp(p.skill?.[cat] ?? BASE_DIFF[g], lo, hi);
}

/** Bir neçə kateqoriya üçün hədəf çətinlik (tam ədəd) */
export function targetDiff(p: SkillProfile, cats: Category[]): number {
  const g = ageGroupOf(p.age);
  const [lo, hi] = DIFF_BAND[g];
  const avg = cats.reduce((s, c) => s + skillOf(p, c), 0) / Math.max(1, cats.length);
  return clamp(Math.round(avg), lo, hi);
}

/**
 * Elo-yə bənzər yeniləmə. Nəticə gözləniləndən yaxşıdırsa səviyyə qalxır, pisdirsə enir.
 *  • çətin sualı düz cavablamaq çox, asanı az qaldırır; asanda səhv çox endirir;
 *  • ipucu və ya ikinci cəhd ilə düz cavab yarım sayılır;
 *  • vaxt yalnız yüngül təsir edir: tövsiyə olunan vaxtdan çox gecikən düz cavab bir az az qiymətlənir.
 */
export function nextSkill(cur: number, q: Pick<Question, 'd' | 'time'>, ok: boolean, sec: number, meta: AnswerMeta = {}): number {
  const expected = 1 / (1 + Math.exp(-(cur - q.d) * 1.3));
  let score = ok ? 1 : 0;
  if (ok && meta.hint) score *= 0.5;
  if (ok && (meta.attempt ?? 1) > 1) score *= 0.5;
  if (ok && q.time > 0 && sec > q.time) score *= 0.85;
  return cur + 0.4 * (score - expected);
}

/** Profilə cavabın adaptiv təsirini tətbiq edir (bacarıq və təkrar siyahısı) */
export function applyAdaptive(p: Profile, q: Question, ok: boolean, sec: number, meta: AnswerMeta = {}): Profile {
  const g = ageGroupOf(p.age);
  const [lo, hi] = DIFF_BAND[g];
  const skill = { ...p.skill, [q.cat]: Math.round(clamp(nextSkill(skillOf(p, q.cat), q, ok, sec, meta), lo, hi) * 100) / 100 };
  let review = p.review;
  if (!q.gen) {
    review = review.filter((id) => id !== q.id);
    if (!ok) review = [...review, q.id].slice(-30);
  }
  // səhvlər: generasiya olunan suallar alt mövzu ilə saxlanılır (oxşarı yenidən yaradılır)
  const mk = q.gen ? `gen:${q.sub}` : q.id;
  const prev = p.mistakes?.[mk];
  let mistakes = p.mistakes ?? {};
  if (!ok) mistakes = { ...mistakes, [mk]: { cat: q.cat, sub: q.sub, w: (prev?.w ?? 0) + 1, r: 0, at: Date.now(), ...(q.gen ? { gen: true } : {}) } };
  else if (prev) mistakes = { ...mistakes, [mk]: { ...prev, r: prev.r + 1, at: Date.now() } };
  return { ...p, skill, review, mistakes };
}

/** Səviyyəni sözlə ifadə etmək üçün (valideyn bölməsi) */
export function skillLevel(p: Profile, cat: string): 0 | 1 | 2 {
  const g = ageGroupOf(p.age);
  const [lo, hi] = DIFF_BAND[g];
  const x = (skillOf(p, cat) - lo) / Math.max(1, hi - lo);
  return x < 0.34 ? 0 : x < 0.67 ? 1 : 2;
}
