import type { Category, Profile, Question, T3 } from '../lib/types';
import { DIFF_BAND, ageGroupOf } from '../lib/types';
import { clamp, shuffle, type Rng } from '../lib/util';
import { BANK } from './bank';
import { generate } from './generators';
import { targetDiff } from './adaptive';
export { BASE_DIFF } from './adaptive';

/** Tətbiqdə yalnız təsdiqlənmiş suallar göstərilir */
export const LIVE: Question[] = BANK.filter((q) => q.status === 'approved');

export interface PickOpts {
  profile: Pick<Profile, 'age' | 'seen'> & Partial<Pick<Profile, 'skill' | 'review'>>;
  cats: Category[];
  n: number;
  /** 1..5; verilməsə yaşa görə */
  d?: number;
  rng: Rng;
  /** avtomatik suallar üçün pay (0..1) */
  genShare?: number;
  exclude?: Set<string>;
  /** əlavə süzgəc (məsələn, yalnız kosmos mövzusu) */
  filter?: (q: Question) => boolean;
  /** son səhvlərdən təkrar üçün pay (0..1), standart 0.2 */
  reviewShare?: number;
}

/**
 * Yaşa uyğun sualları seçir:
 *  • yalnız uşağın yaş qrupuna aid suallar;
 *  • çətinlik uşağın adaptiv səviyyəsinə yaxın (±1) və həmişə yaş qrupunun aralığında;
 *  • son səhv cavablanan suallardan bir neçəsi yenidən verilir (təkrar öyrənmə);
 *  • ən az və ən çoxdan görülən suallar birinci (eyni sual tez təkrarlanmır).
 */
export function pickQuestions(o: PickOpts): Question[] {
  const g = ageGroupOf(o.profile.age);
  const [lo, hi] = DIFF_BAND[g];
  const target = clamp(o.d ?? targetDiff(o.profile, o.cats), lo, hi);
  const used = o.exclude ?? new Set<string>();
  const out: Question[] = [];
  const genCats = o.cats.filter((c) => c === 'math' || c === 'time' || c === 'logic');
  const nGen = genCats.length ? Math.round(o.n * (o.genShare ?? (o.cats.length === 1 && o.cats[0] === 'math' ? 0.6 : 0.3))) : 0;

  const fits = (q: Question, spread: number) => (!o.filter || o.filter(q)) && o.cats.includes(q.cat) && q.ages.includes(g) && Math.abs(q.d - target) <= spread && !used.has(q.id);
  let pool = LIVE.filter((q) => fits(q, 1));
  if (pool.length < o.n - nGen) pool = LIVE.filter((q) => fits(q, 2));
  if (pool.length < o.n - nGen) pool = LIVE.filter((q) => (!o.filter || o.filter(q)) && o.cats.includes(q.cat) && q.ages.includes(g) && !used.has(q.id));
  if (pool.length < o.n - nGen) pool = LIVE.filter((q) => o.cats.includes(q.cat) && q.ages.includes(g) && !used.has(q.id));
  // son səhvlər: bir neçəsini yenidən soruş
  const nReview = Math.floor((o.n - nGen) * (o.reviewShare ?? 0.2));
  if (nReview && o.profile.review?.length) {
    const rev = LIVE.filter((q) => o.profile.review!.includes(q.id) && o.cats.includes(q.cat) && q.ages.includes(g) && (!o.filter || o.filter(q)) && !used.has(q.id));
    for (const q of shuffle(o.rng, rev).slice(0, nReview)) {
      out.push(q);
      used.add(q.id);
    }
  }
  // təsadüfi qarışdır, sonra görülməmişləri önə çək
  const ranked = shuffle(o.rng, pool).sort((a, b) => (o.profile.seen[a.id] ?? 0) - (o.profile.seen[b.id] ?? 0));
  for (const q of ranked) {
    if (used.has(q.id)) continue;
    if (out.length >= o.n - nGen) break;
    out.push(q);
    used.add(q.id);
  }
  let guard = 0;
  while (out.length < o.n && genCats.length && guard++ < 50) {
    const q = generate(genCats[out.length % genCats.length], o.rng, target, g);
    if (q && !out.some((x) => x.q.en === q.q.en)) out.push(q);
  }
  return shuffle(o.rng, out);
}

/** Variantları qarışdırılmış sual (göstərmək üçün) */
export interface Prepared {
  q: Question;
  options: T3[];
  correct: number;
}

export function prepare(q: Question, rng: Rng, maxOptions = 4): Prepared {
  const idx = q.o.map((_, i) => i).filter((i) => i !== q.a);
  const chosen = [q.a, ...shuffle(rng, idx).slice(0, Math.max(1, maxOptions - 1))];
  const order = shuffle(rng, chosen);
  return { q, options: order.map((i) => q.o[i]), correct: order.indexOf(q.a) };
}

/** «Doğru / yanlış» variantı: sual + təklif olunan cavab */
export function toTrueFalse(q: Question, rng: Rng): { q: Question; claim: T3; truth: boolean } {
  const truth = rng() < 0.5 || q.o.length < 2;
  const others = q.o.filter((_, i) => i !== q.a);
  const claim = truth ? q.o[q.a] : others[Math.floor(rng() * others.length)];
  return { q, claim, truth };
}

/** Yaş qrupuna görə variant sayı: kiçiklərə 3, böyüklərə 4 */
export const optionCount = (age: number) => (ageGroupOf(age) === 'a' ? 3 : 4);
