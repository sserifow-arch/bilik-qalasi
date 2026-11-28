import { useMemo, useState, type ReactNode } from 'react';
import { useProfile, useStore } from '../lib/store';
import { SUBJECTS, SUBJECT_BY_ID, gradeOfAge, type Subject } from '../data/curriculum';
import { MODE_SIZE, SIMPLE, WEEK_GOAL, examSeconds, gradePool, lessonCards, lessonDepth, masteredTopic, modeAvailable, subjectMistakes, subjectPool, subjectProgress, topicPool, topicProgress, topicReady, weekActivity, type SchoolMode } from '../engine/schoolbank';
import { subName } from '../data/subnames';
import { Badge, Btn, Card, Empty, IconTile, Progress, Screen, TopBar } from '../components/ui';
import type { StrKey } from '../i18n/strings';

/** Real mövcud sual sayı (fənn + sinif): mövcud baza + hazır məktəb mövzuları */
export function subjectCount(s: Subject, grade: number) {
  const bank = gradePool(s, grade).length;
  const gens = s.topics.filter((x) => x.gen && grade >= x.g[0] && grade <= x.g[1]).length;
  return { bank, gens };
}

// seçilmiş sinif ekranlar arasında yadda qalır (yalnız yaddaşda)
let lastGrade: number | null = null;
function useGradeLabel() {
  const { t } = useStore();
  return (g: [number, number]) => (g[0] === g[1] ? t('gradeN', { n: g[0] }) : t('gradeRange', { a: g[0], b: g[1] }));
}
const pctOf = (x: { n: number; ok: number }) => (x.n ? Math.round((x.ok / x.n) * 100) : 0);

/* ---------------- Məktəbli dünyası ---------------- */
export function SchoolScreen() {
  const { t, L, go } = useStore();
  const p = useProfile();
  const [grade, setGradeS] = useState(lastGrade ?? gradeOfAge(p.age));
  const setGrade = (g: number) => ((lastGrade = g), setGradeS(g));
  const wk = weekActivity(p);
  const openAll = Object.values(p.mistakes ?? {}).filter((m) => m.r < 2).length;
  return (
    <Screen>
      <TopBar title={t('school')} />
      <p className="mb-2 px-1 text-sm font-black uppercase tracking-wide text-muted">{t('grade')}</p>
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => (
          <button key={g} aria-pressed={grade === g} onClick={() => setGrade(g)} className={`bk-press h-12 min-w-12 shrink-0 rounded-2xl px-3 text-lg font-black ${grade === g ? 'bg-brand-600 text-white' : 'bk-surface text-ink'}`}>
            {g}
          </button>
        ))}
      </div>

      {/* Həftəlik hədəf — real cavab sayına görə */}
      <Card className="mb-3">
        <div className="flex items-center gap-3">
          <IconTile emoji="🎯" tint="bg-amber-50" />
          <span className="min-w-0 flex-1">
            <span className="block font-black text-ink">{t('weekGoal')}</span>
            <span className="block text-sm font-bold text-muted">{t('weekGoalLine', { n: wk.n, g: WEEK_GOAL.questions, d: wk.days, gd: WEEK_GOAL.days })}</span>
          </span>
          {wk.n >= WEEK_GOAL.questions && <Badge tone="green">✓</Badge>}
        </div>
        <Progress value={Math.min(1, wk.n / WEEK_GOAL.questions)} className="mt-3" color="bg-amber-400" />
        <div className="mt-3 flex items-end gap-1.5" aria-hidden>
          {wk.perDay.map((d) => (
            <span key={d.key} className="flex flex-1 flex-col items-center gap-1">
              <span className={`w-full rounded-md ${d.n ? 'bg-brand-500' : 'bg-brand-100'}`} style={{ height: `${6 + Math.min(30, d.n)}px` }} />
            </span>
          ))}
        </div>
      </Card>

      <div className="mb-5 grid grid-cols-2 gap-3">
        <Card onClick={() => go({ name: 'quiz', session: { kind: 'school', subject: 'all', grade, mode: 'mixed' } })} className="!p-4">
          <div className="text-3xl">🎲</div>
          <div className="mt-1 font-black leading-tight text-ink">{t('sm_mixed')}</div>
          <div className="text-xs font-bold text-muted">{t('mixedSub', { n: MODE_SIZE.mixed })}</div>
        </Card>
        <Card onClick={() => go({ name: 'mistakes' })} className="!p-4">
          <div className="text-3xl">🔁</div>
          <div className="mt-1 font-black leading-tight text-ink">{t('mistakesShort')}</div>
          <div className="text-xs font-bold text-muted">{openAll ? t('mistakesSub', { n: openAll }) : t('noMistakesShort')}</div>
        </Card>
      </div>

      <h2 className="mb-2 px-1 text-lg font-black text-ink">{t('subjectsN', { n: grade })}</h2>
      <div className="space-y-3">
        {SUBJECTS.map((s) => {
          const c = subjectCount(s, grade);
          const ready = c.bank > 0 || c.gens > 0;
          const pr = subjectProgress(p, s);
          const topicsHere = s.topics.filter((x) => grade >= x.g[0] && grade <= x.g[1]);
          return (
            <Card key={s.id} onClick={() => go({ name: 'subject', id: s.id, grade })} className="!py-3">
              <div className="flex items-center gap-4">
                <IconTile emoji={s.emoji} tint={ready ? 'bg-brand-50' : 'bg-page'} />
                <span className="min-w-0 flex-1">
                  <span className="block font-black text-ink">{L(s.name)}</span>
                  <span className="mt-0.5 block text-sm font-bold text-muted">
                    {ready ? [topicsHere.length ? t('nTopics', { n: topicsHere.length }) : '', c.bank ? t('nQuestions', { n: c.bank }) : c.gens ? t('computedShort') : ''].filter(Boolean).join(' · ') : t('comingSoon')}
                  </span>
                </span>
                <span className="text-2xl text-slate-300">›</span>
              </div>
              {pr.n > 0 && (
                <div className="mt-2 flex items-center gap-2 pl-[72px]">
                  <Progress value={pr.ok / pr.n} className="flex-1" color={pctOf(pr) >= 80 ? 'bg-emerald-500' : pctOf(pr) >= 50 ? 'bg-brand-500' : 'bg-amber-400'} />
                  <span className="text-xs font-black text-muted">{t('solvedPct', { n: pr.n, p: pctOf(pr) })}</span>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <p className="mt-4 px-2 text-center text-xs font-bold text-muted">{t('schoolNote')}</p>
    </Screen>
  );
}

/* ---------------- Fənn ekranı ---------------- */
const MODES: { m: SchoolMode; emoji: string; tint: string }[] = [
  { m: 'practice', emoji: '✏️', tint: 'bg-emerald-50' },
  { m: 'test', emoji: '📝', tint: 'bg-sky-50' },
  { m: 'exam', emoji: '⏱️', tint: 'bg-brand-50' },
  { m: 'hard', emoji: '🧗', tint: 'bg-rose-50' },
  { m: 'review', emoji: '🔁', tint: 'bg-amber-50' },
];

export function SubjectScreen({ id, grade: g0 }: { id: string; grade: number }) {
  const { t, L, go } = useStore();
  const gradeLabel = useGradeLabel();
  const p = useProfile();
  const s = SUBJECT_BY_ID[id];
  const [grade, setGradeS] = useState(g0);
  const setGrade = (g: number) => ((lastGrade = g), setGradeS(g));
  if (!s) return <Screen><TopBar title={t('school')} /><Empty emoji="📭" text={t('emptySession')} /></Screen>;
  const pr = subjectProgress(p, s);
  const mist = subjectMistakes(p, s).length;
  const all = subjectPool(s);
  const src = all.filter((q) => q.check === 'source').length;
  const gens = s.topics.filter((x) => x.gen).length;
  const sub = (m: SchoolMode) =>
    m === 'exam' ? t('sm_exam_sub', { n: MODE_SIZE.exam, m: Math.round(examSeconds(grade, MODE_SIZE.exam) / 60) }) : m === 'review' ? (mist ? t('mistakesSub', { n: mist }) : t('noMistakesShort')) : t(('sm_' + m + '_sub') as StrKey, { n: MODE_SIZE[m] });
  const ordered = [...s.topics.map((tp, k) => ({ tp, k }))].sort((a, b) => Number(!(grade >= a.tp.g[0] && grade <= a.tp.g[1])) - Number(!(grade >= b.tp.g[0] && grade <= b.tp.g[1])));
  return (
    <Screen>
      <TopBar title={`${s.emoji} ${L(s.name)}`} />
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1" aria-label={t('grade')}>
        {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => (
          <button key={g} aria-pressed={grade === g} onClick={() => setGrade(g)} className={`bk-press h-10 min-w-10 shrink-0 rounded-xl px-2 text-base font-black ${grade === g ? 'bg-brand-600 text-white' : 'bk-surface text-ink'}`}>
            {g}
          </button>
        ))}
      </div>
      <Card>
        <div className="flex items-center justify-between">
          <span className="font-black text-ink">{t('gradeN', { n: grade })}</span>
          <Badge tone="brand">{t('myProgress')}</Badge>
        </div>
        {pr.n ? (
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Mini v={pr.n} label={t('solved')} tone="text-brand-700" />
            <Mini v={`${pctOf(pr)}%`} label={t('accuracy')} tone={pctOf(pr) >= 70 ? 'text-emerald-600' : 'text-amber-600'} />
            <Mini v={mist} label={t('toReview')} tone="text-rose-500" />
          </div>
        ) : (
          <p className="mt-2 text-sm font-bold text-muted">{t('noAnswersYet')}</p>
        )}
      </Card>

      <h2 className="mb-2 mt-5 px-1 text-lg font-black text-ink">{t('practiceAndTests')}</h2>
      <div className="grid grid-cols-2 gap-3">
        {MODES.map(({ m, emoji, tint }) => {
          const ok = modeAvailable(s, grade, m, p);
          return (
            <Card key={m} disabled={!ok} onClick={ok ? () => go({ name: 'quiz', session: { kind: 'school', subject: s.id, grade, mode: m } }) : undefined} className={`!p-4 ${ok ? '' : 'opacity-50'}`}>
              <IconTile emoji={emoji} tint={tint} size="sm" />
              <div className="mt-2 font-black leading-tight text-ink">{t(('sm_' + m) as StrKey)}</div>
              <div className="text-xs font-bold leading-snug text-muted">{ok ? sub(m) : m === 'review' ? t('noMistakesShort') : t('notEnoughQ')}</div>
            </Card>
          );
        })}
      </div>

      <h2 className="mb-2 mt-6 px-1 text-lg font-black text-ink">{t('topics')}</h2>
      <div className="space-y-2">
        {ordered.map(({ tp, k }) => {
          const inGrade = grade >= tp.g[0] && grade <= tp.g[1];
          const ready = topicReady(s, tp);
          const tpr = topicProgress(p, tp);
          const n = tp.gen ? null : topicPool(s, tp).length;
          return (
            <button
              key={k}
              onClick={() => go({ name: 'topic', id: s.id, grade, idx: k })}
              className={`bk-press flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left ${inGrade ? 'bk-surface' : 'bg-page'}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block font-black leading-tight text-ink">{L(tp.name)}</span>
                <span className="text-xs font-bold text-muted">
                  {gradeLabel(tp.g)}
                  {inGrade && ` · ${t('yourGrade')}`}
                  {n ? ` · ${t('nQuestions', { n })}` : ''}
                  {tpr && tpr.n > 0 && ` · ${t('solvedPct', { n: tpr.n, p: pctOf(tpr) })}`}
                </span>
              </span>
              {masteredTopic(tpr) ? <Badge tone="green">🏅 {t('mastered')}</Badge> : ready ? <Badge tone="sky">📖 {t('learn')}</Badge> : <Badge tone="amber">{t('planned')}</Badge>}
            </button>
          );
        })}
      </div>
      <p className="mt-4 rounded-2xl bg-page px-3 py-2 text-center text-xs font-bold leading-snug text-muted">
        {t('verifyLine', { all: all.length, src, team: all.length - src })}
        {gens > 0 && <> · {t('computedLine', { n: gens })}</>}
      </p>
      <p className="mt-2 text-center text-xs font-bold text-muted">{t('targetLine', { n: s.target })}</p>
    </Screen>
  );
}

/* ---------------- Mövzu: öyrən → nümunə → addım-addım → məşq → test ---------------- */
export function TopicScreen({ id, grade, idx }: { id: string; grade: number; idx: number }) {
  const { t, L, go } = useStore();
  const gradeLabel = useGradeLabel();
  const p = useProfile();
  const s = SUBJECT_BY_ID[id];
  const tp = s?.topics[idx];
  const [variant, setVariant] = useState(0);
  const seed = useMemo(() => Date.now() % 100000, []);
  if (!s || !tp) return <Screen><TopBar title={t('school')} /><Empty emoji="📭" text={t('emptySession')} /></Screen>;
  const ready = topicReady(s, tp);
  const depth = lessonDepth(s, tp);
  const full = tp.gen ? null : lessonCards(s, tp, seed, 999);
  const cards = tp.gen ? lessonCards(s, tp, seed + variant * 7919, 3) : full!.slice((variant * 3) % Math.max(1, full!.length), ((variant * 3) % Math.max(1, full!.length)) + 3);
  const canMore = tp.gen ? true : depth > 3;
  const theory = cards.find((c) => c.rule)?.rule;
  const stepCard = cards.find((c) => c.steps && c.steps.length) ?? cards[0];
  const tpr = topicProgress(p, tp);
  const session = (mode: SchoolMode) => ({ kind: 'school' as const, subject: s.id, grade: tp.gen ? Math.max(tp.g[0], Math.min(grade, tp.g[1])) : grade, mode, ...(tp.gen ? { topic: tp.gen } : { topicIdx: idx }) });
  const Step = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
    <Card className="mt-3">
      <div className="mb-2 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-600 text-sm font-black text-white">{n}</span>
        <h3 className="font-black text-ink">{title}</h3>
      </div>
      {children}
    </Card>
  );
  return (
    <Screen>
      <TopBar title={L(tp.name)} />
      <div className="mb-3 flex flex-wrap items-center gap-2 px-1">
        <Badge tone="brand">
          {s.emoji} {L(s.name)}
        </Badge>
        <Badge tone="sky">{gradeLabel(tp.g)}</Badge>
        {tp.gen && <Badge tone="green">{t('computedBadge')}</Badge>}
        {masteredTopic(tpr) && <Badge tone="green">🏅 {t('mastered')}</Badge>}
      </div>
      {tpr && tpr.n > 0 && (
        <Card className="!py-3">
          <div className="flex items-center gap-2 text-sm font-black text-ink">
            <span className="flex-1">{t('solvedPct', { n: tpr.n, p: pctOf(tpr) })}</span>
            <span className="text-muted">{t('masteryGoal')}</span>
          </div>
          <Progress value={Math.min(1, tpr.n / 8) * Math.min(1, tpr.ok / Math.max(1, tpr.n) / 0.8)} className="mt-2" color="bg-emerald-500" />
        </Card>
      )}
      {!ready || !cards.length ? (
        <div className="mt-4">
          <Empty emoji="🛠️" text={t('topicNotReady')} />
        </div>
      ) : (
        <>
          <Step n={1} title={t('lessonTheory')}>
            {theory ? <p className="font-bold leading-snug text-ink">{L(theory)}</p> : <p className="font-bold leading-snug text-ink">{L(cards[0].e)}</p>}
            {variant > 0 && tp.gen && SIMPLE[tp.gen] && (
              <div className="mt-3 rounded-2xl bg-amber-50 p-3">
                <div className="text-xs font-black uppercase tracking-wide text-amber-700">💡 {t('simpler')}</div>
                <p className="mt-1 font-bold leading-snug text-ink">{L(SIMPLE[tp.gen])}</p>
              </div>
            )}
          </Step>
          <Step n={2} title={t('lessonExamples')}>
            <ul className="space-y-2">
              {cards.map((c, k) => (
                // eyni nümunə təkrar göstərilmir
                <li key={k} className="rounded-2xl bg-page p-3">
                  <p className="font-extrabold leading-snug text-ink">{L(c.q)}</p>
                  <p className="mt-1 text-sm font-black text-emerald-700">→ {L(c.answer)}</p>
                  {c.example && (k === 0 || L(c.example) !== L(cards[k - 1].example ?? c.q)) && <p className="mt-1 text-sm font-bold text-muted">✏️ {L(c.example)}</p>}
                </li>
              ))}
            </ul>
          </Step>
          <Step n={3} title={t('lessonSteps')}>
            <p className="font-extrabold leading-snug text-ink">{L(stepCard.q)}</p>
            {stepCard.steps && stepCard.steps.length ? (
              <ol className="mt-2 space-y-1.5">
                {stepCard.steps.map((x, k) => (
                  <li key={k} className="flex gap-2 font-bold text-ink">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-black text-brand-700">{k + 1}</span>
                    <span className="leading-snug">{L(x)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-2 font-bold leading-snug text-ink">{L(stepCard.e)}</p>
            )}
            <p className="mt-2 text-sm font-black text-emerald-700">
              {t('rightAnswer')}: {L(stepCard.answer)}
            </p>
          </Step>
          <Btn kind="ghost" className="mt-3 w-full" disabled={!canMore} onClick={() => (setVariant((v) => v + 1), window.scrollTo({ top: 0, behavior: 'smooth' }))}>
            🔄 {canMore ? t('explainAgain') : t('noMoreExplain')}
          </Btn>
          <Step n={4} title={t('lessonPractice')}>
            <p className="mb-3 text-sm font-bold text-muted">{t('lessonPracticeSub')}</p>
            <Btn kind="success" className="w-full" onClick={() => go({ name: 'quiz', session: session('practice') })}>
              ✏️ {t('sm_practice')}
            </Btn>
          </Step>
          <Step n={5} title={t('lessonTest')}>
            <p className="mb-3 text-sm font-bold text-muted">{t('lessonTestSub')}</p>
            <Btn className="w-full" onClick={() => go({ name: 'quiz', session: session('test') })}>
              📝 {t('topicTest')}
            </Btn>
          </Step>
        </>
      )}
    </Screen>
  );
}

/* ---------------- Səhvlərimdən öyrənirəm ---------------- */
export function MistakesScreen() {
  const { t, L, go } = useStore();
  const p = useProfile();
  const all = Object.values(p.mistakes ?? {});
  const openM = all.filter((m) => m.r < 2);
  const mastered = all.filter((m) => m.r >= 2);
  const reviews = p.log.filter((a) => a.kind === 'mode' && a.ref === 'review');
  const rOk = reviews.reduce((s, a) => s + a.ok, 0), rN = reviews.reduce((s, a) => s + a.n, 0);
  const bySub = new Map<string, number>();
  for (const m of openM) bySub.set(m.sub, (bySub.get(m.sub) ?? 0) + m.w);
  const topics = [...bySub.entries()].sort((a, b) => b[1] - a[1]);
  return (
    <Screen>
      <TopBar title={t('mistakesTitle')} />
      <Card>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Mini v={openM.length} label={t('toReview')} tone="text-amber-600" />
          <Mini v={mastered.length} label={t('mastered')} tone="text-emerald-600" />
          <Mini v={rN ? `${Math.round((rOk / rN) * 100)}%` : '—'} label={t('reviewAccuracy')} tone="text-brand-700" />
        </div>
        <p className="mt-3 text-sm font-bold leading-snug text-muted">{t('mistakesIntro')}</p>
      </Card>
      {openM.length ? (
        <>
          <Btn kind="success" className="mt-4 w-full" onClick={() => go({ name: 'quiz', session: { kind: 'mode', mode: 'review' } })}>
            🔁 {t('reviewAll')}
          </Btn>
          <h2 className="mb-2 mt-6 px-1 text-lg font-black text-ink">{t('byTopic')}</h2>
          <div className="space-y-2">
            {topics.map(([sub, w]) => (
              <Card key={sub} onClick={() => go({ name: 'quiz', session: { kind: 'mode', mode: 'review', sub } })} className="flex items-center gap-3 !py-3">
                <span className="min-w-0 flex-1 font-black text-ink">{L(subName(sub))}</span>
                <Badge tone="amber">✗ {w}</Badge>
                <span className="text-xl text-slate-300">›</span>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-4">
          <Empty emoji="🌟" text={all.length ? t('allMastered') : t('noMistakes')} />
        </div>
      )}
      {reviews.length > 0 && <p className="mt-4 px-2 text-center text-xs font-bold text-muted">{t('reviewHistory', { n: reviews.length, ok: rOk, all: rN })}</p>}
    </Screen>
  );
}

function Mini({ v, label, tone }: { v: number | string; label: string; tone: string }) {
  return (
    <div className="rounded-2xl bg-page py-2">
      <div className={`text-2xl font-black ${tone}`}>{v}</div>
      <div className="text-xs font-bold leading-tight text-muted">{label}</div>
    </div>
  );
}

/* ---------------- Öyrənmə statistikası ---------------- */
export function LearnStatsScreen() {
  const { t, L, go } = useStore();
  const p = useProfile();
  const s = p.stats;
  const subs = Object.entries(s.bySub ?? {}).map(([k, v]) => ({ k, n: v.n, r: v.n ? v.ok / v.n : 0 })).sort((a, b) => b.n - a.n);
  const mastered = subs.filter((x) => x.n >= 5 && x.r >= 0.8);
  const needs = subs.filter((x) => x.n >= 3 && x.r < 0.6);
  const mins = Math.round(s.timeSec / 60);
  return (
    <Screen>
      <TopBar title={t('learnStats')} />
      <div className="grid grid-cols-2 gap-3">
        <Card className="text-center"><div className="text-2xl font-black text-ink">{s.answered}</div><div className="text-xs font-bold text-muted">{t('answered')}</div></Card>
        <Card className="text-center"><div className="text-2xl font-black text-emerald-600">{s.answered ? Math.round((s.correct / s.answered) * 100) : 0}%</div><div className="text-xs font-bold text-muted">{t('accuracy')}</div></Card>
        <Card className="text-center"><div className="text-2xl font-black text-rose-500">{s.answered - s.correct}</div><div className="text-xs font-bold text-muted">{t('wrongAnswers')}</div></Card>
        <Card className="text-center"><div className="text-2xl font-black text-brand-700">{mins} {t('minShort')}</div><div className="text-xs font-bold text-muted">{t('totalTime')}</div></Card>
      </div>
      <h2 className="mb-2 mt-6 px-1 text-lg font-black text-ink">✅ {t('masteredTopics')}</h2>
      {mastered.length ? (
        <div className="flex flex-wrap gap-2">{mastered.map((x) => <Badge key={x.k} tone="green">{L(subName(x.k))} · {Math.round(x.r * 100)}%</Badge>)}</div>
      ) : (
        <p className="px-1 font-bold text-muted">{t('masteredEmpty')}</p>
      )}
      <h2 className="mb-2 mt-6 px-1 text-lg font-black text-ink">🔁 {t('needsReview')}</h2>
      {needs.length ? (
        <div className="space-y-2">
          {needs.map((x) => (
            <Card key={x.k} onClick={() => go({ name: 'mistakes' })} className="flex items-center gap-3 !py-3">
              <span className="flex-1 font-black text-ink">{L(subName(x.k))}</span>
              <Badge tone="amber">{Math.round(x.r * 100)}%</Badge>
            </Card>
          ))}
        </div>
      ) : (
        <p className="px-1 font-bold text-muted">{t('needsEmpty')}</p>
      )}
      <h2 className="mb-2 mt-6 px-1 text-lg font-black text-ink">📈 {t('topicProgress')}</h2>
      {subs.length ? (
        <Card className="space-y-3">
          {subs.slice(0, 20).map((x) => (
            <div key={x.k}>
              <div className="flex justify-between text-sm font-black text-ink">
                <span>{L(subName(x.k))}</span>
                <span className="text-muted">{Math.round(x.r * 100)}% · {x.n}</span>
              </div>
              <Progress value={x.r} className="mt-1 h-2" color={x.r >= 0.8 ? 'bg-emerald-500' : x.r >= 0.6 ? 'bg-amber-400' : 'bg-rose-400'} />
            </div>
          ))}
        </Card>
      ) : (
        <Empty emoji="📊" text={t('noDataYet')} />
      )}
      <p className="mt-4 px-2 text-center text-xs font-bold text-muted">{t('statsNote')}</p>
    </Screen>
  );
}
