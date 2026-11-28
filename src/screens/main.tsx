import { useMemo, useState } from 'react';
import { useProfile, useStore } from '../lib/store';
import { AGE_GROUPS, CATEGORIES, LANGS, MAX_AGE, MIN_AGE, ageGroupOf, type Lang } from '../lib/types';
import { levelOf, newProfile, dailyComplete, DAILY_TARGET, minutesToday, ACHIEVEMENTS } from '../lib/progress';
import { dailyDiscovery } from '../lib/discovery';
import { dailyMissions, weeklyMission, MISSION_REWARD, WEEKLY_REWARD } from '../lib/missions';
import { msToWeekEnd, weekKey } from '../lib/util';
import { AVATARS } from '../data/cosmetics';
import { WORLDS, stagesOf, stageOpen, worldOpen, GAME_EMOJI, LOGIC_GAMES, PUZZLE_GAMES, EXPLORE_GAMES, type GameId } from '../data/worlds';
import { LIVE as BANK } from '../engine/select';
import { TRAVEL, stampsOf } from '../data/travel';
import { Avatar, Brainy, Btn, Card, Pill, Progress, Screen, Section, Stars, TopBar } from '../components/ui';
import { Logo, Mascot } from '../components/Mascot';
import { gameTitleKey } from './play';
import type { StrKey } from '../i18n/strings';
import { sfx } from '../lib/sound';

const FLAG: Record<Lang, string> = { az: '🇦🇿', ru: '🇷🇺', en: '🇬🇧' };
const LANG_NAME: Record<Lang, string> = { az: 'Azərbaycanca', ru: 'Русский', en: 'English' };
const CAT_EMOJI: Record<string, string> = { general: '🌍', azerbaijan: '🇦🇿', world: '🧳', math: '🔢', logic: '🧠', colors: '🎨', time: '⏰', language: '🔤' };
export const CAT_TINT: Record<string, string> = { general: '!bg-sky-50', azerbaijan: '!bg-emerald-50', world: '!bg-orange-50', math: '!bg-violet-50', logic: '!bg-rose-50', colors: '!bg-pink-50', time: '!bg-amber-50', language: '!bg-teal-50' };

/* ---------------- Açılış / qarşılama ---------------- */
export function Welcome() {
  const { t, setData, reset, data } = useStore();
  return (
    <Screen className="flex flex-col items-center justify-center text-center">
      <div className="pt-[calc(env(safe-area-inset-top)+60px)]" />
      <Logo size={150} />
      <p className="mt-3 text-lg font-extrabold text-violet-600">{t('appTagline')}</p>
      <div className="mt-8 w-full rounded-3xl bg-white px-5 py-4 text-lg font-extrabold text-slate-700 shadow-[0_6px_20px_rgba(91,60,200,.10)]">
        {t('welcome1')} {t('welcome2')}
      </div>
      <Btn
        kind="accent"
        className="mt-8 w-full !py-5 !text-2xl"
        onClick={() => {
          setData((d) => ({ ...d, seenIntro: true }));
          reset(data.profiles.length ? { name: 'profiles' } : { name: 'lang' });
        }}
      >
        {t('start')} 🚀
      </Btn>
    </Screen>
  );
}

export function LangSelect() {
  const { setData, go, data } = useStore();
  return (
    <Screen>
      {data.profiles.length > 0 && <TopBar title="" />}
      <div className="pt-[calc(env(safe-area-inset-top)+40px)] text-center">
        <Mascot size={110} mood="happy" />
        <h1 className="mt-2 text-2xl font-black leading-snug text-slate-800">
          Dili seç
          <br />
          Выбери язык
          <br />
          Choose a language
        </h1>
      </div>
      <div className="mt-6 space-y-3">
        {LANGS.map((l, i) => (
          <Btn
            key={l}
            kind={(['primary', 'teal', 'accent'] as const)[i]}
            className="flex w-full items-center gap-4 !py-5 text-left !text-xl"
            onClick={() => {
              setData((d) => ({ ...d, lastLang: l }));
              go({ name: 'register' });
            }}
          >
            <span className="text-4xl">{FLAG[l]}</span>
            {LANG_NAME[l]}
          </Btn>
        ))}
      </div>
    </Screen>
  );
}

export function Register() {
  const { t, setData, reset, data } = useStore();
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | null>(null);
  const [avatar, setAvatar] = useState(AVATARS[0].id);
  const ok = name.trim() && age;
  return (
    <Screen>
      <TopBar title={t('addChild')} />
      <Card className="space-y-6">
        <section>
          <label className="mb-2 block text-lg font-black">{t('yourName')}</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            placeholder={t('namePh')}
            className="w-full rounded-2xl border-2 border-violet-100 px-4 py-3 text-xl font-bold outline-none focus:border-violet-400"
          />
        </section>
        <section>
          <label className="mb-2 block text-lg font-black">{t('yourAge')}</label>
          <div className="grid grid-cols-6 gap-1.5">
            {Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => i + MIN_AGE).map((a) => (
              <button key={a} onClick={() => (sfx.tap(), setAge(a))} className={`rounded-xl py-2.5 text-lg font-black ${age === a ? 'bg-violet-500 text-white' : 'bg-violet-50 text-violet-800'}`}>
                {a}
              </button>
            ))}
          </div>
        </section>
        <section>
          <label className="mb-2 block text-lg font-black">{t('pickAvatar')}</label>
          <div className="grid grid-cols-8 gap-1.5">
            {AVATARS.filter((a) => a.level === 1).map((a) => (
              <button key={a.id} onClick={() => (sfx.tap(), setAvatar(a.id))} className={`aspect-square rounded-xl text-2xl ${avatar === a.id ? 'bg-amber-200 ring-2 ring-amber-400' : 'bg-violet-50'}`}>
                {a.id}
              </button>
            ))}
          </div>
        </section>
        <p className="text-sm font-bold text-slate-500">🔒 {t('privacyNote')}</p>
        <Btn
          kind="success"
          className="w-full"
          disabled={!ok}
          onClick={() => {
            const p = newProfile(name, age!, data.lastLang, avatar);
            setData((d) => ({ ...d, profiles: [...d.profiles, p], activeId: p.id }));
            sfx.win();
            reset({ name: 'home' });
          }}
        >
          ✨ {t('createProfile')}
        </Btn>
      </Card>
    </Screen>
  );
}

export function Profiles() {
  const { t, data, setData, reset, go } = useStore();
  return (
    <Screen>
      <div className="pt-[calc(env(safe-area-inset-top)+28px)]">
        <Logo size={96} />
      </div>
      <h2 className="mb-3 mt-6 px-1 text-xl font-black">{t('whoPlays')}</h2>
      <div className="space-y-3">
        {data.profiles.map((p) => (
          <Card
            key={p.id}
            className="flex items-center gap-4"
            onClick={() => {
              setData((d) => ({ ...d, activeId: p.id, lastLang: p.lang }));
              reset({ name: 'home' });
            }}
          >
            <Avatar emoji={p.avatar} equipped={p.equipped} size={58} />
            <span className="flex-1">
              <span className="block text-lg font-black">{p.name}</span>
              <span className="text-sm font-bold text-slate-500">
                {t('level', { n: levelOf(p.xp).level })} · ⭐ {p.stars} · {FLAG[p.lang]}
              </span>
            </span>
          </Card>
        ))}
        <Btn className="w-full" onClick={() => go({ name: 'lang' })}>
          ➕ {t('addChild')}
        </Btn>
      </div>
    </Screen>
  );
}

/* ---------------- Ana səhifə ---------------- */
export function Home() {
  const { t, go, data, L } = useStore();
  const p = useProfile();
  const lv = levelOf(p.xp);
  const played = (data.weekly[weekKey()] ?? []).some((e) => e.pid === p.id);
  const left = msToWeekEnd();
  const nextWorld = WORLDS.findIndex((w, i) => worldOpen(p.stages, i) && stagesOf(w).some((s) => !(p.stages[s.id] > 0)));
  const nw = WORLDS[Math.max(0, nextWorld)];
  const limit = data.dailyLimit && minutesToday(p) >= data.dailyLimit;
  const disc = useMemo(() => dailyDiscovery(p), [p.id, p.age]);
  const discDone = !!p.awarded[disc.key];
  const missions = dailyMissions(p);
  const misDone = missions.filter((m) => m.value >= m.goal).length;
  const nextAch = ACHIEVEMENTS.find((a) => !p.achievements.includes(a.id));
  const quick = useMemo(() => {
    const plays = (g: GameId) => p.log.filter((a) => a.kind === 'free' && a.ref === g).length;
    return [...EXPLORE_GAMES, ...LOGIC_GAMES, ...PUZZLE_GAMES].filter((g, i, a) => a.indexOf(g) === i).sort((x, y) => plays(x) - plays(y)).slice(0, 6);
  }, [p.log.length]);
  const greet = useMemo(() => {
    const h = new Date().getHours();
    return h < 12 ? '☀️' : h < 18 ? '🌤️' : '🌙';
  }, []);

  return (
    <Screen>
      <header className="flex items-center gap-3 pb-3 pt-[calc(env(safe-area-inset-top)+14px)]">
        <button onClick={() => go({ name: 'profile' })} aria-label={t('profile')}>
          <Avatar emoji={p.avatar} equipped={p.equipped} size={54} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xl font-black text-slate-800">
            {t('hello', { name: p.name })} {greet}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-xs font-black text-violet-600">{t('level', { n: lv.level })}</span>
            <Progress value={lv.progress} className="h-2 flex-1" />
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Pill className="!py-1">🪙 {p.coins}</Pill>
          {p.streak.count > 0 && <span className="text-xs font-black text-orange-600">🔥 {p.streak.count}</span>}
        </div>
      </header>

      {limit ? <Card className="mb-3 !bg-emerald-50 text-center font-extrabold text-emerald-800">{t('limitReached')}</Card> : null}

      {/* Əsas kart: macəraya davam */}
      <div className="bk-pop relative overflow-hidden rounded-[30px] bg-violet-600 p-5 text-white shadow-[0_10px_30px_rgba(91,60,200,.35)]">
        <span className="pointer-events-none absolute -right-4 -top-6 text-[120px] opacity-20" aria-hidden>
          {nw.emoji}
        </span>
        <p className="text-sm font-extrabold opacity-90">{t('heroAsk')}</p>
        <h2 className="mt-1 text-2xl font-black leading-tight">{L(nw.name)}</h2>
        <p className="text-sm font-bold opacity-80">
          ⭐ {stagesOf(nw).reduce((s, x) => s + (p.stages[x.id] ?? 0), 0)} / {stagesOf(nw).length * 3}
        </p>
        <Btn kind="accent" className="mt-4 w-full" onClick={() => go({ name: 'world', id: nw.id })}>
          ▶ {t('continueAdventure')}
        </Btn>
      </div>

      {/* Günün kəşfi + missiyalar */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Card onClick={() => go({ name: 'discovery' })} className="flex min-h-[150px] flex-col justify-between !bg-amber-50">
          <div className="flex items-start justify-between">
            <span className="text-5xl">{discDone ? disc.emoji : '🌟'}</span>
            {discDone && <span className="text-lg">✅</span>}
          </div>
          <span>
            <span className="block font-black leading-tight text-slate-800">{t('discovery')}</span>
            <span className="text-xs font-bold text-slate-600">{discDone ? L(disc.title) : t('discoveryNew')}</span>
          </span>
        </Card>
        <Card onClick={() => go({ name: 'daily' })} className="flex min-h-[150px] flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="text-5xl">🎯</span>
            <span className="rounded-full bg-violet-50 px-2 py-0.5 text-sm font-black text-violet-700">
              {misDone}/{missions.length}
            </span>
          </div>
          <span>
            <span className="block font-black leading-tight text-slate-800">{t('missions')}</span>
            <span className="mt-1 flex gap-1">
              {missions.map((m) => (
                <span key={m.id} className={`h-1.5 flex-1 rounded-full ${m.value >= m.goal ? 'bg-emerald-500' : 'bg-violet-100'}`} />
              ))}
            </span>
          </span>
        </Card>
      </div>

      {/* Sürətli oyunlar */}
      <div className="mb-2 mt-5 flex items-center justify-between px-1">
        <h2 className="text-lg font-black text-slate-800">{t('quickGames')}</h2>
        <button onClick={() => go({ name: 'gameshub' })} className="text-sm font-black text-violet-600">
          {t('seeAll')} ›
        </button>
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
        {quick.map((g, i) => (
          <Card key={g} onClick={() => go({ name: 'game', session: { kind: 'free', game: g }, game: g })} className="!w-[128px] shrink-0 snap-start !p-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-50 text-3xl">{GAME_EMOJI[g]}</span>
            <span className="mt-2 block text-sm font-black leading-tight text-slate-800">{t(gameTitleKey(g))}</span>
            {i === 0 && <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-700">{t('recommended')}</span>}
          </Card>
        ))}
      </div>

      {/* Dünyanı kəşf et */}
      <Card onClick={() => go({ name: 'passport' })} className="mt-3 flex items-center gap-4 !bg-sky-50">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-3xl">🌍</span>
        <div className="flex-1">
          <div className="text-lg font-black text-slate-800">{t('passport')}</div>
          <div className="text-sm font-bold text-slate-500">{t('passportSub', { n: stampsOf(p.awarded), m: TRAVEL.length })}</div>
        </div>
        <span className="text-2xl text-slate-400">›</span>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Tile emoji="📚" title={t('categories')} tint="!bg-white" onClick={() => go({ name: 'categories' })} />
        <Tile emoji="🎯" title={t('modes')} tint="!bg-white" small={t('modesShort')} onClick={() => go({ name: 'modes' })} />
      </div>

      {/* Həftənin viktorinası */}
      <Card onClick={() => go({ name: 'weekly' })} className="mt-3 flex items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-50 text-3xl">🏆</span>
        <div className="flex-1">
          <div className="font-black text-slate-800">{t('weeklyQuiz')}</div>
          <div className="text-sm font-bold text-slate-500">{played ? '✅ ' + t('weeklyPlayed') : t('endsIn', { d: Math.floor(left / 864e5), h: Math.floor((left % 864e5) / 36e5) })}</div>
        </div>
        <span className="text-2xl text-slate-400">›</span>
      </Card>

      {/* Növbəti nailiyyət */}
      {nextAch && (
        <Card onClick={() => go({ name: 'achievements' })} className="mt-3 flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-3xl grayscale-[40%]">{nextAch.emoji}</span>
          <div className="flex-1">
            <div className="text-xs font-black uppercase tracking-wide text-slate-500">{t('nextAchievement')}</div>
            <div className="font-black text-slate-800">{t(('a_' + nextAch.id) as StrKey)}</div>
          </div>
          <span className="text-sm font-black text-amber-600">+{nextAch.coins} 🪙</span>
        </Card>
      )}
    </Screen>
  );
}

function Tile({ emoji, title, tint, onClick, small }: { emoji: string; title: string; tint: string; onClick: () => void; small?: string }) {
  return (
    <Card onClick={onClick} className={`flex min-h-[110px] flex-col justify-between ${tint}`}>
      <span className="text-4xl">{emoji}</span>
      <span>
        <span className="block font-black leading-tight text-slate-800">{title}</span>
        {small && <span className="text-xs font-bold text-slate-600">{small}</span>}
      </span>
    </Card>
  );
}
function SmallBtn({ emoji, label, onClick }: { emoji: string; label: string; onClick: () => void }) {
  return (
    <Card onClick={onClick} className="text-center !p-3">
      <div className="text-2xl">{emoji}</div>
      <div className="mt-1 text-xs font-extrabold leading-tight text-slate-600">{label}</div>
    </Card>
  );
}

/* ---------------- Kateqoriyalar ---------------- */
export function Categories() {
  const { t, go } = useStore();
  const p = useProfile();
  const g = ageGroupOf(p.age);
  return (
    <Screen>
      <TopBar title={t('categories')} />
      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.map((c) => {
          const st = p.stats.byCat[c];
          const count = BANK.filter((q) => q.cat === c && q.ages.includes(g)).length;
          return (
            <Card key={c} onClick={() => go({ name: 'quiz', session: { kind: 'category', cat: c } })} className={`flex min-h-[130px] flex-col justify-between ${CAT_TINT[c]}`}>
              <span className="text-4xl">{CAT_EMOJI[c]}</span>
              <span>
                <span className="block font-black leading-tight text-slate-800">{t(('cat_' + c) as StrKey)}</span>
                <span className="text-xs font-bold text-slate-600">
                  {st ? `✔ ${st.ok}/${st.n}` : `${count}+`}
                </span>
              </span>
            </Card>
          );
        })}
      </div>
    </Screen>
  );
}

/* ---------------- Macəra xəritəsi ---------------- */
export function MapScreen() {
  const { t, go, L } = useStore();
  const p = useProfile();
  return (
    <Screen>
      <TopBar title={t('adventure')} right={<Pill>⭐ {p.stars}</Pill>} />
      <div className="relative">
        <div className="absolute bottom-10 left-1/2 top-10 w-2 -translate-x-1/2 rounded-full bg-[repeating-linear-gradient(180deg,#c4b5fd_0_14px,transparent_14px_26px)]" />
        <div className="relative space-y-5">
          {WORLDS.map((w, i) => {
            const open = worldOpen(p.stages, i);
            const st = stagesOf(w);
            const done = st.filter((s) => (p.stages[s.id] ?? 0) > 0).length;
            const stars = st.reduce((s, x) => s + (p.stages[x.id] ?? 0), 0);
            return (
              <div key={w.id} className={`flex ${i % 2 ? 'justify-end' : 'justify-start'}`}>
                <Card disabled={!open} onClick={() => go({ name: 'world', id: w.id })} className={`w-[78%] bg-gradient-to-br ${w.grad} ${open ? '' : 'grayscale'}`}>
                  <div className="flex items-center gap-3">
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/70 text-4xl">{open ? w.emoji : '🔒'}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-slate-700">
                        {t('world')} {i + 1}
                      </div>
                      <div className="font-black leading-tight text-slate-900">{L(w.name)}</div>
                      <div className="mt-1 text-sm font-bold text-slate-700">{open ? `${done}/${st.length} · ⭐ ${stars}` : t('worldLocked')}</div>
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </Screen>
  );
}

export function WorldScreen({ id }: { id: string }) {
  const { t, go, L, pushToast } = useStore();
  const p = useProfile();
  const w = WORLDS.find((x) => x.id === id)!;
  const list = stagesOf(w);
  const cur = list.findIndex((s, i) => stageOpen(p.stages, list, i) && !(p.stages[s.id] > 0));
  return (
    <Screen>
      <TopBar title={`${w.emoji} ${L(w.name)}`} />
      <div className={`mb-4 rounded-[28px] bg-gradient-to-br p-4 ${w.grad}`}>
        <Brainy text={`${L(w.name)} · ⭐ ${list.reduce((s, x) => s + (p.stages[x.id] ?? 0), 0)} / ${list.length * 3}`} mood="happy" size={64} />
      </div>
      <div className="space-y-3">
        {list.map((s, i) => {
          const open = stageOpen(p.stages, list, i);
          const stars = p.stages[s.id] ?? 0;
          const label = s.kind === 'boss' ? t('boss') : t('stage', { n: i + 1 });
          const sub = s.kind === 'game' ? `${GAME_EMOJI[s.game]} ${t(gameTitleKey(s.game))}` : s.kind === 'boss' ? '⚔️ ' + t('nQuestions', { n: 10 }) : '❓ ' + t('nQuestions', { n: s.n });
          return (
            <Card
              key={s.id}
              disabled={!open}
              onClick={() => {
                if (!open) return pushToast({ emoji: '🔒', title: t('stageLocked') });
                const session = { kind: 'stage' as const, worldId: w.id, idx: i };
                go(s.kind === 'game' ? { name: 'game', session, game: s.game } : { name: 'quiz', session });
              }}
              className={`flex items-center gap-4 ${i === cur ? 'bk-pulse ring-2 ring-amber-300' : ''} ${s.kind === 'boss' ? '!bg-gradient-to-r !from-amber-100 !to-rose-100' : ''}`}
            >
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl font-black text-white ${open ? (s.kind === 'boss' ? 'bg-rose-500' : 'bg-violet-500') : 'bg-slate-300'}`}>
                {open ? (s.kind === 'boss' ? '👑' : i + 1) : '🔒'}
              </span>
              <span className="flex-1">
                <span className="block font-black">{label}</span>
                <span className="text-sm font-bold text-slate-500">{sub}</span>
              </span>
              {open && <Stars n={stars} className="text-lg" />}
            </Card>
          );
        })}
      </div>
    </Screen>
  );
}

/* ---------------- Mini oyunlar ---------------- */
export function GamesScreen({ kind }: { kind: 'logic' | 'puzzle' }) {
  const { t, go } = useStore();
  const list = kind === 'logic' ? LOGIC_GAMES : PUZZLE_GAMES;
  return (
    <Screen>
      <TopBar title={kind === 'logic' ? t('logicGames') : t('puzzleWorld')} />
      <div className="grid grid-cols-2 gap-3">
        {list.map((g) => (
          <Card key={g} onClick={() => go({ name: 'game', session: { kind: 'free', game: g }, game: g })} className="flex min-h-[120px] flex-col justify-between">
            <span className="text-4xl">{GAME_EMOJI[g]}</span>
            <span className="font-black leading-tight text-slate-800">{t(gameTitleKey(g))}</span>
          </Card>
        ))}
      </div>
    </Screen>
  );
}

/* ---------------- Günün tapşırığı ---------------- */
export function Daily() {
  const { t, go, award, updateProfile } = useStore();
  const p = useProfile();
  const d = p.daily;
  const parts = [
    { key: 'logic' as const, label: t('daily_logic'), v: d.logic, max: DAILY_TARGET.logic, e: '🧠' },
    { key: 'math' as const, label: t('daily_math'), v: d.math, max: DAILY_TARGET.math, e: '🔢' },
    { key: 'general' as const, label: t('daily_general'), v: d.general, max: DAILY_TARGET.general, e: '🌍' },
    { key: 'puzzle' as const, label: t('daily_puzzle'), v: d.puzzle ? 1 : 0, max: 1, e: '🧩' },
  ];
  const complete = dailyComplete(d);
  const puzzleGame = (['slide', 'memory', 'find', 'diff'] as const)[new Date().getDate() % 4];
  return (
    <Screen>
      <TopBar title={t('dailyTask')} />
      <Brainy text={complete && d.claimed ? t('dailyDone') : t('dailyIntro')} mood={complete ? 'cheer' : 'happy'} />
      <div className="mt-4 space-y-3">
        {parts.map((x) => {
          const done = x.v >= x.max;
          return (
            <Card
              key={x.key}
              disabled={done}
              onClick={() =>
                x.key === 'puzzle'
                  ? go({ name: 'game', session: { kind: 'daily', part: 'puzzle' }, game: puzzleGame })
                  : go({ name: 'quiz', session: { kind: 'daily', part: x.key } })
              }
              className="flex items-center gap-4"
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-100 text-3xl">{done ? '✅' : x.e}</span>
              <span className="flex-1">
                <span className="block font-black">{x.label}</span>
                <Progress value={x.v / x.max} className="mt-2" color={done ? 'bg-emerald-500' : 'bg-amber-400'} />
              </span>
            </Card>
          );
        })}
      </div>
      {complete && !d.claimed && (
        <Btn
          kind="accent"
          className="mt-5 w-full !py-5 !text-xl"
          onClick={() => {
            award(`daily:${d.date}`, { coins: 30, stars: 3, xp: 100 }, { emoji: '🎁', title: t('dailyTask') });
            updateProfile((x) => ({ ...x, daily: { ...x.daily, claimed: true } }));
          }}
        >
          🎁 {t('dailyBonus')}
        </Btn>
      )}

      {/* Missiyalar — irəliləyiş yalnız faktiki fəaliyyətdən */}
      <h2 className="mb-2 mt-6 px-1 text-lg font-black text-slate-800">🎯 {t('missions')}</h2>
      <div className="space-y-3">
        {[...dailyMissions(p), weeklyMission(p)].map((m) => {
          const done = m.value >= m.goal;
          const claimed = !!p.awarded[m.claimKey];
          const weekly = m.id.startsWith('w_');
          const route = MISSION_ROUTE[m.id];
          return (
            <Card key={m.id} onClick={!done && route ? () => go(route) : undefined} className="flex items-center gap-4">
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl ${weekly ? 'bg-sky-100' : 'bg-violet-50'}`}>{claimed ? '✅' : m.emoji}</span>
              <span className="min-w-0 flex-1">
                {weekly && <span className="block text-[11px] font-black uppercase tracking-wide text-sky-600">{t('weeklyMission')}</span>}
                <span className="block font-black leading-snug">{t(m.key, { n: m.goal })}</span>
                <span className="mt-1 flex items-center gap-2">
                  <Progress value={m.value / m.goal} className="flex-1" color={done ? 'bg-emerald-500' : 'bg-violet-400'} />
                  <span className="text-xs font-black text-slate-500">
                    {m.value}/{m.goal}
                  </span>
                </span>
              </span>
              {done && !claimed && (
                <span
                  role="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    award(m.claimKey, weekly ? WEEKLY_REWARD : MISSION_REWARD, { emoji: m.emoji, title: t('missionDone') });
                  }}
                  className="rounded-2xl bg-amber-400 px-3 py-2 text-sm font-black text-amber-950 shadow-[0_3px_0_#d08a00]"
                >
                  🎁 {t('claim')}
                </span>
              )}
            </Card>
          );
        })}
      </div>
    </Screen>
  );
}

const MISSION_ROUTE: Record<string, import('../lib/store').Route> = {
  discover: { name: 'discovery' },
  country: { name: 'passport' },
  w_stamps: { name: 'passport' },
  detective: { name: 'game', session: { kind: 'free', game: 'detective' }, game: 'detective' },
  logic: { name: 'gameshub' },
  learn: { name: 'modes' },
  answer: { name: 'categories' },
};

export { FLAG, LANG_NAME, CAT_EMOJI };
export const ALL_AGE_GROUPS = AGE_GROUPS;
