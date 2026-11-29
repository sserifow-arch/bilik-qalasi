import { useEffect, useMemo, useRef, useState } from 'react';
import type { Question, T3 } from '../lib/types';
import { useProfile, useStore } from '../lib/store';
import { prepare, toTrueFalse, optionCount, type Prepared } from '../engine/select';
import { mulberry32, pick } from '../lib/util';
import { canRead, readAloud, sfx } from '../lib/sound';
import { Btn, Card, Confetti, Screen, TopBar } from './ui';
import { Mascot } from './Mascot';
import { Emo } from './Emo';
import { Explanation, findSimilar } from './Explanation';

interface Item {
  p: Prepared;
  tf?: { claim: T3; truth: boolean };
}

export interface QuizResult {
  ok: number;
  n: number;
  sec: number;
}

const isPicture = (s: string) => !/[\p{L}\d]/u.test(s) && [...s].length <= 6;

export function QuizRunner({
  title,
  questions,
  timer = 0,
  tfShare = 0,
  seed,
  style = 'normal',
  onDone,
}: {
  title: string;
  questions: Question[];
  timer?: number;
  /** «doğru/yanlış» formatında verilən sualların payı */
  tfShare?: number;
  seed?: number;
  /** learn: ipucu və ikinci cəhd, vaxt yoxdur; survival: ilk səhvdə bitir */
  style?: 'normal' | 'learn' | 'survival';
  onDone: (r: QuizResult) => void;
}) {
  const { t, L, lang, answer } = useStore();
  const prof = useProfile();
  const [items, setItems] = useState<Item[]>(() => {
    const r = mulberry32(seed ?? Date.now());
    return questions.map((q) => {
      const p = prepare(q, r, optionCount(prof.age));
      if (tfShare && r() < tfShare && q.o.length >= 2) {
        const x = toTrueFalse(q, r);
        return { p, tf: { claim: x.claim, truth: x.truth } };
      }
      return { p };
    });
  });
  // izah paneli: düz cavabda istəyə görə açılır (avtomatik keçidi dayandırır)
  const [explain, setExplain] = useState(false);
  const [extra, setExtra] = useState(0);

  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [okCount, setOk] = useState(0);
  const [left, setLeft] = useState(timer);
  // öyrənmə rejimi: ipucu ilə gizlədilən və ya səhv seçilmiş variantlar
  const [hidden, setHidden] = useState<number[]>([]);
  const [hintUsed, setHintUsed] = useState(false);
  const [retry, setRetry] = useState(false);
  const firstTryOk = useRef(true);
  const learn = style === 'learn';
  const qStart = useRef(Date.now());
  const total = useRef(0);
  const praise = useMemo(() => pick(Math.random, t('praise').split('|')), [i, t]);

  const it = items[i];
  const q = it.p.q;
  const answered = picked !== null || timedOut;
  const correctIdx = it.tf ? (it.tf.truth ? 0 : 1) : it.p.correct;
  const isOk = picked === correctIdx;

  useEffect(() => {
    qStart.current = Date.now();
    setLeft(timer);
    if (!timer) return;
    const id = setInterval(() => {
      setLeft((x) => {
        if (x <= 1) {
          clearInterval(id);
          setTimedOut(true);
          return 0;
        }
        return x - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [i, timer]);

  useEffect(() => {
    if (!timedOut || picked !== null) return;
    const sec = (Date.now() - qStart.current) / 1000;
    total.current += sec;
    answer(q, false, sec);
    sfx.bad();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timedOut]);

  const choose = (k: number) => {
    if (answered || hidden.includes(k)) return;
    const sec = (Date.now() - qStart.current) / 1000;
    const ok = k === correctIdx;
    // Öyrənmə rejimi: ilk səhv qeydə alınır, amma uşaq yenidən cəhd edə bilir
    if (learn && !ok && !retry && !it.tf) {
      total.current += sec;
      answer(q, false, sec, { hint: hintUsed });
      firstTryOk.current = false;
      sfx.bad();
      setHidden((h) => [...h, k]);
      setRetry(true);
      return;
    }
    if (!retry) total.current += sec;
    setPicked(k);
    if (ok) {
      sfx.ok();
      if (firstTryOk.current) setOk((x) => x + 1);
    } else sfx.bad();
    if (firstTryOk.current) answer(q, ok, sec, { hint: hintUsed });
  };

  const takeHint = () => {
    if (answered || hintUsed) return;
    setHintUsed(true);
    // bir səhv variantı gizlədir (ən azı iki variant qalır)
    const wrong = options.map((_, k) => k).filter((k) => k !== correctIdx && !hidden.includes(k));
    if (wrong.length > 1) setHidden((h) => [...h, wrong[Math.floor(Math.random() * wrong.length)]]);
  };

  const stopped = style === 'survival' && answered && !isOk;
  const next = () => {
    if (i + 1 >= items.length || stopped) {
      onDone({ ok: okCount, n: style === 'survival' ? okCount + (stopped ? 1 : 0) : items.length, sec: Math.round(total.current) });
      return;
    }
    setI(i + 1);
    setPicked(null);
    setTimedOut(false);
    setExplain(false);
    setHidden([]);
    setHintUsed(false);
    setRetry(false);
    firstTryOk.current = true;
  };

  // Düz cavabdan sonra avtomatik keçid
  useEffect(() => {
    if (picked === null || !isOk || explain) return;
    const id = setTimeout(next, 1600);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked, explain]);

  // Oxşar sual: həmin mövzudan yeni sual (məktəb riyaziyyatı və avtomatik suallar yenidən yaradılır)
  const similar = useMemo(() => (style === 'survival' || !answered ? null : findSimilar(q, prof.age, new Set(items.map((x) => x.p.q.id)))), [answered, i]);
  const addSimilar = () => {
    if (!similar) return;
    const r = mulberry32(Date.now());
    setItems((arr) => [...arr.slice(0, i + 1), { p: prepare(similar, r, optionCount(prof.age)) }, ...arr.slice(i + 1)]);
    setExtra((x) => x + 1);
    // növbəti sual əlavə edilən oxşar sualdır (köhnə siyahı uzunluğuna baxmadan keçirik)
    setI(i + 1);
    setPicked(null);
    setTimedOut(false);
    setExplain(false);
    setHidden([]);
    setHintUsed(false);
    setRetry(false);
    firstTryOk.current = true;
  };

  const options: string[] = it.tf ? [t('trueQ'), t('falseQ')] : it.p.options.map(L);
  const allPics = !it.tf && options.every(isPicture);
  const qText = it.tf ? `${L(q.q)}\n→ ${L(it.tf.claim)}` : L(q.q);

  return (
    <Screen>
      <TopBar
        title={title}
        right={
          <span className="bk-surface rounded-full px-3 py-1.5 text-sm font-black text-brand-700">
            {style === 'survival' ? `🔥 ${okCount}` : `${i + 1}/${items.length}`}
          </span>
        }
      />
      <div className={`mb-4 flex gap-1 ${style === 'survival' ? 'hidden' : ''}`} aria-hidden>
        {items.map((_, k) => (
          <span key={k} className={`h-1.5 flex-1 rounded-full transition-colors ${k < i ? 'bg-brand-500' : k === i ? 'bg-brand-300' : 'bg-brand-100'}`} />
        ))}
      </div>
      {timer > 0 && (
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-brand-100" role="timer" aria-label={`${left}s`}>
          <div className={`h-full rounded-full transition-all duration-1000 ease-linear ${left <= 5 ? 'bg-rose-400' : 'bg-teal-400'}`} style={{ width: `${(left / timer) * 100}%` }} />
        </div>
      )}

      <div className="bk-pop bk-focus relative z-10 rounded-[28px] px-5 py-6 text-center" key={i}>
        {q.img && (
          <div className={`mb-3 flex justify-center leading-tight ${[...q.img].length > 3 ? 'text-4xl' : 'text-7xl'}`}>
            <Emo e={q.img} />
          </div>
        )}
        {it.tf && <div className="mb-1 text-sm font-black uppercase tracking-wide text-teal-600">{t('tfPrompt')}</div>}
        <p className="whitespace-pre-line text-[21px] font-extrabold leading-snug text-ink">{qText}</p>
        {canRead(lang) && (
          <button onClick={() => readAloud(qText.replace('→', ''), lang)} className="mt-3 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-extrabold text-brand-700">
            🔊 {t('readAloud')}
          </button>
        )}
        {learn && !answered && (
          <div className="mt-3">
            {!hintUsed ? (
              <button onClick={takeHint} className="rounded-full bg-amber-50 px-4 py-1.5 text-sm font-extrabold text-amber-700">
                💡 {t('hintBtn')}
              </button>
            ) : (
              <p className="text-[15px] font-bold text-amber-700">💡 {q.hint ? L(q.hint) : t('hintRemoved')}</p>
            )}
          </div>
        )}
        {retry && !answered && <p className="mt-2 font-extrabold text-rose-500">{t('learnRetry')}</p>}
      </div>

      <div className={`relative z-10 mt-5 grid gap-2.5 ${allPics || it.tf ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {options.map((o, k) => {
          const gone = hidden.includes(k);
          const state = !answered ? (gone ? 'dim' : '') : k === correctIdx ? 'ok' : k === picked ? 'bad' : 'dim';
          return (
            <button
              key={k}
              disabled={answered || gone}
              onClick={() => choose(k)}
              className={`relative min-h-[60px] rounded-[22px] border-2 px-4 py-3 text-center font-extrabold transition active:translate-y-0.5 ${allPics ? 'text-5xl' : 'text-lg'} ${
                state === 'ok'
                  ? 'bk-bounce border-emerald-500 bg-emerald-500 text-white shadow-[0_3px_0_#0f8a5f]'
                  : state === 'bad'
                    ? 'bk-shake border-rose-500 bg-rose-500 text-white shadow-[0_3px_0_#b4234a]'
                    : state === 'dim'
                      ? 'border-transparent bg-white/70 text-muted'
                      : 'border-transparent bg-white text-ink shadow-[0_2px_0_#e6e1f7,0_6px_14px_-10px_rgba(31,27,58,.18)]'
              }`}
            >
              {allPics ? <Emo e={o} /> : o}
              {state === 'ok' && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xl" aria-label="✓">✓</span>}
              {state === 'bad' && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xl" aria-label="✗">✗</span>}
            </button>
          );
        })}
      </div>

      {answered && (
        <Card className={`bk-pop relative z-10 mt-4 !border-2 ${isOk ? '!border-emerald-200 !bg-emerald-50' : '!border-amber-200 !bg-amber-50'}`}>
          <div className="flex items-start gap-3">
            <Mascot size={58} mood={isOk ? 'cheer' : 'think'} />
            <div className="flex-1">
              <div className={`text-lg font-black ${isOk ? 'text-emerald-700' : 'text-amber-800'}`}>{isOk ? '✓ ' + praise : timedOut ? '⏱ ' + t('timeUp') : t('wrong')}</div>
              {!isOk && (
                <div className="mt-1 font-bold text-ink">
                  {t('rightAnswer')}: <span className="text-emerald-700">{it.tf ? (it.tf.truth ? t('trueQ') : t('falseQ')) + ' — ' + L(q.o[q.a]) : L(q.o[q.a])}</span>
                </div>
              )}
              {stopped && <div className="mt-1 font-black text-brand-700">{t('survivalEnd', { n: okCount })}</div>}
            </div>
          </div>
          {(!isOk || explain) ? (
            <Explanation q={q} />
          ) : (
            <button onClick={() => setExplain(true)} className="mt-2 rounded-full bg-white px-4 py-1.5 text-sm font-black text-emerald-700">
              📖 {t('readExplanation')}
            </button>
          )}
          {!isOk && !stopped && <p className="mt-2 text-sm font-bold text-brand-600">{t('tryAgainHint')}</p>}
          {(!isOk || explain) && (
            <div className="mt-3 grid gap-2">
              {similar && !stopped && (
                <Btn kind="ghost" onClick={addSimilar}>
                  🔁 {t('trySimilar')}
                </Btn>
              )}
              <Btn onClick={next}>{stopped ? t('finish') : t('next') + ' →'}</Btn>
            </div>
          )}
        </Card>
      )}
      {isOk && picked !== null && <Confetti n={14} behind />}
    </Screen>
  );
}
