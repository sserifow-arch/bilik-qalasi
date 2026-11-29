import { useMemo, useRef, useState, type ComponentType } from 'react';
import { useProfile, useStore, type Session } from '../lib/store';
import type { Category, Profile, Question } from '../lib/types';
import { CATEGORIES, DIFF_BAND, ageGroupOf, groupIndex } from '../lib/types';
import { pickQuestions } from '../engine/select';
import { targetDiff } from '../engine/adaptive';
import { LIVE } from '../engine/select';
import { COUNTRY_QUIZ, TRAVEL_BY_ID, countryPool, stampKey } from '../data/travel';
import { genMath, genPattern, genSequence, generate } from '../engine/generators';
import { BANK_BY_ID } from '../engine/bank';
import { TOPIC_BY_ID, schoolQuestion } from '../engine/school';
import { ExamRunner } from '../components/ExamRunner';
import { buildSchool, examSeconds, weekActivity, WEEK_GOAL } from '../engine/schoolbank';
import { SUBJECT_BY_ID, ageOfGrade } from '../data/curriculum';
import { clamp, dateKey, hashStr, mulberry32, shuffle, weekKey } from '../lib/util';
import { WORLD, stagesOf, starsFromScore, GAME_EMOJI, type GameId } from '../data/worlds';
import { QuizRunner, type QuizResult } from '../components/QuizRunner';
import { Badge, Btn, Card, Confetti, Empty, Screen, Stars, TopBar } from '../components/ui';
import { Emo } from '../components/Emo';
import { Mascot } from '../components/Mascot';
import type { StrKey } from '../i18n/strings';
import { FlagsGame, MatchGame, MemoryGame, SortGame, type GameProps } from '../games/pairs';
import { DiffGame, FindGame, MazeGame, OrderGame, SlideGame } from '../games/boards';
import { MissingGame, OddGame, ShadowGame } from '../games/rounds';
import { DetectiveGame, MapFindGame, MysteryGame } from '../games/explore';
import { sfx } from '../lib/sound';

const COMPONENT: Partial<Record<GameId, ComponentType<GameProps>>> = {
  match: MatchGame, flags: FlagsGame, memory: MemoryGame, sort: SortGame, order: OrderGame, diff: DiffGame, find: FindGame, maze: MazeGame, slide: SlideGame, shadow: ShadowGame, odd: OddGame, missing: MissingGame, detective: DetectiveGame, mystery: MysteryGame, mapfind: MapFindGame,
};
/** Sual əsaslı mini oyunlar */
const QUIZ_GAMES: GameId[] = ['tf', 'riddle', 'sequence'];
const HINT: Partial<Record<GameId, StrKey>> = {
  match: 'h_match', flags: 'h_flags', memory: 'h_memory', sort: 'h_sort', order: 'h_order', diff: 'h_diff', maze: 'h_maze', slide: 'h_slide', shadow: 'h_shadow', odd: 'h_odd', missing: 'h_missing', sequence: 'h_sequence', detective: 'h_detective', mystery: 'h_mystery', mapfind: 'h_mapfind',
};

export const gameTitleKey = (g: GameId) => ('g_' + (g === 'flags' ? 'flags' : g)) as StrKey;

/** Sessiya üçün çətinlik (1..5) */
function sessionDiff(s: Session, p: Profile): number {
  const [lo, hi] = DIFF_BAND[ageGroupOf(p.age)];
  if (s.kind === 'stage') {
    const w = WORLD[s.worldId];
    const def = stagesOf(w)[s.idx];
    return clamp(targetDiff(p, w.cats) + def.dOffset, lo, hi);
  }
  if (s.kind === 'mode' && s.mode === 'challenge') return clamp(targetDiff(p, s.cat ? [s.cat] : CATEGORIES) + 1, lo, hi);
  return targetDiff(p, s.kind === 'category' ? [s.cat] : s.kind === 'mode' && s.cat ? [s.cat] : CATEGORIES);
}
export const gameLevel = (s: Session, p: Profile) => clamp(sessionDiff(s, p) + groupIndex(ageGroupOf(p.age)) - 1, 1, 5);

/** Sessiya üçün suallar */
export function buildQuestions(s: Session, p: Profile, game?: GameId): { qs: Question[]; timer: number; tf: number; seed: number; exam?: { sec: number } } {
  const seed = Date.now();
  const rng = mulberry32(seed);
  const g = ageGroupOf(p.age);
  const d = sessionDiff(s, p);
  const nByAge = [6, 8, 10, 10][groupIndex(g)];
  if (game === 'riddle') return { qs: Array.from({ length: 6 }, () => genMath(rng, d)), timer: 0, tf: 0, seed };
  if (game === 'sequence') return { qs: Array.from({ length: 6 }, (_, i) => (i % 2 ? genSequence(rng, d) : genPattern(rng, d))), timer: 0, tf: 0, seed };
  if (game === 'tf') {
    const cats: Category[] = s.kind === 'stage' ? WORLD[s.worldId].cats : ['general', 'azerbaijan', 'colors', 'time'];
    return { qs: pickQuestions({ profile: p, cats, n: 8, d, rng, filter: s.kind === 'stage' ? WORLD[s.worldId].filter : undefined }), timer: 0, tf: 1, seed };
  }
  if (s.kind === 'category') return { qs: pickQuestions({ profile: p, cats: [s.cat], n: nByAge, rng }), timer: 0, tf: 0, seed };
  if (s.kind === 'daily') {
    const cats: Category[] = s.part === 'logic' ? ['logic'] : s.part === 'math' ? ['math'] : ['general', 'azerbaijan', 'colors', 'time', 'language', 'it'];
    return { qs: pickQuestions({ profile: p, cats, n: 5, rng }), timer: 0, tf: 0, seed };
  }
  if (s.kind === 'weekly') {
    // Eyni yaş qrupundakı hər kəs eyni sualları alır (ədalətli yarış)
    const ws = hashStr(weekKey() + ':' + g);
    const wr = mulberry32(ws);
    const qs = pickQuestions({ profile: { age: p.age, seen: {} }, cats: ['general', 'azerbaijan', 'math', 'logic', 'colors', 'time', 'language', 'it'], n: 10, rng: wr, genShare: 0.2 });
    return { qs, timer: [30, 25, 20, 20][groupIndex(g)], tf: 0, seed: ws };
  }
  if (s.kind === 'stage') {
    const w = WORLD[s.worldId];
    const def = stagesOf(w)[s.idx];
    const n = def.kind === 'game' ? 6 : def.n;
    return { qs: pickQuestions({ profile: p, cats: w.cats, n, d, rng, filter: w.filter }), timer: def.kind === 'boss' ? [0, 30, 25, 20][groupIndex(g)] : 0, tf: def.kind === 'boss' ? 0.3 : 0, seed };
  }
  if (s.kind === 'country') {
    // pasport möhürü: yalnız bu ölkəyə aid və uşağın yaşına uyğun suallar
    const { own, extra } = countryPool(LIVE, s.id, g);
    const qs = shuffle(rng, own).slice(0, COUNTRY_QUIZ);
    if (qs.length < COUNTRY_QUIZ) qs.push(...shuffle(rng, extra).sort((a, b) => a.d - b.d).slice(0, COUNTRY_QUIZ - qs.length));
    return { qs: shuffle(rng, qs), timer: 0, tf: 0, seed };
  }
  if (s.kind === 'school') {
    const qs = buildSchool(s, p, rng);
    const mode = s.mode ?? 'practice';
    return { qs, timer: 0, tf: 0, seed, exam: mode === 'exam' ? { sec: examSeconds(s.grade, qs.length) } : mode === 'test' || mode === 'mixed' ? { sec: 0 } : undefined };
  }
  if (s.kind === 'mode' && s.mode === 'review') return { qs: reviewQuestions(p, rng, s.sub), timer: 0, tf: 0, seed };
  if (s.kind === 'mode') {
    const cats: Category[] = s.cat ? [s.cat] : CATEGORIES;
    const timerByAge = [30, 25, 20, 20][groupIndex(g)];
    if (s.mode === 'learn') return { qs: pickQuestions({ profile: p, cats, n: 8, rng, reviewShare: 0.4 }), timer: 0, tf: 0, seed };
    if (s.mode === 'quick') return { qs: pickQuestions({ profile: p, cats, n: s.n ?? 10, rng }), timer: 0, tf: 0, seed };
    if (s.mode === 'challenge') return { qs: pickQuestions({ profile: p, cats, n: 10, d, rng, reviewShare: 0 }), timer: timerByAge, tf: 0, seed };
    // sağ qalma: asandan çətinə doğru, ilk səhvə qədər
    const qs = pickQuestions({ profile: p, cats, n: 40, rng, reviewShare: 0 }).sort((a, b) => a.d - b.d);
    return { qs, timer: timerByAge, tf: 0, seed };
  }
  return { qs: pickQuestions({ profile: p, cats: ['general'], n: 6, rng }), timer: 0, tf: 0, seed };
}

/** Səhvlərimdən öyrənirəm: mənimsənilməmiş səhvlər + onlara oxşar yeni suallar */
export function reviewQuestions(p: Profile, rng: () => number, sub?: string): Question[] {
  const g = ageGroupOf(p.age);
  const open = Object.entries(p.mistakes ?? {}).filter(([, m]) => m.r < 2 && (!sub || m.sub === sub)).sort((a, b) => b[1].w - a[1].w);
  const out: Question[] = [];
  const used = new Set<string>();
  for (const [id, m] of open) {
    if (out.length >= 8) break;
    if (m.gen) {
      // avtomatik sual: eyni mövzudan yeni sual yaradılır
      const q = TOPIC_BY_ID[m.sub] ? schoolQuestion(m.sub, rng) : generate(m.cat as Category, rng, 2, g);
      if (q) out.push(q);
      continue;
    }
    const q = BANK_BY_ID[id];
    if (q && !used.has(q.id)) {
      out.push(q);
      used.add(q.id);
      // oxşar yeni sual (eyni alt mövzu)
      const sim = LIVE.find((x) => x.sub === q.sub && x.ages.includes(g) && !used.has(x.id) && !p.mistakes[x.id]);
      if (sim && out.length < 8) {
        out.push(sim);
        used.add(sim.id);
      }
    }
  }
  return out;
}

export function sessionTitle(s: Session, t: (k: StrKey, p?: Record<string, string | number>) => string, L: (o: any) => string): string {
  if (s.kind === 'category') return t(('cat_' + s.cat) as StrKey);
  if (s.kind === 'daily') return t('dailyTask');
  if (s.kind === 'weekly') return t('weeklyQuiz');
  if (s.kind === 'free') return t(gameTitleKey(s.game));
  if (s.kind === 'school') {
    const subj = SUBJECT_BY_ID[s.subject];
    const head = s.mode === 'mixed' ? t('sm_mixed') : subj ? L(subj.name) : '';
    const tp = s.topic && TOPIC_BY_ID[s.topic] ? L(TOPIC_BY_ID[s.topic].name) : s.topicIdx != null && subj?.topics[s.topicIdx] ? L(subj.topics[s.topicIdx].name) : '';
    const mode = s.mode === 'test' && tp ? t('sm_topictest') : s.mode && s.mode !== 'practice' && s.mode !== 'mixed' ? t(('sm_' + s.mode) as StrKey) : '';
    return [head, tp || t('gradeN', { n: s.grade }), mode].filter(Boolean).join(' · ');
  }
  if (s.kind === 'country') return `${TRAVEL_BY_ID[s.id]?.flag ?? ''} ${L(TRAVEL_BY_ID[s.id]?.name ?? s.id)}`;
  if (s.kind === 'mode') return t(('mode_' + s.mode) as StrKey) + (s.cat ? ' · ' + t(('cat_' + s.cat) as StrKey) : s.n ? ' · ' + t('nQuestions', { n: s.n }) : '');
  const def = stagesOf(WORLD[s.worldId])[s.idx];
  return `${L(WORLD[s.worldId].name)} · ${def.kind === 'boss' ? t('boss') : t('stage', { n: s.idx + 1 })}`;
}

/** Nəticəni qeyd edir (mükafatlar idempotentdir) və nəticə ekranını açır */
function useFinish() {
  const { replace, stage, award, updateProfile, setData, t, pushToast } = useStore();
  const p = useProfile();
  return (s: Session, ok: number, n: number, score: number, sec: number, from?: { xp: number; coins: number }) => {
    const ref = s.kind === 'category' ? s.cat : s.kind === 'stage' ? s.worldId : s.kind === 'free' ? s.game : s.kind === 'daily' ? s.part : s.kind === 'mode' ? s.mode : s.kind === 'country' ? s.id : s.kind === 'school' ? (s.topic ?? s.subject) : 'weekly';
    updateProfile((x) => ({
      ...x,
      stats: { ...x.stats, games: x.stats.games + 1 },
      log: [...x.log, { at: Date.now(), kind: s.kind === 'school' && s.mode && s.mode !== 'practice' ? `school-${s.mode}` : s.kind, ref, ok, n, sec: Math.round(sec) }].slice(-100),
      records: s.kind === 'mode' && s.mode === 'survival' ? { ...x.records, survival: Math.max(x.records.survival, ok) } : x.records,
    }));
    const today = dateKey();
    if (s.kind === 'country' && score >= 0.6) award(stampKey(s.id), { coins: 10, xp: 20 }, { emoji: '🛂', title: t('stampGot') });
    // çağırış: gündə bir dəfə, nəticə 70%-dən yuxarıdırsa bonus
    if (s.kind === 'mode' && s.mode === 'challenge' && score >= 0.7) award(`challenge:${today}`, { coins: 15, xp: 30 }, { emoji: '⚡', title: t('mode_challenge') });
    if (s.kind === 'mode' && s.mode === 'survival' && ok > p.records.survival && ok >= 3) pushToast({ emoji: '🔥', title: t('newRecord'), sub: String(ok) });
    if (s.kind === 'stage') stage(stagesOf(WORLD[s.worldId])[s.idx].id, starsFromScore(score));
    if (s.kind === 'school') {
      const key = s.topic ?? (s.topicIdx != null ? `${s.subject}#${s.topicIdx}` : s.subject);
      // sınaq imtahanı: 70%+ nəticə — gündə bir dəfə hər fənn üçün
      if (s.mode === 'exam' && score >= 0.7) award(`exam:${s.subject}:${today}`, { coins: 20, xp: 40 }, { emoji: '🎓', title: t('examPassed') });
      // mövzu testi: 80%+ — hər mövzu üçün bir dəfə nişan
      if (s.mode === 'test' && (s.topic || s.topicIdx != null) && score >= 0.8) award(`topicbadge:${key}`, { coins: 15, xp: 30 }, { emoji: '🏅', title: t('topicBadge') });
      // həftəlik hədəf
      const wk = weekActivity(p);
      if (wk.n + n >= WEEK_GOAL.questions) award(`weekgoal:${weekKey()}`, { coins: 25, xp: 50 }, { emoji: '🎯', title: t('weekGoalDone') });
    }
    if (s.kind === 'free') award(`puzzle:${s.game}:${today}`, { coins: 5, xp: 10 });
    if (s.kind === 'daily') {
      updateProfile((x) => ({ ...x, daily: s.part === 'puzzle' ? { ...x.daily, puzzle: true } : { ...x.daily, [s.part]: Math.max(x.daily[s.part], n) } }));
      if (s.part === 'puzzle') award(`puzzle:daily:${today}`, { coins: 5 });
    }
    if (s.kind === 'weekly') {
      const wk = weekKey();
      const total = ok * 100 + Math.max(0, 300 - sec);
      setData((d) => {
        const list = d.weekly[wk] ?? [];
        if (list.some((e) => e.pid === p.id)) return d;
        return { ...d, weekly: { ...d.weekly, [wk]: [...list, { pid: p.id, name: p.name, avatar: p.avatar, group: ageGroupOf(p.age), score: total, ok, n, time: sec, at: Date.now() }] } };
      });
      award(`weekly:${wk}`, { coins: 20, xp: 50 }, { emoji: '🏆', title: t('weeklyQuiz') });
    }
    replace({ name: 'result', session: s, ok, n, score, from });
  };
}

export function QuizHost({ session }: { session: Session }) {
  const { t, L } = useStore();
  const p = useProfile();
  const finish = useFinish();
  const built = useMemo(() => buildQuestions(session, p), [session]);
  const [from] = useState(() => ({ xp: p.xp, coins: p.coins }));
  const isWeekly = session.kind === 'weekly';
  if (!built.qs.length)
    return (
      <Screen>
        <TopBar title={sessionTitle(session, t, L)} />
        <Empty emoji="📭" text={t('emptySession')} />
      </Screen>
    );
  if (built.exam)
    return <ExamRunner title={sessionTitle(session, t, L)} questions={built.qs} totalSec={built.exam.sec} onDone={(r: QuizResult) => finish(session, r.ok, r.n, r.n ? r.ok / r.n : 0, r.sec, from)} />;
  return (
    <QuizRunner
      title={sessionTitle(session, t, L)}
      questions={built.qs}
      timer={built.timer}
      tfShare={built.tf}
      seed={isWeekly ? built.seed : undefined}
      style={(session.kind === 'mode' && (session.mode === 'learn' || session.mode === 'review')) || session.kind === 'school' ? 'learn' : session.kind === 'mode' && session.mode === 'survival' ? 'survival' : 'normal'}
      onDone={(r: QuizResult) => finish(session, r.ok, r.n, r.n ? r.ok / r.n : 0, r.sec, from)}
    />
  );
}

export function GameHost({ session, game }: { session: Session; game: GameId }) {
  const { t, playTime } = useStore();
  const p = useProfile();
  const finish = useFinish();
  const start = useRef(Date.now());
  const level = gameLevel(session, p);
  const [from] = useState(() => ({ xp: p.xp, coins: p.coins }));
  const built = useMemo(() => (QUIZ_GAMES.includes(game) ? buildQuestions(session, p, game) : null), [session, game]);
  const [started, setStarted] = useState(false);
  if (!started)
    return (
      <Screen>
        <TopBar title={t(gameTitleKey(game))} />
        <div className="bk-pop mt-4 rounded-[32px] bg-brand-50 px-6 pb-6 pt-8 text-center">
          <div className="mx-auto grid h-32 w-32 place-items-center rounded-full bg-white shadow-[0_10px_30px_-12px_rgba(104,68,245,.5)]">
            <Emo e={GAME_EMOJI[game]} className="bk-float text-7xl" />
          </div>
          <h2 className="mt-5 text-[26px] font-black leading-tight text-ink">{t(gameTitleKey(game))}</h2>
          {HINT[game] && <p className="mt-2 text-lg font-bold leading-snug text-ink/70">{t(HINT[game]!)}</p>}
          <div className="mt-4 flex justify-center gap-2">
            <Badge tone="brand">{t('levelShort', { n: level })}</Badge>
            {session.kind === 'free' && <Badge tone="amber">+5 🪙 · {t('oncePerDay')}</Badge>}
          </div>
        </div>
        <Btn kind="success" className="mt-5 w-full !py-4 !text-xl" onClick={() => (sfx.tap(), (start.current = Date.now()), setStarted(true))}>
          ▶ {t('play')}
        </Btn>
      </Screen>
    );
  if (built)
    return (
      <QuizRunner
        title={t(gameTitleKey(game))}
        questions={built.qs}
        tfShare={built.tf}
        onDone={(r) => finish(session, r.ok, r.n, r.n ? r.ok / r.n : 0, r.sec, from)}
      />
    );
  const C = COMPONENT[game]!;
  return (
    <Screen>
      <TopBar title={t(gameTitleKey(game))} />
      {HINT[game] && (
        <div className="bk-pop mb-4 flex items-center gap-3 rounded-2xl bg-brand-50 px-4 py-3">
          <span className="text-2xl" aria-hidden>
            💡
          </span>
          <p className="flex-1 font-extrabold leading-snug text-brand-700">{t(HINT[game]!)}</p>
        </div>
      )}
      <C
        level={level}
        onDone={(score) => {
          const sec = (Date.now() - start.current) / 1000;
          playTime(sec);
          sfx.win();
          finish(session, Math.round(score * 10), 10, score, sec, from);
        }}
      />
    </Screen>
  );
}

export function ResultScreen({ session, ok, n, score, from }: { session: Session; ok: number; n: number; score: number; from?: { xp: number; coins: number } }) {
  const { t, replace, reset, back, go, L } = useStore();
  const p = useProfile();
  const stars = starsFromScore(score);
  const msg: StrKey = (['res0', 'res1', 'res2', 'res3'] as StrKey[])[stars];
  const [k] = useState(() => Date.now());
  const isGame = session.kind === 'free' || (session.kind === 'stage' && stagesOf(WORLD[session.worldId])[session.idx].kind === 'game');
  const gameId: GameId | null = session.kind === 'free' ? session.game : session.kind === 'stage' && stagesOf(WORLD[session.worldId])[session.idx].kind === 'game' ? (stagesOf(WORLD[session.worldId])[session.idx] as any).game : null;
  const retry = () => (gameId && isGame ? replace({ name: 'game', session, game: gameId }) : replace({ name: 'quiz', session }));
  const nextStage = session.kind === 'stage' && session.idx + 1 < stagesOf(WORLD[session.worldId]).length && stars > 0 ? session.idx + 1 : null;
  const playNext = () => {
    if (nextStage === null || session.kind !== 'stage') return;
    const s: Session = { kind: 'stage', worldId: session.worldId, idx: nextStage };
    const def = stagesOf(WORLD[session.worldId])[nextStage];
    replace(def.kind === 'game' ? { name: 'game', session: s, game: def.game } : { name: 'quiz', session: s });
  };
  const dXp = from ? Math.max(0, p.xp - from.xp) : 0;
  const dCoins = from ? Math.max(0, p.coins - from.coins) : 0;
  const tone = stars >= 2 ? 'bg-emerald-50' : stars === 1 ? 'bg-amber-50' : 'bg-brand-50';
  return (
    <Screen>
      {stars >= 2 && <Confetti key={k} n={50} />}
      <div className="pt-[calc(env(safe-area-inset-top)+24px)]" />
      <div className={`bk-pop rounded-[32px] px-5 pb-6 pt-4 text-center ${tone}`}>
        <div className="flex justify-center">
          <Mascot size={112} mood={stars >= 2 ? 'cheer' : stars === 1 ? 'happy' : 'think'} />
        </div>
        <div className="text-5xl tracking-widest" aria-label={`${stars}/3`}>
          <Stars n={stars} />
        </div>
        <h2 className="mt-2 text-[26px] font-black leading-tight text-ink">{t(msg)}</h2>
        <p className="mt-1 text-sm font-bold text-muted">{sessionTitle(session, t, L)}</p>
        {!isGame && (
          <p className="mt-3 text-lg font-extrabold text-ink">
            ✓ {ok} · ✗ {Math.max(0, n - ok)}
          </p>
        )}
      </div>
      {/* qazanılanlar — yalnız bu oyunda real əlavə olunanlar */}
      {from && (dXp > 0 || dCoins > 0) && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Card className="bk-pop text-center" >
            <div className="text-2xl font-black text-amber-600">+{dCoins} 🪙</div>
            <div className="text-xs font-bold text-muted">{t('coinsEarned')}</div>
          </Card>
          <Card className="bk-pop text-center">
            <div className="text-2xl font-black text-brand-600">+{dXp} XP</div>
            <div className="text-xs font-bold text-muted">{t('xpEarned')}</div>
          </Card>
        </div>
      )}
      <div className="mt-5 grid gap-3">
        {nextStage !== null && (
          <Btn kind="success" onClick={playNext}>
            {t('continue')} →
          </Btn>
        )}
        {session.kind !== 'weekly' && (
          <Btn kind={nextStage !== null ? 'ghost' : 'primary'} onClick={retry}>
            ↻ {t('retry')}
          </Btn>
        )}
        {session.kind === 'free' && (
          <Btn kind="ghost" onClick={() => (reset({ name: 'home' }), go({ name: 'gameshub' }))}>
            🎮 {t('otherGame')}
          </Btn>
        )}
        {session.kind === 'country' && (
          <Btn kind="ghost" onClick={back}>
            🌍 {t('passport')}
          </Btn>
        )}
        <Btn kind="ghost" onClick={session.kind === 'stage' || session.kind === 'daily' || session.kind === 'weekly' ? back : () => reset({ name: 'home' })}>
          {session.kind === 'stage' ? '🗺️ ' + t('adventure') : session.kind === 'daily' ? '📅 ' + t('dailyTask') : session.kind === 'weekly' ? '🏆 ' + t('winners') : '🏠 ' + t('home')}
        </Btn>
      </div>
    </Screen>
  );
}
