import { useState } from 'react';
import { useProfile, useStore } from '../lib/store';
import { SUBJECTS, ageOfGrade, gradeOfAge, type Subject } from '../data/curriculum';
import { LIVE } from '../engine/select';
import { TOPIC_BY_ID } from '../engine/school';
import { ageGroupOf } from '../lib/types';
import { subName } from '../data/subnames';
import { Badge, Btn, Card, Empty, IconTile, Progress, Screen, TopBar } from '../components/ui';
import { Sheet } from '../components/Sheet';
import type { StrKey } from '../i18n/strings';

/** Real mövcud sual sayı (fənn + sinif): mövcud baza + hazır məktəb mövzuları */
export function subjectCount(s: Subject, grade: number) {
  const g = ageGroupOf(ageOfGrade(grade));
  const bank = LIVE.filter((q) => s.subs.includes(q.sub) && q.ages.includes(g)).length;
  const gens = s.topics.filter((x) => x.gen && grade >= x.g[0] && grade <= x.g[1]).length;
  return { bank, gens };
}

/* ---------------- Məktəbli dünyası ---------------- */
export function SchoolScreen() {
  const { t, L, go } = useStore();
  const p = useProfile();
  const [grade, setGrade] = useState(gradeOfAge(p.age));
  const [open, setOpen] = useState<Subject | null>(null);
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
      <div className="space-y-3">
        {SUBJECTS.map((s) => {
          const c = subjectCount(s, grade);
          const ready = c.bank > 0 || c.gens > 0;
          return (
            <Card key={s.id} onClick={() => setOpen(s)} className="flex items-center gap-4">
              <IconTile emoji={s.emoji} tint={ready ? 'bg-brand-50' : 'bg-page'} />
              <span className="min-w-0 flex-1">
                <span className="block font-black text-ink">{L(s.name)}</span>
                <span className="mt-0.5 block text-sm font-bold text-muted">
                  {c.gens > 0 && `${t('topicsReady', { n: c.gens })} · `}
                  {c.bank > 0 ? t('nQuestions', { n: c.bank }) : c.gens ? '' : t('comingSoon')}
                </span>
              </span>
              <span className="text-2xl text-slate-300">›</span>
            </Card>
          );
        })}
      </div>
      <p className="mt-4 px-2 text-center text-xs font-bold text-muted">{t('schoolNote')}</p>
      {open && (
        <Sheet onClose={() => setOpen(null)}>
          <h3 className="text-center text-2xl font-black text-ink">
            {open.emoji} {L(open.name)} · {t('gradeN', { n: grade })}
          </h3>
          <p className="mt-1 text-center text-sm font-bold text-muted">{t('targetLine', { n: open.target })}</p>
          {(() => {
            const all = LIVE.filter((q) => open.subs.includes(q.sub));
            const src = all.filter((q) => q.check === 'source').length;
            const gens = open.topics.filter((x) => x.gen).length;
            return (
              <p className="mt-2 rounded-2xl bg-page px-3 py-2 text-center text-xs font-bold leading-snug text-muted">
                {t('verifyLine', { all: all.length, src, team: all.length - src })}
                {gens > 0 && <> · {t('computedLine', { n: gens })}</>}
              </p>
            );
          })()}
          <div className="mt-4 max-h-[50vh] space-y-2 overflow-y-auto">
            {open.topics.map((tp, k) => {
              const inGrade = grade >= tp.g[0] && grade <= tp.g[1];
              const playable = !!tp.gen && !!TOPIC_BY_ID[tp.gen];
              return (
                <button
                  key={k}
                  disabled={!playable}
                  onClick={() => (setOpen(null), go({ name: 'quiz', session: { kind: 'school', subject: open.id, grade: TOPIC_BY_ID[tp.gen!].grade, topic: tp.gen } }))}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ${inGrade ? 'bg-brand-50' : 'bg-page'} ${playable ? 'bk-press' : ''}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-black leading-tight text-ink">{L(tp.name)}</span>
                    <span className="text-xs font-bold text-muted">{t('gradeRange', { a: tp.g[0], b: tp.g[1] })}</span>
                  </span>
                  {playable ? <Badge tone="green">▶ {t('practice')}</Badge> : <Badge tone="amber">{t('planned')}</Badge>}
                </button>
              );
            })}
          </div>
          {subjectCount(open, grade).bank > 0 && (
            <Btn className="mt-4 w-full" onClick={() => (setOpen(null), go({ name: 'quiz', session: { kind: 'school', subject: open.id, grade } }))}>
              📝 {t('subjectQuiz', { n: subjectCount(open, grade).bank })}
            </Btn>
          )}
        </Sheet>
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
