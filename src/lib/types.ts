export type Lang = 'az' | 'ru' | 'en';
export const LANGS: Lang[] = ['az', 'ru', 'en'];
export type T3 = Record<Lang, string>;

/** a: 4–6 (məktəbəqədər), b: 7–9, c: 10–12, d: 13–15 */
export type AgeGroup = 'a' | 'b' | 'c' | 'd';
export const AGE_GROUPS: AgeGroup[] = ['a', 'b', 'c', 'd'];
export const AGE_RANGE: Record<AgeGroup, [number, number]> = { a: [4, 6], b: [7, 9], c: [10, 12], d: [13, 15] };
/** Qeydiyyatda seçilə bilən yaşlar */
export const MIN_AGE = 4;
export const MAX_AGE = 15;
export const ageGroupOf = (age: number): AgeGroup => (age <= 6 ? 'a' : age <= 9 ? 'b' : age <= 12 ? 'c' : 'd');
/** Hər yaş qrupu üçün icazə verilən çətinlik aralığı */
export const DIFF_BAND: Record<AgeGroup, [number, number]> = { a: [1, 3], b: [1, 4], c: [2, 5], d: [2, 5] };
export const groupIndex = (g: AgeGroup) => AGE_GROUPS.indexOf(g);

export type Category = 'general' | 'azerbaijan' | 'world' | 'math' | 'colors' | 'time' | 'language' | 'logic' | 'it';
export const CATEGORIES: Category[] = ['general', 'azerbaijan', 'world', 'math', 'logic', 'it', 'colors', 'time', 'language'];

export type QuestionType = 'mc' | 'tf' | 'image' | 'calc' | 'sequence' | 'word';
export type QuestionStatus = 'draft' | 'review' | 'approved';

export interface Question {
  id: string;
  cat: Category;
  /** alt kateqoriya (məs. animals, flag, physics) */
  sub: string;
  type: QuestionType;
  ages: AgeGroup[];
  /** tövsiyə olunan dəqiq yaş */
  age: number;
  /** 1 çox asan … 5 ekspert */
  d: number;
  img: string;
  q: T3;
  o: T3[];
  /** düzgün variantın indeksi */
  a: number;
  e: T3;
  hint?: T3;
  /** addım-addım həll */
  steps?: T3[];
  /** yadda saxlanmalı qayda */
  rule?: T3;
  /** mövzuya aid yeni nümunə */
  example?: T3;
  /** sinif (1–11), məktəb modulu üçün */
  grade?: number;
  /** yoxlama üsulu: computed — cavab proqramla hesablanıb; source — mənbə ilə; team — daxili yoxlama, xarici mənbə yoxdur */
  check?: 'computed' | 'source' | 'team';
  tags: string[];
  /** öyrənmə məqsədi (bacarıq) */
  obj: string;
  /** tövsiyə olunan vaxt limiti, saniyə */
  time: number;
  pts: number;
  status: QuestionStatus;
  src?: string;
  /** avtomatik yaradılan sual */
  gen?: boolean;
}

export interface CatStat {
  n: number;
  ok: number;
}
export interface DayStat {
  n: number;
  ok: number;
  sec: number;
}

export interface DailyState {
  date: string;
  logic: number;
  math: number;
  general: number;
  puzzle: boolean;
  claimed: boolean;
}

export interface Profile {
  id: string;
  name: string;
  age: number;
  lang: Lang;
  avatar: string;
  createdAt: number;
  xp: number;
  stars: number;
  coins: number;
  streak: { count: number; best: number; last: string };
  achievements: string[];
  badges: string[];
  /** mərhələ id → ən yaxşı ulduz (0–3) */
  stages: Record<string, number>;
  /** sual id → son görülmə vaxtı */
  seen: Record<string, number>;
  stats: { answered: number; correct: number; timeSec: number; games: number; byCat: Record<string, CatStat>; bySub: Record<string, CatStat>; days: Record<string, DayStat> };
  daily: DailyState;
  owned: string[];
  equipped: string[];
  /** idempotent mükafat açarları */
  awarded: Record<string, number>;
  /** adaptiv çətinlik: kateqoriya → bacarıq (1..5) */
  skill: Record<string, number>;
  /** son fəaliyyətlər (valideyn bölməsi üçün) */
  log: Activity[];
  /** rekordlar */
  records: { survival: number };
  /** son səhv cavablanan sual id-ləri (təkrar üçün, ən çox 30) */
  review: string[];
  /** səhv edilmiş suallar: id → statistika (mənimsənilənə qədər saxlanılır) */
  mistakes: Record<string, Mistake>;
}

export interface Mistake {
  cat: string;
  sub: string;
  /** səhv sayı */
  w: number;
  /** səhvdən sonra ardıcıl düz cavablar (2 = mənimsənilib) */
  r: number;
  at: number;
  /** avtomatik sual: oxşarı yenidən yaradılır */
  gen?: boolean;
}

export interface Activity {
  at: number;
  /** sessiya növü: category, stage, daily, weekly, free, learn, quick, challenge, survival */
  kind: string;
  /** kateqoriya, oyun və ya dünya id-si */
  ref: string;
  ok: number;
  n: number;
  sec: number;
}

export interface WeeklyEntry {
  pid: string;
  name: string;
  avatar: string;
  group: AgeGroup;
  score: number;
  ok: number;
  n: number;
  time: number;
  at: number;
}

export interface AppData {
  version: 3;
  profiles: Profile[];
  activeId: string | null;
  sound: boolean;
  music: boolean;
  /** valideyn PIN-in həşi */
  pin: string | null;
  /** gündəlik istifadə hədəfi (dəqiqə), 0 — limitsiz */
  dailyLimit: number;
  lastLang: Lang;
  /** həftə açarı → nəticələr */
  weekly: Record<string, WeeklyEntry[]>;
  seenIntro: boolean;
}
