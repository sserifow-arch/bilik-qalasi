import { useMemo, useState } from 'react';
import { useProfile, useStore, type Route } from '../lib/store';
import { dailyDiscovery } from '../lib/discovery';
import { LANDMARKS, landmarksOf, lmKey, type Landmark } from '../data/landmarks';
import { INFO, TRAVEL, stampKey } from '../data/travel';
import { EXPLORE_GAMES, GAME_EMOJI, LOGIC_GAMES, PUZZLE_GAMES, type GameId } from '../data/worlds';
import { Btn, Card, Pill, Progress, Screen, TopBar } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { canRead, readAloud, sfx } from '../lib/sound';
import { gameTitleKey } from './play';
import type { StrKey } from '../i18n/strings';

/* ---------------- Günün kəşfi ---------------- */
export function DiscoveryScreen() {
  const { t, L, go, award, lang } = useStore();
  const p = useProfile();
  const d = useMemo(() => dailyDiscovery(p), [p.id, p.age]);
  const already = !!p.awarded[d.key];
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null || already;
  const ok = picked === d.correct;
  const choose = (k: number) => {
    if (answered) return;
    setPicked(k);
    const right = k === d.correct;
    right ? sfx.ok() : sfx.bad();
    // mükafat cavab üçündür (düz və ya səhv — maraq üçün), kolleksiya yalnız düz cavabda
    award(d.key, { coins: right ? 8 : 4, xp: 10 }, { emoji: '🌟', title: t('discovery') });
    if (right && d.collect) award(d.collect, { coins: 0 });
  };
  return (
    <Screen>
      <TopBar title={t('discovery')} />
      <Card className="bk-pop text-center">
        <div className="text-8xl leading-none">{d.emoji}</div>
        <h2 className="mt-3 text-2xl font-black text-slate-800">{L(d.title)}</h2>
        <p className="font-bold text-slate-500">{L(d.sub)}</p>
        <p className="mt-3 text-[17px] font-bold leading-snug text-slate-700">{L(d.fact)}</p>
        {canRead(lang) && (
          <button onClick={() => readAloud(`${L(d.title)}. ${L(d.fact)}`, lang)} className="mt-3 rounded-full bg-violet-50 px-4 py-1.5 text-sm font-extrabold text-violet-700">
            🔊 {t('readAloud')}
          </button>
        )}
      </Card>
      <h3 className="mb-2 mt-5 px-1 text-lg font-black text-slate-800">{t(d.ask, { x: L(d.title) })}</h3>
      <div className="grid gap-3">
        {d.options.map((o, k) => {
          const state = !answered ? '' : k === d.correct ? 'ok' : k === picked ? 'bad' : 'dim';
          return (
            <button
              key={k}
              disabled={answered}
              onClick={() => choose(k)}
              className={`flex min-h-[60px] items-center gap-3 rounded-3xl px-4 py-3 text-lg font-extrabold shadow-[0_5px_0_#ddd6fe] transition active:translate-y-1 ${
                state === 'ok' ? 'bg-emerald-500 text-white' : state === 'bad' ? 'bk-shake bg-rose-500 text-white' : state === 'dim' ? 'bg-white opacity-50' : 'bg-white text-slate-800'
              }`}
            >
              <span className="text-3xl">{d.optionIcons[k]}</span>
              <span className="flex-1 text-left">{L(o)}</span>
              {state === 'ok' && <span aria-hidden>✓</span>}
              {state === 'bad' && <span aria-hidden>✗</span>}
            </button>
          );
        })}
      </div>
      {answered && (
        <Card className="bk-pop mt-4">
          <p className={`text-lg font-black ${already && picked === null ? 'text-violet-600' : ok ? 'text-emerald-600' : 'text-rose-500'}`}>
            {already && picked === null ? `✅ ${t('discoveryDone')}` : ok ? `✓ ${t('correctShort')}${d.collect ? ' · 🗺️ ' + t('addedToAtlas') : ''}` : `✗ ${t('rightAnswer')}: ${L(d.options[d.correct])}`}
          </p>
          <p className="mt-1 text-sm font-bold text-slate-500">{t('discoveryTomorrow')}</p>
          <Btn kind="ghost" className="mt-3 w-full" onClick={() => go(d.related)}>
            {d.kind === 'landmark' ? `🔎 ${t('g_detective')}` : `🧳 ${t('exploreCountry', { x: L(d.title) })}`} →
          </Btn>
        </Card>
      )}
    </Screen>
  );
}

/* ---------------- Mənim atlasım ---------------- */
export function AtlasScreen() {
  const { t, L, go } = useStore();
  const p = useProfile();
  const [open, setOpen] = useState<Landmark | null>(null);
  const stamps = TRAVEL.filter((c) => p.awarded[stampKey(c.id)]);
  const lms = landmarksOf(p.awarded);
  const conts = new Set(stamps.map((c) => INFO[c.id]?.continent).filter(Boolean));
  for (const l of lms) if (l.cc && INFO[l.cc]) conts.add(INFO[l.cc].continent);
  const total = TRAVEL.length + LANDMARKS.length;
  return (
    <Screen>
      <TopBar title={t('atlas')} />
      <Card>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Big v={`${stamps.length}/${TRAVEL.length}`} label={t('discCountries')} />
          <Big v={`${lms.length}/${LANDMARKS.length}`} label={t('discSights')} />
          <Big v={String(conts.size)} label={t('continents')} />
        </div>
        <Progress value={(stamps.length + lms.length) / total} className="mt-3" color="bg-emerald-500" />
        <p className="mt-2 text-center text-sm font-bold text-slate-500">{t('atlasProgress', { n: Math.round(((stamps.length + lms.length) / total) * 100) })}</p>
      </Card>

      <h2 className="mb-2 mt-6 px-1 text-lg font-black text-slate-800">🚩 {t('flagsCollected')}</h2>
      <div className="grid grid-cols-5 gap-2">
        {TRAVEL.map((c) => {
          const got = !!p.awarded[stampKey(c.id)];
          return (
            <button key={c.id} onClick={() => go({ name: 'country', id: c.id })} aria-label={L(c.name)} className={`grid aspect-square place-items-center rounded-2xl text-3xl ${got ? 'bg-white shadow-sm' : 'bg-slate-100'}`}>
              <span className={got ? '' : 'opacity-30 grayscale'}>{c.flag}</span>
            </button>
          );
        })}
      </div>

      <h2 className="mb-2 mt-6 px-1 text-lg font-black text-slate-800">🏛️ {t('landmarks')}</h2>
      <div className="grid grid-cols-3 gap-3">
        {LANDMARKS.map((l) => {
          const got = !!p.awarded[lmKey(l.id)];
          return (
            <Card key={l.id} onClick={() => (got ? setOpen(l) : go({ name: 'game', session: { kind: 'free', game: 'detective' }, game: 'detective' }))} className={`!p-3 text-center ${got ? '' : '!bg-slate-100 !shadow-none'}`}>
              <div className={`text-4xl ${got ? '' : 'opacity-30 grayscale'}`}>{l.emoji}</div>
              <div className="mt-1 text-xs font-extrabold leading-tight text-slate-700">{got ? L(l.name) : '?'}</div>
              <div className="text-sm">{l.flag}</div>
            </Card>
          );
        })}
      </div>
      <p className="mt-3 px-2 text-center text-sm font-bold text-slate-500">{t('atlasHint')}</p>

      {open && (
        <Sheet onClose={() => setOpen(null)}>
          <div className="text-center">
            <div className="text-7xl">{open.emoji}</div>
            <h3 className="mt-2 text-2xl font-black text-slate-800">{L(open.name)}</h3>
            <p className="font-bold text-slate-500">
              {open.flag} {L(open.country)} · {L(open.place)}
            </p>
            <p className="mt-3 font-bold leading-snug text-slate-700">{L(open.fact)}</p>
          </div>
        </Sheet>
      )}
    </Screen>
  );
}

function Big({ v, label }: { v: string; label: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 py-2">
      <div className="text-xl font-black text-violet-700">{v}</div>
      <div className="text-xs font-bold text-slate-500">{label}</div>
    </div>
  );
}

/* ---------------- Oyunlar ---------------- */
const GROUPS: { key: StrKey; games: GameId[]; tint: string }[] = [
  { key: 'gamesExplore', games: EXPLORE_GAMES, tint: 'bg-orange-50' },
  { key: 'logicGames', games: LOGIC_GAMES, tint: 'bg-rose-50' },
  { key: 'puzzleWorld', games: PUZZLE_GAMES.filter((g) => !EXPLORE_GAMES.includes(g)), tint: 'bg-teal-50' },
];

export function GamesHub() {
  const { t, go } = useStore();
  const p = useProfile();
  const played = new Set(p.log.filter((a) => a.kind === 'free').map((a) => a.ref));
  return (
    <Screen>
      <header className="pb-2 pt-[calc(env(safe-area-inset-top)+16px)]">
        <h1 className="text-3xl font-black text-slate-800">{t('tabGames')}</h1>
      </header>
      {GROUPS.map((gr) => (
        <section key={gr.key} className="mt-4">
          <h2 className="mb-2 px-1 text-lg font-black text-slate-800">{t(gr.key)}</h2>
          <div className="grid grid-cols-2 gap-3">
            {gr.games.map((g) => (
              <Card key={g} onClick={() => go({ name: 'game', session: { kind: 'free', game: g }, game: g })} className="flex min-h-[112px] flex-col justify-between">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl text-3xl ${gr.tint}`}>{GAME_EMOJI[g]}</span>
                <span className="mt-2 flex items-end justify-between gap-1">
                  <span className="font-black leading-tight text-slate-800">{t(gameTitleKey(g))}</span>
                  {!played.has(g) && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-700">{t('newTag')}</span>}
                </span>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </Screen>
  );
}

/* ---------------- Alt naviqasiya ---------------- */
export const TABS: { name: 'home' | 'gameshub' | 'passport' | 'atlas' | 'profile'; emoji: string; key: StrKey }[] = [
  { name: 'home', emoji: '🏠', key: 'tabHome' },
  { name: 'gameshub', emoji: '🎮', key: 'tabGames' },
  { name: 'passport', emoji: '🌍', key: 'tabExplore' },
  { name: 'atlas', emoji: '🗺️', key: 'tabAtlas' },
  { name: 'profile', emoji: '👤', key: 'tabProfile' },
];
export const TAB_NAMES = new Set<string>(TABS.map((x) => x.name));

export function TabBar() {
  const { t, route, tab } = useStore();
  const open = (name: (typeof TABS)[number]['name']) => {
    sfx.tap();
    if (route.name === name) return window.scrollTo({ top: 0, behavior: 'smooth' });
    // Ana səhifə həmişə yığının dibindədir: geri düyməsi digər bölmədən ana səhifəyə qaytarır
    tab({ name } as Route);
  };
  return (
    <>
      <div style={{ height: 'calc(env(safe-area-inset-bottom) + 84px)' }} aria-hidden />
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-violet-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-xl">
          {TABS.map((x) => {
            const on = route.name === x.name;
            return (
              <button key={x.name} onClick={() => open(x.name)} aria-current={on ? 'page' : undefined} className="flex flex-1 flex-col items-center gap-0.5 py-2">
                <span className={`grid h-9 w-12 place-items-center rounded-full text-2xl transition ${on ? 'bg-violet-100 scale-110' : ''}`}>{x.emoji}</span>
                <span className={`text-[11px] font-black ${on ? 'text-violet-700' : 'text-slate-500'}`}>{t(x.key)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
