import type { Category, Profile } from './types';
import { CATEGORIES } from './types';
import { addDays, dateKey } from './util';
import { skillLevel } from '../engine/adaptive';
import type { StrKey } from '../i18n/strings';

export interface Period {
  n: number;
  ok: number;
  bad: number;
  sec: number;
  days: number;
}

/** Son `len` gün üzrə cəmi (bu gün daxil), `offset` gün geriyə sürüşdürərək */
export function period(p: Profile, len: number, offset = 0, today = dateKey()): Period {
  const r: Period = { n: 0, ok: 0, bad: 0, sec: 0, days: 0 };
  for (let i = 0; i < len; i++) {
    const d = p.stats.days[addDays(today, -offset - i)];
    if (!d) continue;
    r.n += d.n;
    r.ok += d.ok;
    r.sec += d.sec;
    if (d.n > 0 || d.sec > 0) r.days++;
  }
  r.bad = r.n - r.ok;
  return r;
}

export interface Insight {
  emoji: string;
  key: StrKey;
  params?: Record<string, string | number>;
  /** tövsiyə olunan kateqoriya (düymə üçün) */
  cat?: Category;
}

/**
 * Valideyn üçün real məlumatdan çıxarılan qısa nəticələr və tövsiyələr.
 * Uydurma rəqəm yoxdur: kifayət qədər məlumat olmayanda bunu açıq deyir.
 */
export function insights(p: Profile, today = dateKey()): Insight[] {
  const out: Insight[] = [];
  const week = period(p, 7, 0, today);
  const prev = period(p, 7, 7, today);
  if (p.stats.answered < 10) {
    out.push({ emoji: '🌱', key: 'insNoData', params: { k: p.stats.answered } });
    return out;
  }
  // aktivlik
  if (week.days === 0) out.push({ emoji: '💤', key: 'insInactive' });
  else out.push({ emoji: '📅', key: 'insActiveDays', params: { n: week.days } });
  // tendensiya (hər iki həftədə kifayət qədər cavab olduqda)
  if (week.n >= 10 && prev.n >= 10) {
    const a = Math.round((week.ok / week.n) * 100);
    const b = Math.round((prev.ok / prev.n) * 100);
    if (a - b >= 5) out.push({ emoji: '📈', key: 'insUp', params: { a, b } });
    else if (b - a >= 5) out.push({ emoji: '📉', key: 'insDown', params: { a, b } });
    else out.push({ emoji: '➖', key: 'insStable', params: { a } });
  }
  // kateqoriyalar
  const cats = CATEGORIES.map((c) => ({ c, s: p.stats.byCat[c] }))
    .filter((x) => x.s && x.s.n >= 5)
    .map((x) => ({ c: x.c, r: x.s!.ok / x.s!.n, n: x.s!.n }));
  const strong = [...cats].sort((a, b) => b.r - a.r)[0];
  const weak = [...cats].sort((a, b) => a.r - b.r)[0];
  if (strong && strong.r >= 0.75) out.push({ emoji: '💪', key: 'insStrong', params: { cat: 'cat_' + strong.c, p: Math.round(strong.r * 100) }, cat: strong.c });
  if (weak && weak.r < 0.6 && weak.c !== strong?.c) out.push({ emoji: '🎯', key: 'insWeak', params: { cat: 'cat_' + weak.c, p: Math.round(weak.r * 100) }, cat: weak.c });
  const untried = CATEGORIES.filter((c) => !p.stats.byCat[c]);
  if (untried.length) out.push({ emoji: '🧭', key: 'insUntried', params: { cat: 'cat_' + untried[0] }, cat: untried[0] });
  // hazır olduğu çağırış
  const ready = cats.find((x) => x.r >= 0.85 && skillLevel(p, x.c) === 2);
  if (ready) out.push({ emoji: '⚡', key: 'insChallenge', params: { cat: 'cat_' + ready.c }, cat: ready.c });
  // kəşflər
  const from = Date.parse(addDays(today, -6) + 'T00:00:00');
  const stamps = Object.entries(p.awarded).filter(([k]) => k.startsWith('stamp:'));
  const weekStamps = stamps.filter(([, v]) => v >= from).length;
  if (weekStamps > 0) out.push({ emoji: '🌍', key: 'insCountriesWeek', params: { n: weekStamps } });
  else if (stamps.length === 0) out.push({ emoji: '🧭', key: 'insTryExplore' });
  const games = p.log.filter((a) => a.kind === 'free');
  if (games.length && !games.some((a) => a.ref === 'detective')) out.push({ emoji: '🔎', key: 'insTryDetective' });
  if (p.review.length >= 3) out.push({ emoji: '🔁', key: 'insReview', params: { n: p.review.length } });
  return out;
}
