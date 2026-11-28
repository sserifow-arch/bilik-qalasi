import { useEffect, useMemo, useRef, useState } from 'react';
import type { Question } from '../lib/types';
import { useProfile, useStore } from '../lib/store';
import { optionCount, prepare } from '../engine/select';
import { mulberry32 } from '../lib/util';
import { sfx } from '../lib/sound';
import { Badge, Btn, Card, Screen, TopBar } from './ui';
import { Emo } from './Emo';
import { Explanation } from './Explanation';
import type { QuizResult } from './QuizRunner';

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * İmtahan rejimi: cavablar imtahan bitənə qədər göstərilmir, suallar arasında geri qayıtmaq olar,
 * ümumi vaxt məhdudiyyəti var. Sonda hər sual üzrə cavab, düzgün cavab və izah göstərilir.
 */
export function ExamRunner({ title, questions, totalSec, onDone }: { title: string; questions: Question[]; totalSec: number; onDone: (r: QuizResult) => void }) {
  const { t, L, answer } = useStore();
  const prof = useProfile();
  const items = useMemo(() => {
    const r = mulberry32(Date.now());
    return questions.map((q) => prepare(q, r, optionCount(prof.age)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => items.map(() => null));
  const [left, setLeft] = useState(totalSec);
  const [phase, setPhase] = useState<'run' | 'review'>('run');
  const [warn, setWarn] = useState(false);
  const [onlyWrong, setOnlyWrong] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const spent = useRef<number[]>(items.map(() => 0));
  const since = useRef(Date.now());
  const result = useRef<QuizResult | null>(null);

  // hər sualda keçirilən vaxt
  const track = () => {
    const now = Date.now();
    spent.current[i] += (now - since.current) / 1000;
    since.current = now;
  };

  const finish = () => {
    if (phase !== 'run') return;
    track();
    let ok = 0;
    items.forEach((it, k) => {
      const p = picks[k];
      if (p === null) return; // cavabsız sual statistikaya düşmür
      const good = p === it.correct;
      if (good) ok++;
      answer(it.q, good, Math.max(1, spent.current[k]));
    });
    const sec = Math.round(spent.current.reduce((a, b) => a + b, 0));
    result.current = { ok, n: items.length, sec };
    ok / items.length >= 0.7 ? sfx.win() : sfx.ok();
    setPhase('review');
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (phase !== 'run' || !totalSec) return;
    const id = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [phase, totalSec]);
  useEffect(() => {
    if (totalSec && left === 0 && phase === 'run') finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const go = (k: number) => {
    track();
    setWarn(false);
    setI(k);
  };
  const unanswered = picks.filter((x) => x === null).length;

  if (phase === 'review' && result.current) {
    const r = result.current;
    const pct = Math.round((r.ok / r.n) * 100);
    const rows = items.map((it, k) => ({ it, k, p: picks[k] })).filter((x) => !onlyWrong || x.p !== x.it.correct);
    return (
      <Screen>
        <TopBar title={title} />
        <Card className="text-center">
          <div className="text-5xl">{pct >= 70 ? '🎓' : pct >= 40 ? '📘' : '🌱'}</div>
          <div className="mt-2 text-3xl font-black text-ink">{t('examScore', { ok: r.ok, n: r.n })}</div>
          <div className="mt-1 font-bold text-muted">
            {pct}% · ⏱ {mmss(r.sec)}
            {unanswered > 0 && ` · ${t('examSkipped', { n: unanswered })}`}
          </div>
          <p className="mt-3 rounded-2xl bg-page px-3 py-2 text-sm font-bold text-ink">{pct >= 70 ? t('examGood') : t('examStudy')}</p>
        </Card>
        <div className="mt-4 flex items-center justify-between px-1">
          <h3 className="font-black text-ink">{t('examReview')}</h3>
          <button aria-pressed={onlyWrong} onClick={() => setOnlyWrong((x) => !x)} className={`bk-press rounded-full px-3 py-1.5 text-sm font-black ${onlyWrong ? 'bg-rose-500 text-white' : 'bk-surface text-ink'}`}>
            {t('onlyWrong')}
          </button>
        </div>
        <div className="mt-2 space-y-2">
          {rows.map(({ it, k, p }) => {
            const good = p === it.correct;
            return (
              <Card key={k} className="!p-3">
                <button onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-start gap-3 text-left">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-black text-white ${p === null ? 'bg-slate-400' : good ? 'bg-emerald-500' : 'bg-rose-500'}`}>{p === null ? '—' : good ? '✓' : '✗'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold leading-snug text-ink">
                      {k + 1}. {L(it.q.q)}
                    </span>
                    {!good && (
                      <span className="mt-1 block text-sm font-bold">
                        <span className="text-rose-600">
                          {t('yourAnswer')}: {p === null ? t('noAnswer') : L(it.options[p])}
                        </span>
                        <br />
                        <span className="text-emerald-700">
                          {t('rightAnswer')}: {L(it.options[it.correct])}
                        </span>
                      </span>
                    )}
                  </span>
                  <span className="text-xl text-slate-300">{open === k ? '▾' : '›'}</span>
                </button>
                {open === k && <Explanation q={it.q} />}
              </Card>
            );
          })}
          {!rows.length && <p className="py-6 text-center font-bold text-muted">{t('allCorrect')}</p>}
        </div>
        <Btn className="mt-4 w-full" onClick={() => onDone(r)}>
          {t('toResults')} →
        </Btn>
      </Screen>
    );
  }

  const it = items[i];
  const q = it.q;
  return (
    <Screen>
      <TopBar
        title={title}
        right={
          totalSec ? (
            <span className={`rounded-full px-3 py-1.5 text-sm font-black ${left <= 30 ? 'bg-rose-500 text-white' : 'bk-surface text-brand-700'}`} role="timer" aria-label={t('timeLeft')}>
              ⏱ {mmss(left)}
            </span>
          ) : undefined
        }
      />
      <div className="mb-2 flex items-center justify-between px-1 text-sm font-black text-muted">
        <span>{t('examQ', { i: i + 1, n: items.length })}</span>
        <Badge tone="sky">{t('examMode')}</Badge>
      </div>
      <div className="mb-3 flex flex-wrap gap-1.5" aria-label={t('examNav')}>
        {items.map((_, k) => (
          <button
            key={k}
            onClick={() => go(k)}
            aria-label={`${k + 1}`}
            className={`h-7 min-w-7 rounded-lg px-1 text-xs font-black ${k === i ? 'bg-amber-400 text-ink' : picks[k] !== null ? 'bg-brand-500 text-white' : 'bg-brand-100 text-brand-700'}`}
          >
            {k + 1}
          </button>
        ))}
      </div>
      <Card className="text-center" key={i}>
        {q.img && (
          <div className={`mb-3 flex justify-center leading-tight ${[...q.img].length > 3 ? 'text-4xl' : 'text-6xl'}`}>
            <Emo e={q.img} />
          </div>
        )}
        <p className="whitespace-pre-line text-[20px] font-extrabold leading-snug text-ink">{L(q.q)}</p>
      </Card>
      <div className="mt-4 grid gap-3">
        {it.options.map((o, k) => {
          const sel = picks[i] === k;
          return (
            <button
              key={k}
              aria-pressed={sel}
              onClick={() => {
                sfx.tap();
                setPicks((arr) => arr.map((x, j) => (j === i ? k : x)));
              }}
              className={`min-h-[60px] rounded-3xl border-2 px-4 py-3 text-center text-lg font-extrabold transition active:translate-y-1 ${sel ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-[0_4px_0_#4527c4]' : 'border-line bg-white text-ink shadow-[0_4px_0_#e3def5]'}`}
            >
              {L(o)}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-center text-xs font-bold text-muted">{t('examNote')}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Btn kind="ghost" disabled={i === 0} onClick={() => go(i - 1)}>
          ← {t('prev')}
        </Btn>
        {i + 1 < items.length ? (
          <Btn onClick={() => go(i + 1)}>{t('next')} →</Btn>
        ) : (
          <Btn kind="success" onClick={() => (unanswered > 0 && !warn ? setWarn(true) : finish())}>
            {t('finishExam')}
          </Btn>
        )}
      </div>
      {i + 1 < items.length && (
        <Btn kind="ghost" className="mt-2 w-full" onClick={() => (unanswered > 0 && !warn ? setWarn(true) : finish())}>
          🏁 {t('finishExam')}
        </Btn>
      )}
      {warn && <p className="mt-2 rounded-2xl bg-amber-50 px-3 py-2 text-center text-sm font-black text-amber-800">{t('examUnanswered', { n: unanswered })}</p>}
    </Screen>
  );
}
