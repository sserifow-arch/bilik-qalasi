/**
 * Məktəbli dünyası — fənn/mövzu səviyyəsində məntiq.
 * Hər şey real məlumatdan hesablanır: təsdiqlənmiş sual bazası, proqramla hesablanan riyaziyyat mövzuları
 * və uşağın öz cavab statistikası. Saxta rəqəm yoxdur.
 */
import type { AgeGroup, Profile, Question, T3 } from '../lib/types';
import { ageGroupOf } from '../lib/types';
import { SUBJECTS, SUBJECT_BY_ID, ageOfGrade, type PlanTopic, type Subject } from '../data/curriculum';
import { LIVE } from './select';
import { TOPIC_BY_ID, schoolQuestion } from './school';
import { addDays, dateKey, mulberry32, shuffle, type Rng } from '../lib/util';

export type SchoolMode = 'practice' | 'test' | 'exam' | 'hard' | 'mixed' | 'review';

const t = (az: string, ru: string, en: string): T3 => ({ az, ru, en });

export const groupOfGrade = (g: number): AgeGroup => ageGroupOf(ageOfGrade(g));

/** Fənnin bazadakı (proqramla yaradılmayan) sualları */
export const subjectPool = (s: Subject): Question[] => LIVE.filter((q) => !q.gen && s.subs.includes(q.sub));

/** Sinfə uyğun suallar: sinif qeyd olunubsa ona, yoxdursa yaş qrupuna görə */
export function fitsGrade(q: Question, g0: number, g1 = g0): boolean {
  if (q.grade) return q.grade >= g0 && q.grade <= g1;
  for (let g = g0; g <= g1; g++) if (q.ages.includes(groupOfGrade(g))) return true;
  return false;
}

export const gradePool = (s: Subject, grade: number) => subjectPool(s).filter((q) => fitsGrade(q, grade));

/** Mövzunun sualları (generator mövzuları üçün boşdur — onlar hər dəfə yenidən hesablanır) */
export function topicPool(s: Subject, tp: PlanTopic): Question[] {
  if (tp.gen) return [];
  const pool = subjectPool(s);
  // dəqiq xəritə: konkret suallar və/və ya alt mövzular
  if (tp.ids || tp.subs) return pool.filter((q) => tp.ids?.includes(q.id) || (!!tp.subs?.includes(q.sub) && (tp.allGrades || fitsGrade(q, tp.g[0], tp.g[1]))));
  return pool.filter((q) => fitsGrade(q, tp.g[0], tp.g[1]));
}

export const topicReady = (s: Subject, tp: PlanTopic) => (tp.gen ? !!TOPIC_BY_ID[tp.gen] : topicPool(s, tp).length > 0);

/** Bu sinifdə oynana bilən riyaziyyat generator mövzuları (cari və əvvəlki siniflər) */
export const genTopicsUpTo = (s: Subject, grade: number) => s.topics.filter((x) => x.gen && TOPIC_BY_ID[x.gen] && x.g[0] <= grade);

/** Fənnə aid alt mövzu açarları (statistika və səhvlər üçün) */
export const subjectKeys = (s: Subject) => [...s.subs, ...s.topics.flatMap((x) => (x.gen ? [x.gen] : []))];

export interface Prog {
  n: number;
  ok: number;
}
const acc = (x: Prog) => (x.n ? x.ok / x.n : 0);

export function subjectProgress(p: Profile, s: Subject): Prog {
  let n = 0, ok = 0;
  for (const k of subjectKeys(s)) {
    const st = p.stats.bySub?.[k];
    if (st) (n += st.n), (ok += st.ok);
  }
  return { n, ok };
}

/** Mövzu üzrə nəticə yalnız ayrıca izlənən mövzular (riyaziyyat generatorları) üçün mövcuddur */
export function topicProgress(p: Profile, tp: PlanTopic): Prog | null {
  if (!tp.gen) return null;
  const st = p.stats.bySub?.[tp.gen];
  return { n: st?.n ?? 0, ok: st?.ok ?? 0 };
}

/** Mövzu mənimsənilibmi: ən azı 8 cavab və 80%+ düzgünlük */
export const masteredTopic = (pr: Prog | null) => !!pr && pr.n >= 8 && acc(pr) >= 0.8;

export interface TopicStat {
  key: string;
  subject: string;
  name: T3;
  n: number;
  ok: number;
  acc: number;
}

/** Güclü və zəif sahələr: ən azı 4 cavab olan alt mövzular */
export function topicStats(p: Profile, minN = 4): TopicStat[] {
  const out: TopicStat[] = [];
  for (const s of SUBJECTS) {
    for (const tp of s.topics) {
      if (!tp.gen) continue;
      const st = p.stats.bySub?.[tp.gen];
      if (st && st.n >= minN) out.push({ key: tp.gen, subject: s.id, name: tp.name, n: st.n, ok: st.ok, acc: st.ok / st.n });
    }
    const pr = { n: 0, ok: 0 };
    for (const k of s.subs) {
      const st = p.stats.bySub?.[k];
      if (st) (pr.n += st.n), (pr.ok += st.ok);
    }
    if (pr.n >= minN) out.push({ key: s.id, subject: s.id, name: s.name, n: pr.n, ok: pr.ok, acc: pr.ok / pr.n });
  }
  return out;
}
export const weakTopics = (p: Profile) => topicStats(p).filter((x) => x.acc < 0.6).sort((a, b) => a.acc - b.acc);
export const strongTopics = (p: Profile) => topicStats(p).filter((x) => x.acc >= 0.85).sort((a, b) => b.acc - a.acc);

/** Fəndə mənimsənilməmiş səhvlər */
export function subjectMistakes(p: Profile, s: Subject) {
  const keys = new Set(subjectKeys(s));
  return Object.entries(p.mistakes ?? {}).filter(([, m]) => m.r < 2 && keys.has(m.sub));
}

/** Səhvlərin təkrarı: köhnələrdən başlayaraq (müəyyən vaxtdan sonra yenidən soruşulur) */
function reviewFor(p: Profile, s: Subject, rng: Rng): Question[] {
  const BANK = new Map(LIVE.map((q) => [q.id, q]));
  const list = subjectMistakes(p, s).sort((a, b) => a[1].at - b[1].at || b[1].w - a[1].w);
  const out: Question[] = [];
  for (const [id, m] of list) {
    if (out.length >= 8) break;
    if (m.gen && TOPIC_BY_ID[m.sub]) out.push(schoolQuestion(m.sub, rng));
    else if (BANK.get(id)) out.push(BANK.get(id)!);
  }
  return out;
}

export interface SchoolSession {
  subject: string;
  grade: number;
  topic?: string;
  topicIdx?: number;
  mode?: SchoolMode;
}

export const MODE_SIZE: Record<SchoolMode, number> = { practice: 8, test: 10, exam: 15, hard: 8, mixed: 12, review: 8 };

/** İmtahan vaxtı (saniyə): yaşa görə sual başına */
export const examSeconds = (grade: number, n: number) => n * (grade <= 4 ? 75 : grade <= 8 ? 60 : 50);

function fill(rng: Rng, bank: Question[], gens: string[], n: number, opts: { hard?: boolean } = {}): Question[] {
  let pool = shuffle(rng, bank);
  if (opts.hard) pool = pool.filter((q) => q.d >= 4);
  const out: Question[] = [];
  // bazadan və generatorlardan növbə ilə
  let gi = 0;
  while (out.length < n && (pool.length || gens.length)) {
    if (gens.length && (out.length % 2 === 1 || !pool.length)) out.push(schoolQuestion(gens[gi++ % gens.length], rng));
    else if (pool.length) out.push(pool.shift()!);
  }
  return out;
}

/** Məktəb sessiyası üçün suallar */
export function buildSchool(s: SchoolSession, p: Profile, rng: Rng): Question[] {
  const mode = s.mode ?? 'practice';
  const n = MODE_SIZE[mode];
  if (mode === 'mixed') {
    // bütün fənlərdən, bu sinif üçün
    const per = SUBJECTS.flatMap((x) => {
      const gens = genTopicsUpTo(x, s.grade).filter((tp) => tp.g[1] >= s.grade - 1).map((tp) => tp.gen!);
      return fill(rng, gradePool(x, s.grade), gens, 2);
    });
    return shuffle(rng, per).slice(0, n);
  }
  const subj = SUBJECT_BY_ID[s.subject];
  if (!subj) return [];
  if (mode === 'review') return reviewFor(p, subj, rng);
  // konkret riyaziyyat mövzusu (proqramla hesablanır)
  if (s.topic && TOPIC_BY_ID[s.topic]) {
    const size = mode === 'test' ? 5 : n;
    return Array.from({ length: size }, () => schoolQuestion(s.topic!, rng));
  }
  // konkret mövzu (bazadan)
  if (s.topicIdx != null && subj.topics[s.topicIdx]) {
    const pool = shuffle(rng, topicPool(subj, subj.topics[s.topicIdx]));
    return pool.slice(0, mode === 'test' ? 5 : n);
  }
  const gens = mode === 'hard' ? genTopicsUpTo(subj, s.grade).slice(-2).map((x) => x.gen!) : genTopicsUpTo(subj, s.grade).filter((tp) => tp.g[1] >= s.grade - 2).map((x) => x.gen!);
  const bank = gradePool(subj, s.grade);
  const qs = fill(rng, bank, gens, n, { hard: mode === 'hard' });
  // çətin sual azdırsa — bazanın ən çətinləri ilə tamamla
  if (mode === 'hard' && qs.length < n) {
    const used = new Set(qs.map((q) => q.id));
    qs.push(...bank.filter((q) => !used.has(q.id)).sort((a, b) => b.d - a.d).slice(0, n - qs.length));
  }
  return mode === 'exam' || mode === 'test' ? shuffle(rng, qs) : qs.sort((a, b) => a.d - b.d);
}

/** Rejim mövcuddurmu (saxta düymə olmasın) */
export function modeAvailable(subj: Subject, grade: number, mode: SchoolMode, p: Profile): boolean {
  if (mode === 'review') return subjectMistakes(p, subj).length > 0;
  const bank = gradePool(subj, grade);
  const gens = genTopicsUpTo(subj, grade).length;
  if (mode === 'hard') return gens > 0 || bank.some((q) => q.d >= 4);
  if (mode === 'exam') return gens > 0 || bank.length >= 8;
  return gens > 0 || bank.length >= 3;
}

/* ---------------- Dərs: «Mövzunu öyrən» ---------------- */

export interface LessonCard {
  q: T3;
  answer: T3;
  rule?: T3;
  example?: T3;
  steps?: T3[];
  e: T3;
}

const toCard = (q: Question): LessonCard => ({ q: q.q, answer: q.o[q.a], rule: q.rule, example: q.example, steps: q.steps, e: q.e });

/** Dərs kartları: riyaziyyatda proqramla yaradılan nümunələr, digər fənlərdə izahı olan real suallar */
export function lessonCards(subj: Subject, tp: PlanTopic, seed: number, n = 3): LessonCard[] {
  if (tp.gen && TOPIC_BY_ID[tp.gen]) {
    const r = mulberry32(seed);
    return Array.from({ length: n }, () => toCard(schoolQuestion(tp.gen!, r)));
  }
  const pool = topicPool(subj, tp).filter((q) => q.rule || q.example || q.steps?.length);
  return shuffle(mulberry32(seed), pool).sort((a, b) => a.d - b.d).slice(0, Math.max(n, 1)).map(toCard);
}

/** Bütün izahlı kartların sayı (bir daha izah et üçün) */
export const lessonDepth = (subj: Subject, tp: PlanTopic) => (tp.gen ? Infinity : topicPool(subj, tp).filter((q) => q.rule || q.example || q.steps?.length).length);

/** Daha sadə izah — riyaziyyat mövzuları üçün (orijinal mətn, dərslikdən götürülməyib) */
export const SIMPLE: Record<string, T3> = {
  'm1-add': t('Toplama — iki dəstəni bir yerə yığıb hamısını saymaqdır. 3 alma və 2 alma bir səbətə qoyulsa, səbətdə 5 alma olar.', 'Сложение — сложить две кучки вместе и посчитать всё. 3 яблока и 2 яблока в одной корзине — это 5 яблок.', 'Adding means putting two groups together and counting them all. 3 apples and 2 apples in one basket make 5 apples.'),
  'm1-sub': t('Çıxma — bir neçəsini götürüb, qalanını saymaqdır. 5 şardan 2-si uçdu — 3 şar qaldı.', 'Вычитание — убрать несколько и посчитать остаток. Из 5 шаров 2 улетели — осталось 3.', 'Subtracting means taking some away and counting what is left. 5 balloons, 2 fly away — 3 are left.'),
  'm2-add': t('Böyük ədədləri toplayanda əvvəl onluqları, sonra təkləri topla: 34 + 25 → 30 + 20 = 50, 4 + 5 = 9, cəmi 59.', 'Складывая большие числа, сначала сложи десятки, потом единицы: 34 + 25 → 30 + 20 = 50, 4 + 5 = 9, всего 59.', 'Add the tens first, then the ones: 34 + 25 → 30 + 20 = 50, 4 + 5 = 9, total 59.'),
  'm3-mul': t('Vurma — eyni ədədi dəfələrlə toplamağın qısa yoludur. 3 qutuda 4 karandaş varsa: 4 + 4 + 4 = 3 × 4 = 12.', 'Умножение — короткий способ сложить одинаковые числа. В 3 коробках по 4 карандаша: 4 + 4 + 4 = 3 × 4 = 12.', 'Multiplying is a short way to add the same number again and again. 3 boxes of 4 pencils: 4 + 4 + 4 = 3 × 4 = 12.'),
  'm3-div': t('Bölmə — bərabər paylamaqdır. 12 konfeti 3 uşağa bərabər payla: hər birinə 4 düşür, çünki 3 × 4 = 12.', 'Деление — поровну раздать. 12 конфет на 3 детей: каждому по 4, ведь 3 × 4 = 12.', 'Dividing means sharing equally. 12 sweets for 3 children: 4 each, because 3 × 4 = 12.'),
  'm4-mul': t('Böyük ədədi hissələrə ayır: 23 × 4 = 20 × 4 + 3 × 4 = 80 + 12 = 92.', 'Раздели большое число на части: 23 × 4 = 20 × 4 + 3 × 4 = 80 + 12 = 92.', 'Split the big number: 23 × 4 = 20 × 4 + 3 × 4 = 80 + 12 = 92.'),
  'm4-order': t('Əvvəl mötərizə, sonra vurma və bölmə, ən sonda toplama və çıxma. 2 + 3 × 4: əvvəl 3 × 4 = 12, sonra 2 + 12 = 14.', 'Сначала скобки, потом умножение и деление, в конце сложение и вычитание. 2 + 3 × 4: сначала 3 × 4 = 12, потом 2 + 12 = 14.', 'Brackets first, then × and ÷, then + and −. 2 + 3 × 4: first 3 × 4 = 12, then 2 + 12 = 14.'),
  'm5-frac': t('Kəsr — bütövün hissəsidir. Pizzanı 4 bərabər dilimə böl, 1 dilim götür — bu 1/4-dür. Aşağıdakı ədəd neçə hissəyə böldüyümüzü, yuxarıdakı neçəsini götürdüyümüzü göstərir.', 'Дробь — часть целого. Пиццу режем на 4 равные части и берём 1 — это 1/4. Нижнее число — на сколько частей делим, верхнее — сколько взяли.', 'A fraction is part of a whole. Cut a pizza into 4 equal slices and take 1: that is 1/4. The bottom number is how many parts; the top is how many you take.'),
  'm5-dec': t('Onluq kəsr — vergüldən sonra onda birlər, yüzdə birlər gəlir. 0,5 manat = 50 qəpik, yəni yarım manat.', 'В десятичной дроби после запятой идут десятые и сотые. 0,5 маната = 50 гяпиков, то есть половина маната.', 'In a decimal, tenths and hundredths come after the point. 0.5 manat = 50 qapik, half a manat.'),
  'm6-pct': t('Faiz — yüzdə neçə hissə deməkdir. 100 nəfərdən 25-i — 25%. 50% — yarı, 25% — dörddə bir.', 'Процент — сколько частей из ста. 25 человек из 100 — это 25%. 50% — половина, 25% — четверть.', 'Percent means "out of a hundred". 25 people out of 100 is 25%. 50% is a half, 25% a quarter.'),
  'm6-eq': t('Tənlik — tərəzi kimidir: iki tərəf bərabər qalmalıdır. x + 3 = 7 olarsa, hər iki tərəfdən 3 götür: x = 4.', 'Уравнение — как весы: обе стороны должны быть равны. Если x + 3 = 7, убери 3 с обеих сторон: x = 4.', 'An equation is like a balance: both sides stay equal. If x + 3 = 7, take 3 from both sides: x = 4.'),
  'm7-lin': t('x-i tək qoymaq üçün eyni əməli hər iki tərəfdə et. 2x + 1 = 9 → 2x = 8 → x = 4.', 'Чтобы оставить x одного, делай одинаковое действие с обеих сторон. 2x + 1 = 9 → 2x = 8 → x = 4.', 'To get x alone, do the same thing to both sides. 2x + 1 = 9 → 2x = 8 → x = 4.'),
  'm7-pow': t('Qüvvət — eyni ədədi bir neçə dəfə vurmaqdır. 2³ = 2 × 2 × 2 = 8. Kiçik ədəd neçə dəfə vurduğumuzu göstərir.', 'Степень — умножить число само на себя несколько раз. 2³ = 2 × 2 × 2 = 8. Маленькое число показывает, сколько раз.', 'A power means multiplying a number by itself. 2³ = 2 × 2 × 2 = 8. The small number says how many times.'),
  'm8-pyth': t('Düzbucaqlı üçbucaqda iki qısa tərəfin kvadratlarını topla — uzun tərəfin kvadratı alınır. 3 və 4 → 9 + 16 = 25 → uzun tərəf 5.', 'В прямоугольном треугольнике сумма квадратов коротких сторон равна квадрату длинной. 3 и 4 → 9 + 16 = 25 → длинная сторона 5.', 'In a right triangle, the two short sides squared add up to the long side squared. 3 and 4 → 9 + 16 = 25 → long side 5.'),
  'm8-sqrt': t('Kvadrat kök — «hansı ədədi özünə vursam bu alınar?» sualının cavabıdır. √49 = 7, çünki 7 × 7 = 49.', 'Квадратный корень отвечает на вопрос «какое число, умноженное само на себя, даст это?». √49 = 7, ведь 7 × 7 = 49.', 'A square root answers "what number times itself gives this?". √49 = 7 because 7 × 7 = 49.'),
  'm9-quad': t('x² + bx + c = 0 tənliyində iki ədəd axtar: hasilləri c, cəmləri −b olsun. x² − 5x + 6 = 0: 2 və 3 (2 × 3 = 6, 2 + 3 = 5) → x = 2 və ya x = 3.', 'В уравнении x² + bx + c = 0 ищи два числа: произведение c, сумма −b. x² − 5x + 6 = 0: 2 и 3 → x = 2 или x = 3.', 'For x² + bx + c = 0, find two numbers that multiply to c and add to −b. x² − 5x + 6 = 0: 2 and 3 → x = 2 or x = 3.'),
  'm9-func': t('y = kx + b — x-i k dəfə artırıb b əlavə edən «maşın»dır. y = 2x + 1: x = 3 verəndə maşın 7 çıxarır.', 'y = kx + b — «машина», которая умножает x на k и прибавляет b. y = 2x + 1: при x = 3 выходит 7.', 'y = kx + b is a machine that multiplies x by k and adds b. y = 2x + 1: put in 3, get out 7.'),
  'm10-prob': t('Ehtimal = istədiyin hallar : bütün hallar. Zərdə 6 üz var, «6» bir dənədir → 1/6.', 'Вероятность = нужные исходы : все исходы. У кубика 6 граней, «6» одна → 1/6.', 'Probability = outcomes you want ÷ all outcomes. A die has 6 faces, one shows 6 → 1/6.'),
  'm10-trig': t('Düzbucaqlı üçbucaqda sin = qarşı katet : hipotenuz, cos = bitişik katet : hipotenuz. Yadda saxla: sin 30° = 1/2.', 'В прямоугольном треугольнике sin = противолежащий катет : гипотенуза, cos = прилежащий : гипотенуза. Запомни: sin 30° = 1/2.', 'In a right triangle, sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse. Remember: sin 30° = 1/2.'),
  'm11-log': t('Loqarifm — «əsası neçənci qüvvətə yüksəltməliyəm?» sualıdır. log₂ 8 = 3, çünki 2³ = 8.', 'Логарифм отвечает: «в какую степень возвести основание?». log₂ 8 = 3, ведь 2³ = 8.', 'A logarithm asks "what power of the base gives this?". log₂ 8 = 3 because 2³ = 8.'),
  'm11-deriv': t('Törəmə — dəyişmə sürətidir. xⁿ üçün: qüvvəti önə çıxar, qüvvətdən 1 çıx. (x³)′ = 3x².', 'Производная — скорость изменения. Для xⁿ: степень вперёд, степень минус 1. (x³)′ = 3x².', 'A derivative is a rate of change. For xⁿ: bring the power down and subtract 1. (x³)′ = 3x².'),
};

/* ---------------- Həftəlik hədəf ---------------- */
export const WEEK_GOAL = { questions: 70, days: 5 };

/** Son 7 gün (bu gün daxil) üzrə real fəaliyyət */
export function weekActivity(p: Profile, today = dateKey()) {
  let n = 0, ok = 0, days = 0;
  const perDay: { key: string; n: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const k = addDays(today, -i);
    const d = p.stats.days?.[k];
    perDay.push({ key: k, n: d?.n ?? 0 });
    if (d && d.n > 0) (n += d.n), (ok += d.ok), days++;
  }
  return { n, ok, days, perDay };
}
