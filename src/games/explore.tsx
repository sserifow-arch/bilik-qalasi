import { useMemo, useState } from 'react';
import { useProfile, useStore } from '../lib/store';
import { shuffle } from '../lib/util';
import { sfx, canRead, readAloud } from '../lib/sound';
import { Btn, Card } from '../components/ui';
import { Emo } from '../components/Emo';
import { LANDMARKS, lmKey } from '../data/landmarks';
import { MYSTERY } from '../data/mystery';
import { TRAVEL } from '../data/travel';
import { CAUCASUS, PIN, WorldMap, type MapView, type PinState } from '../components/WorldMap';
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
          <span key={k} className={`h-2 flex-1 rounded-full ${k < i ? 'bg-brand-500' : k === i ? 'bg-amber-400' : 'bg-brand-100'}`} />
        ))}
      </div>
      <Card className="bk-pop" key={i}>
        <div className="flex items-center gap-3">
          <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-2xl ${done ? 'bg-emerald-50' : 'bg-amber-50'}`}>
            <Emo key={`${i}-${shown}-${done}`} e={done ? r.emoji : icon} className={`text-5xl ${done ? 'bk-reveal' : 'bk-wobble'}`} />
          </span>
          <div className="flex-1 text-sm font-black uppercase tracking-wide text-brand-600">{t('cluesShown', { n: shown, m: 3 })}</div>
          {canRead(lang) && (
            <button aria-label={t('readAloud')} onClick={() => readAloud(clueText, lang)} className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-lg">
              🔊
            </button>
          )}
        </div>
        <ol className="mt-3 space-y-2">
          {r.clues.slice(0, shown).map((c, k) => (
            <li key={k} className="bk-pop flex gap-2 text-[17px] font-bold leading-snug text-slate-700">
              <span className="text-brand-500">{k + 1}.</span>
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
              className={`flex min-h-[60px] items-center justify-center gap-2 rounded-3xl px-4 py-3 font-extrabold shadow-[0_4px_0_#e3def5] transition active:translate-y-1 ${
                state === 'ok' ? 'bk-bounce bg-emerald-500 text-white' : state === 'bad' ? 'bk-shake bg-rose-500 text-white' : state === 'dim' ? 'bg-white opacity-50' : 'bg-white text-ink'
              }`}
            >
              {state === 'ok' && <span aria-hidden>✓</span>}
              {state === 'bad' && <span aria-hidden>✗</span>}
              {picOptions && <Emo e={o.emoji} className="text-4xl" />}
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
          {ok && r.fact && <p className="mt-1 text-sm font-extrabold text-brand-600">🗺️ {t('addedToAtlas')}</p>}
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

/** Xəritədə tap: ölkənin adı (kiçiklərə bayrağı da) verilir, uşaq xəritədə yerini tapır */
export function MapFindGame({ level, onDone }: GameProps) {
  const { t, L } = useStore();
  const rounds = useMemo(() => shuffle(Math.random, TRAVEL.filter((c) => PIN[c.id])).slice(0, level <= 2 ? 5 : 7), []);
  const [i, setI] = useState(0);
  const [view, setView] = useState<MapView>('world');
  const [picked, setPicked] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [ok, setOk] = useState(0);
  const c = rounds[i];
  const done = picked === c.id || tries >= 2;
  const pick = (id: string) => {
    if (done) return;
    if (id === c.id) {
      sfx.ok();
      setPicked(id);
      if (tries === 0) setOk((x) => x + 1);
    } else {
      sfx.bad();
      setPicked(id);
      setTries((x) => x + 1);
    }
  };
  const next = () => {
    if (i + 1 >= rounds.length) return onDone(ok / rounds.length);
    setI(i + 1);
    setPicked(null);
    setTries(0);
    setView('world');
  };
  const pins: Record<string, PinState> = {};
  for (const x of TRAVEL) pins[x.id] = { showFlag: false };
  if (picked && picked !== c.id) pins[picked] = { tone: 'bad', showFlag: true };
  if (done) pins[c.id] = { tone: picked === c.id ? 'ok' : 'target', showFlag: true };
  return (
    <>
      <div className="mb-3 flex gap-1.5">
        {rounds.map((_, k) => (
          <span key={k} className={`h-2 flex-1 rounded-full ${k < i ? 'bg-brand-500' : k === i ? 'bg-amber-400' : 'bg-brand-100'}`} />
        ))}
      </div>
      <Card className="bk-pop mb-3 flex items-center gap-3" key={i}>
        {level <= 3 ? <Emo e={c.flag} className="text-4xl" /> : <span className="text-4xl">📍</span>}
        <span className="flex-1 text-lg font-black leading-tight text-ink">{t('findOnMap', { c: L(c.name) })}</span>
      </Card>
      <div className="flex gap-2">
        {view !== 'world' && (
          <button onClick={() => setView('world')} className="mb-2 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-black text-brand-700">
            ← {t('viewWorld')}
          </button>
        )}
      </div>
      <div className="overflow-x-auto rounded-3xl border border-line bg-[#dbeefe]">
        <WorldMap view={view === 'az' ? 'cau' : view} onView={(v) => setView(v === 'az' ? 'cau' : v)} onPick={pick} pins={pins} labels={level <= 2 || view !== 'world'} className={view === 'world' ? 'min-w-[760px]' : ''} />
      </div>
      {view === 'world' && !done && <p className="mt-2 px-1 text-sm font-bold text-muted">{t('mapGameHint')}</p>}
      {picked && picked !== c.id && !done && <p className="bk-shake mt-2 px-1 font-black text-amber-700">{t('mapTryAgain')}</p>}
      {done && (
        <Card className={`bk-pop mt-3 !border-2 ${picked === c.id ? '!border-emerald-200 !bg-emerald-50' : '!border-amber-200 !bg-amber-50'}`}>
          <p className={`text-lg font-black ${picked === c.id ? 'text-emerald-700' : 'text-amber-800'}`}>
            {picked === c.id ? `✓ ${t('correctShort')}` : `${t('mapShown')}`}
          </p>
          <p className="mt-1 font-bold text-ink/70">
            {L(c.name)} · {t('capital')}: {L(c.capital)}
          </p>
          {CAUCASUS.has(c.id) && <p className="mt-1 text-sm font-bold text-muted">{t('mapCauNote')}</p>}
          <Btn className="mt-3 w-full" onClick={next}>
            {i + 1 >= rounds.length ? t('finish') : t('next') + ' →'}
          </Btn>
        </Card>
      )}
    </>
  );
}
