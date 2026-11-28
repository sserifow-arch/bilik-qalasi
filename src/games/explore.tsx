import { useMemo, useState } from 'react';
import { useProfile, useStore } from '../lib/store';
import { shuffle } from '../lib/util';
import { sfx, canRead, readAloud } from '../lib/sound';
import { Btn, Card } from '../components/ui';
import { LANDMARKS, lmKey } from '../data/landmarks';
import { MYSTERY } from '../data/mystery';
import type { T3 } from '../lib/types';
import type { GameProps } from './pairs';

interface ClueRound {
  key: string;
  emoji: string;
  name: T3;
  clues: T3[];
  options: { emoji: string; name: T3 }[];
  correct: number;
  fact?: T3;
}

/** İpucu oyunu: ipucları bir-bir açılır, nə qədər az ipucu, o qədər çox xal (3/2/1) */
function ClueGame({ rounds, showNames, picOptions, onDone, onRight, icon }: { rounds: ClueRound[]; showNames: boolean; picOptions: boolean; onDone: (s: number) => void; onRight?: (r: ClueRound) => void; icon: string }) {
  const { t, L, lang } = useStore();
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(1);
  const [picked, setPicked] = useState<number | null>(null);
  const [pts, setPts] = useState(0);
  const r = rounds[i];
  const done = picked !== null;
  const ok = picked === r.correct;
  const choose = (k: number) => {
    if (done) return;
    setPicked(k);
    if (k === r.correct) {
      sfx.ok();
      setPts((p) => p + (4 - shown));
      onRight?.(r);
    } else sfx.bad();
  };
  const next = () => {
    if (i + 1 >= rounds.length) return onDone(pts / (rounds.length * 3));
    setI(i + 1);
    setShown(1);
    setPicked(null);
  };
  const clueText = r.clues.slice(0, shown).map(L).join(' ');
  return (
    <>
      <div className="mb-3 flex gap-1.5">
        {rounds.map((_, k) => (
          <span key={k} className={`h-2 flex-1 rounded-full ${k < i ? 'bg-violet-400' : k === i ? 'bg-amber-400' : 'bg-violet-100'}`} />
        ))}
      </div>
      <Card className="bk-pop" key={i}>
        <div className="flex items-center gap-3">
          <span className={`text-5xl ${done ? 'bk-pop' : ''}`}>{done ? r.emoji : icon}</span>
          <div className="flex-1 text-sm font-black uppercase tracking-wide text-violet-500">{t('cluesShown', { n: shown, m: 3 })}</div>
          {canRead(lang) && (
            <button aria-label={t('readAloud')} onClick={() => readAloud(clueText, lang)} className="grid h-10 w-10 place-items-center rounded-full bg-violet-50 text-lg">
              🔊
            </button>
          )}
        </div>
        <ol className="mt-3 space-y-2">
          {r.clues.slice(0, shown).map((c, k) => (
            <li key={k} className="bk-pop flex gap-2 text-[17px] font-bold leading-snug text-slate-700">
              <span className="text-violet-400">{k + 1}.</span>
              {L(c)}
            </li>
          ))}
        </ol>
        {!done && shown < 3 && (
          <button onClick={() => (sfx.tap(), setShown(shown + 1))} className="mt-3 rounded-full bg-amber-50 px-4 py-2 text-sm font-extrabold text-amber-700">
            💡 {t('moreClue')}
          </button>
        )}
      </Card>
      <div className={`mt-4 grid gap-3 ${picOptions ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {r.options.map((o, k) => {
          const state = !done ? '' : k === r.correct ? 'ok' : k === picked ? 'bad' : 'dim';
          return (
            <button
              key={k}
              disabled={done}
              onClick={() => choose(k)}
              className={`flex min-h-[60px] items-center justify-center gap-2 rounded-3xl px-4 py-3 font-extrabold shadow-[0_5px_0_#ddd6fe] transition active:translate-y-1 ${
                state === 'ok' ? 'bk-bounce bg-emerald-500 text-white' : state === 'bad' ? 'bk-shake bg-rose-500 text-white' : state === 'dim' ? 'bg-white opacity-50' : 'bg-white text-slate-800'
              }`}
            >
              {state === 'ok' && <span aria-hidden>✓</span>}
              {state === 'bad' && <span aria-hidden>✗</span>}
              {picOptions && <span className="text-4xl">{o.emoji}</span>}
              {showNames && <span className={picOptions ? 'text-sm' : 'text-lg'}>{L(o.name)}</span>}
            </button>
          );
        })}
      </div>
      {done && (
        <Card className="bk-pop mt-4">
          <div className={`text-lg font-black ${ok ? 'text-emerald-600' : 'text-rose-500'}`}>
            {ok ? `✓ ${t('cluePoints', { n: 4 - shown })}` : `✗ ${t('rightAnswer')}: ${L(r.name)}`}
          </div>
          {r.fact && <p className="mt-1 font-semibold text-slate-600">{L(r.fact)}</p>}
          {ok && r.fact && <p className="mt-1 text-sm font-extrabold text-violet-600">🗺️ {t('addedToAtlas')}</p>}
          <Btn className="mt-3 w-full" onClick={next}>
            {i + 1 >= rounds.length ? t('finish') : t('next') + ' →'}
          </Btn>
        </Card>
      )}
    </>
  );
}

/** Məkan detektivi: məşhur yerləri ipuclarından tap; düz tapılan yer atlasa düşür */
export function DetectiveGame({ level, onDone }: GameProps) {
  const p = useProfile();
  const { award } = useStore();
  const rounds = useMemo<ClueRound[]>(() => {
    const pool = LANDMARKS.filter((l) => l.minAge <= Math.max(p.age, 6));
    const picks = shuffle(Math.random, pool).slice(0, level <= 2 ? 4 : 5);
    return picks.map((l) => {
      const others = shuffle(Math.random, pool.filter((x) => x.id !== l.id)).slice(0, 3);
      const opts = shuffle(Math.random, [l, ...others]);
      return { key: l.id, emoji: l.emoji, name: l.name, clues: l.clues, fact: l.fact, options: opts.map((x) => ({ emoji: x.emoji, name: x.name })), correct: opts.indexOf(l) };
    });
  }, []);
  return <ClueGame rounds={rounds} icon="🔎" showNames picOptions={level <= 2} onDone={onDone} onRight={(r) => award(lmKey(r.key), { coins: 2 })} />;
}

/** Sirli qutu: əşyanı ipuclarından tap */
export function MysteryGame({ level, onDone }: GameProps) {
  const rounds = useMemo<ClueRound[]>(() => {
    const picks = shuffle(Math.random, MYSTERY).slice(0, level <= 2 ? 4 : 6);
    return picks.map((m) => {
      const others = shuffle(Math.random, MYSTERY.filter((x) => x !== m)).slice(0, 3);
      const opts = shuffle(Math.random, [m, ...others]);
      return { key: m.emoji, emoji: m.emoji, name: m.name, clues: m.clues, options: opts.map((x) => ({ emoji: x.emoji, name: x.name })), correct: opts.indexOf(m) };
    });
  }, []);
  return <ClueGame rounds={rounds} icon="🎁" showNames={level >= 2} picOptions onDone={onDone} />;
}
