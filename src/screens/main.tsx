import { Emo } from '../components/Emo';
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
import { Avatar, Brainy, Btn, Card, IconTile, Pill, Progress, Row, Screen, Section, Stars, TopBar } from '../components/ui';
import { Logo, Mascot } from '../components/Mascot';
import { gameTitleKey } from './play';
import type { StrKey } from '../i18n/strings';
import { sfx } from '../lib/sound';

const FLAG: Record<Lang, string> = { az: '🇦🇿', ru: '🇷🇺', en: '🇬🇧' };
const LANG_NAME: Record<Lang, string> = { az: 'Azərbaycanca', ru: 'Русский', en: 'English' };
const CAT_EMOJI: Record<string, string> = { general: '🌍', azerbaijan: '🇦🇿', world: '🧳', math: '🔢', logic: '🧠', colors: '🎨', time: '⏰', language: '🔤', it: '💻' };
export const CAT_TINT: Record<string, string> = { general: '!bg-sky-50', azerbaijan: '!bg-emerald-50', world: '!bg-orange-50', math: '!bg-brand-50', logic: '!bg-rose-50', colors: '!bg-pink-50', time: '!bg-amber-50', language: '!bg-teal-50', it: '!bg-indigo-50' };

/* ---------------- Açılış / qarşılama ---------------- */
const INTRO: { emoji: string; key: StrKey; tint: string }[] = [
  { emoji: '🗺️', key: 'introAdventure', tint: 'bg-brand-100' },
  { emoji: '🌍', key: 'introWorld', tint: 'bg-sky-100' },
  { emoji: '🧩', key: 'introGames', tint: 'bg-amber-100' },
];
export function Welcome() {
  const { t, setData, reset, data } = useStore();
  return (
    <Screen className="flex flex-col">
      <div className="flex flex-1 flex-col items-center pt-[calc(env(safe-area-inset-top)+40px)] text-center">
        <Logo size={140} />
        <p className="mt-2 text-lg font-extrabold text-brand-600">{t('appTagline')}</p>
        <div className="mt-8 w-full space-y-3 text-left">
          {INTRO.map((x, i) => (
            <div key={x.key} className="bk-surface bk-pop flex items-center gap-4 rounded-3xl p-4" style={{ animationDelay: `${120 + i * 90}ms` }}>
              <IconTile emoji={x.emoji} tint={x.tint} />
              <span className="font-extrabold leading-snug text-ink">{t(x.key)}</span>
            </div>
          ))}
        </div>
      </div>
      <Btn
        kind="accent"
        className="mb-6 mt-8 w-full !py-4 !text-xl"
        onClick={() => {
          setData((d) => ({ ...d, seenIntro: true }));
          reset(data.profiles.length ? { name: 'profiles' } : { name: 'lang' });
        }}
      >
        {t('start')} →
      </Btn>
    </Screen>
  );
}

export function LangSelect() {
  const { setData, go, data } = useStore();
  const pick = (l: Lang) => {
    setData((d) => ({ ...d, lastLang: l }));
    go({ name: 'register' });
  };
  return (
    <Screen>
      {data.profiles.length > 0 && <TopBar title="" />}
      <div className="pt-[calc(env(safe-area-inset-top)+36px)] text-center">
        <Mascot size={104} mood="happy" />
        <h1 className="mt-3 text-2xl font-black leading-snug text-ink">Dili seç · Выбери язык · Choose a language</h1>
        <div className="mx-auto mt-3 flex max-w-[200px] gap-1.5" aria-hidden>
          <span className="h-1.5 flex-1 rounded-full bg-brand-500" />
          <span className="h-1.5 flex-1 rounded-full bg-brand-100" />
        </div>
      </div>
      <div className="mt-6 space-y-3">
        {LANGS.map((l) => (
          <Row key={l} emoji={FLAG[l]} tint="bg-page" title={<span className="text-xl">{LANG_NAME[l]}</span>} onClick={() => pick(l)} />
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
  const label = 'mb-2 block text-base font-black text-ink';
  return (
    <Screen>
      <TopBar title={t('addChild')} />
      <div className="mx-auto -mt-2 mb-4 flex max-w-[200px] gap-1.5" aria-hidden>
        <span className="h-1.5 flex-1 rounded-full bg-brand-500" />
        <span className="h-1.5 flex-1 rounded-full bg-brand-500" />
      </div>
      <div className="mb-3 flex justify-center">
        <Avatar emoji={avatar} size={72} />
      </div>
      <Card className="space-y-5">
        <section>
          <label htmlFor="child-name" className={label}>
            {t('yourName')}
          </label>
          <input
            id="child-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={(e) => setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)}
            maxLength={20}
            autoComplete="off"
            enterKeyHint="done"
            placeholder={t('namePh')}
            className="w-full rounded-2xl border-2 border-line bg-page px-4 py-3 text-xl font-bold text-ink outline-none focus:border-brand-500 focus:bg-white"
          />
        </section>
        <section>
          <span className={label}>{t('yourAge')}</span>
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => i + MIN_AGE).map((a) => (
              <button
                key={a}
                aria-pressed={age === a}
                onClick={() => (sfx.tap(), setAge(a))}
                className={`bk-press h-12 rounded-xl text-lg font-black ${age === a ? 'bg-brand-600 text-white shadow-[0_3px_0_#4527c4]' : 'bg-page text-ink'}`}
              >
                {a}
              </button>
            ))}
          </div>
        </section>
        <section>
          <span className={label}>{t('pickAvatar')}</span>
          <div className="grid grid-cols-6 gap-2">
            {AVATARS.filter((a) => a.level === 1).map((a) => (
              <button
                key={a.id}
                aria-pressed={avatar === a.id}
                onClick={() => (sfx.tap(), setAvatar(a.id))}
                className={`bk-press aspect-square rounded-xl text-2xl ${avatar === a.id ? 'bg-amber-100 ring-2 ring-amber-400' : 'bg-page'}`}
              >
                {a.id}
              </button>
            ))}
          </div>
        </section>
        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">🔒 {t('privacyNote')}</p>
      </Card>
      {/* Düymə həmişə ekranın altında görünür — aşağı sürüşdürməyə ehtiyac yoxdur */}
      <div
        className="sticky bottom-0 z-20 -mx-4 mt-4 bg-page/95 px-4 pt-3 backdrop-blur"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}
      >
        {!ok && <p className="mb-2 text-center text-sm font-bold text-muted">{!name.trim() ? t('yourName') : t('yourAge')} ↑</p>}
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
          {t('createProfile')} ✓
        </Btn>
      </div>
    </Screen>
  );
}

export function Profiles() {
  const { t, data, setData, reset, go } = useStore();
  return (
    <Screen>
      <div className="flex justify-center pt-[calc(env(safe-area-inset-top)+24px)]">
        <Logo size={92} />
      </div>
      <h2 className="mb-3 mt-6 px-1 text-xl font-black text-ink">{t('whoPlays')}</h2>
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
            <span className="min-w-0 flex-1">
              <span className="block truncate text-lg font-black text-ink">{p.name}</span>
              <span className="text-sm font-bold text-muted">
                {t('level', { n: levelOf(p.xp).level })} · ⭐ {p.stars} · {FLAG[p.lang]}
              </span>
            </span>
            <span className="text-2xl text-slate-300" aria-hidden>
              ›
            </span>
          </Card>
        ))}
        <Btn kind="ghost" className="w-full" onClick={() => go({ name: 'lang' })}>
          + {t('addChild')}
        </Btn>
      </div>
    </Screen>
  );
}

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
  const openMistakes = Object.values(p.mistakes ?? {}).filter((m) => m.r < 2).length;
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
          <div className="truncate text-xl font-black text-ink">
            {t('hello', { name: p.name })} {greet}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-xs font-black text-brand-600">{t('level', { n: lv.level })}</span>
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
      <div className="bk-pop relative overflow-hidden rounded-[30px] bg-brand-600 p-5 text-white shadow-[0_10px_30px_rgba(91,60,200,.35)]">
        <Emo e={nw.emoji} className="pointer-events-none absolute -right-4 -top-4 text-[110px] opacity-25" />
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
            <Emo e={discDone ? disc.emoji : '🌟'} className="text-5xl" />
            {discDone && <span className="text-lg">✅</span>}
          </div>
          <span>
            <span className="block font-black leading-tight text-ink">{t('discovery')}</span>
            <span className="text-xs font-bold text-slate-600">{discDone ? L(disc.title) : t('discoveryNew')}</span>
          </span>
        </Card>
        <Card onClick={() => go({ name: 'daily' })} className="flex min-h-[150px] flex-col justify-between">
          <div className="flex items-start justify-between">
            <Emo e="🎯" className="text-5xl" />
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-sm font-black text-brand-700">
              {misDone}/{missions.length}
            </span>
          </div>
          <span>
            <span className="block font-black leading-tight text-ink">{t('missions')}</span>
            <span className="mt-1 flex gap-1">
              {missions.map((m) => (
                <span key={m.id} className={`h-1.5 flex-1 rounded-full ${m.value >= m.goal ? 'bg-emerald-500' : 'bg-brand-100'}`} />
              ))}
            </span>
          </span>
        </Card>
      </div>

      {/* Sürətli oyunlar */}
      <div className="mb-2 mt-5 flex items-center justify-between px-1">
        <h2 className="text-lg font-black text-ink">{t('quickGames')}</h2>
        <button onClick={() => go({ name: 'gameshub' })} className="text-sm font-black text-brand-600">
          {t('seeAll')} ›
        </button>
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
        {quick.map((g, i) => (
          <Card key={g} onClick={() => go({ name: 'game', session: { kind: 'free', game: g }, game: g })} className="!w-[128px] shrink-0 snap-start !p-3">
            <IconTile emoji={GAME_EMOJI[g]} />
            <span className="mt-2 block text-sm font-black leading-tight text-ink">{t(gameTitleKey(g))}</span>
            {i === 0 && <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-700">{t('recommended')}</span>}
          </Card>
        ))}
      </div>

      {/* Dünyanı kəşf et */}
      <Card onClick={() => go({ name: 'passport' })} className="mt-3 flex items-center gap-4 !bg-sky-50">
        <IconTile emoji="🌍" tint="bg-white" />
        <div className="flex-1">
          <div className="text-lg font-black text-ink">{t('passport')}</div>
          <div className="text-sm font-bold text-muted">{t('passportSub', { n: stampsOf(p.awarded), m: TRAVEL.length })}</div>
        </div>
        <span className="text-2xl text-slate-400">›</span>
      </Card>

      {/* Məktəbli dünyası */}
      <Card onClick={() => go({ name: 'school' })} className="mt-3 flex items-center gap-4 !bg-emerald-50">
        <IconTile emoji="🎒" tint="bg-white" />
        <div className="flex-1">
          <div className="text-lg font-black text-ink">{t('school')}</div>
          <div className="text-sm font-bold text-muted">{t('schoolSub')}</div>
        </div>
        <span className="text-2xl text-slate-400">›</span>
      </Card>
      {openMistakes > 0 && (
        <Card onClick={() => go({ name: 'mistakes' })} className="mt-3 flex items-center gap-4 !bg-amber-50">
          <IconTile emoji="🔁" tint="bg-white" />
          <div className="flex-1">
            <div className="font-black text-ink">{t('mistakesTitle')}</div>
            <div className="text-sm font-bold text-muted">{t('mistakesSub', { n: openMistakes })}</div>
          </div>
          <span className="text-2xl text-slate-400">›</span>
        </Card>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Tile emoji="📚" title={t('categories')} tint="!bg-white" onClick={() => go({ name: 'categories' })} />
        <Tile emoji="🎯" title={t('modes')} tint="!bg-white" small={t('modesShort')} onClick={() => go({ name: 'modes' })} />
      </div>

      {/* Həftənin viktorinası */}
      <Card onClick={() => go({ name: 'weekly' })} className="mt-3 flex items-center gap-4">
        <IconTile emoji="🏆" />
        <div className="flex-1">
          <div className="font-black text-ink">{t('weeklyQuiz')}</div>
          <div className="text-sm font-bold text-muted">{played ? '✅ ' + t('weeklyPlayed') : t('endsIn', { d: Math.floor(left / 864e5), h: Math.floor((left % 864e5) / 36e5) })}</div>
        </div>
        <span className="text-2xl text-slate-400">›</span>
      </Card>

      {/* Növbəti nailiyyət */}
      {nextAch && (
        <Card onClick={() => go({ name: 'achievements' })} className="mt-3 flex items-center gap-4">
          <IconTile emoji={nextAch.emoji} tint="bg-amber-50" />
          <div className="flex-1">
            <div className="text-xs font-black uppercase tracking-wide text-muted">{t('nextAchievement')}</div>
            <div className="font-black text-ink">{t(('a_' + nextAch.id) as StrKey)}</div>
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
        <span className="block font-black leading-tight text-ink">{title}</span>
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
          const r = st && st.n ? st.ok / st.n : 0;
          return (
            <Card key={c} onClick={() => go({ name: 'quiz', session: { kind: 'category', cat: c } })} className="flex min-h-[148px] flex-col justify-between">
              <IconTile emoji={CAT_EMOJI[c]} tint={CAT_TINT[c].replace('!', '')} />
              <span className="mt-3 block">
                <span className="block font-black leading-tight text-ink">{t(('cat_' + c) as StrKey)}</span>
                {st ? (
                  <span className="mt-2 flex items-center gap-2">
                    <Progress value={r} className="h-1.5 flex-1" color={r >= 0.7 ? 'bg-emerald-500' : 'bg-amber-400'} />
                    <span className="text-xs font-black text-muted">{Math.round(r * 100)}%</span>
                  </span>
                ) : (
                  <span className="mt-1 block text-xs font-bold text-muted">{t('nQuestions', { n: count })}</span>
                )}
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
      <div className="relative pb-4">
        {/* yol */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
          <path d="M28 4 C 80 14, 80 22, 72 30 S 20 42, 28 54 S 80 66, 72 78 S 30 92, 28 98" fill="none" stroke="#d9d1ff" strokeWidth="1.6" strokeDasharray="3 2.4" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 6 }} />
        </svg>
        <div className="relative space-y-4">
          {WORLDS.map((w, i) => {
            const open = worldOpen(p.stages, i);
            const st = stagesOf(w);
            const done = st.filter((s) => (p.stages[s.id] ?? 0) > 0).length;
            const stars = st.reduce((s, x) => s + (p.stages[x.id] ?? 0), 0);
            const complete = done === st.length;
            return (
              <div key={w.id} className={`flex ${i % 2 ? 'justify-end' : 'justify-start'}`}>
                <Card disabled={!open} onClick={() => go({ name: 'world', id: w.id })} className="w-[80%]">
                  <div className="flex items-center gap-3">
                    <IconTile emoji={open ? w.emoji : '🔒'} tint={open ? w.grad : 'bg-slate-100'} size="lg" className={open ? '' : 'grayscale'} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black uppercase tracking-wide text-muted">
                        {t('world')} {i + 1} {complete && '· ✓'}
                      </div>
                      <div className="font-black leading-tight text-ink">{L(w.name)}</div>
                      {open ? (
                        <div className="mt-1.5 flex items-center gap-2">
                          <Progress value={done / st.length} className="h-1.5 flex-1" color={complete ? 'bg-emerald-500' : 'bg-brand-500'} />
                          <span className="text-xs font-black text-muted">⭐ {stars}</span>
                        </div>
                      ) : (
                        <div className="mt-1 text-sm font-bold text-muted">{t('worldLocked')}</div>
                      )}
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
  const stars = list.reduce((s, x) => s + (p.stages[x.id] ?? 0), 0);
  return (
    <Screen>
      <TopBar title={L(w.name)} />
      <div className={`mb-5 flex items-center gap-4 rounded-3xl p-5 ${w.grad}`}>
        <Emo e={w.emoji} className="text-6xl" />
        <div className="flex-1">
          <div className="text-sm font-black text-ink/70">{t('stagesDone')}</div>
          <div className="text-2xl font-black text-ink">
            {list.filter((s) => (p.stages[s.id] ?? 0) > 0).length}/{list.length} · ⭐ {stars}/{list.length * 3}
          </div>
          <Progress value={stars / (list.length * 3)} className="mt-2 !bg-white/70" color="bg-amber-400" />
        </div>
      </div>
      <ol className="relative space-y-3 pl-2">
        <span className="absolute bottom-6 left-[38px] top-6 w-1 rounded-full bg-brand-100" aria-hidden />
        {list.map((s, i) => {
          const open = stageOpen(p.stages, list, i);
          const st = p.stages[s.id] ?? 0;
          const label = s.kind === 'boss' ? t('boss') : t('stage', { n: i + 1 });
          const sub = s.kind === 'game' ? `${GAME_EMOJI[s.game]} ${t(gameTitleKey(s.game))}` : s.kind === 'boss' ? '⚔️ ' + t('nQuestions', { n: 10 }) : '❓ ' + t('nQuestions', { n: s.n });
          const isCur = i === cur;
          return (
            <li key={s.id} className="relative">
              <Card
                disabled={!open}
                onClick={() => {
                  if (!open) return pushToast({ emoji: '🔒', title: t('stageLocked') });
                  const session = { kind: 'stage' as const, worldId: w.id, idx: i };
                  go(s.kind === 'game' ? { name: 'game', session, game: s.game } : { name: 'quiz', session });
                }}
                className={`flex items-center gap-4 ${isCur ? 'ring-2 ring-amber-300' : ''}`}
              >
                <span
                  className={`relative grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl font-black ${
                    !open ? 'bg-slate-100 text-slate-400' : st > 0 ? 'bg-emerald-500 text-white' : s.kind === 'boss' ? 'bg-rose-500 text-white' : 'bg-brand-600 text-white'
                  } ${isCur ? 'bk-pulse' : ''}`}
                >
                  {!open ? '🔒' : st > 0 ? '✓' : s.kind === 'boss' ? '👑' : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-black text-ink">{label}</span>
                  <span className="text-sm font-bold text-muted">{sub}</span>
                </span>
                {open && <Stars n={st} className="text-base" />}
              </Card>
            </li>
          );
        })}
      </ol>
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
            <span className="font-black leading-tight text-ink">{t(gameTitleKey(g))}</span>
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
              <IconTile emoji={done ? '✅' : x.e} tint="bg-amber-100" />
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
      <h2 className="mb-2 mt-6 px-1 text-lg font-black text-ink">🎯 {t('missions')}</h2>
      <div className="space-y-3">
        {[...dailyMissions(p), weeklyMission(p)].map((m) => {
          const done = m.value >= m.goal;
          const claimed = !!p.awarded[m.claimKey];
          const weekly = m.id.startsWith('w_');
          const route = MISSION_ROUTE[m.id];
          return (
            <Card key={m.id} onClick={!done && route ? () => go(route) : undefined} className="flex items-center gap-4">
              <IconTile emoji={claimed ? '✅' : m.emoji} tint={weekly ? 'bg-sky-100' : 'bg-brand-50'} />
              <span className="min-w-0 flex-1">
                {weekly && <span className="block text-[11px] font-black uppercase tracking-wide text-sky-600">{t('weeklyMission')}</span>}
                <span className="block font-black leading-snug">{t(m.key, { n: m.goal })}</span>
                <span className="mt-1 flex items-center gap-2">
                  <Progress value={m.value / m.goal} className="flex-1" color={done ? 'bg-emerald-500' : 'bg-brand-500'} />
                  <span className="text-xs font-black text-muted">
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
