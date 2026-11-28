import { useState } from 'react';
import { useProfile, useStore } from '../lib/store';
import { CATEGORIES, LANGS, type Lang, type Profile } from '../lib/types';
import { levelOf, newProfile } from '../lib/progress';
import { addDays, dateKey, pinHash } from '../lib/util';
import { AVATARS, ACCESSORIES } from '../data/cosmetics';
import { WORLDS, stagesOf } from '../data/worlds';
import { Avatar, Btn, Card, IconTile, PageHeader, Pill, Progress, Screen, Section, TopBar } from '../components/ui';
import { Logo } from '../components/Mascot';
import type { StrKey } from '../i18n/strings';
import { insights, period, type Period } from '../lib/insights';
import { skillLevel } from '../engine/adaptive';
import { SUBJECTS, SUBJECT_BY_ID } from '../data/curriculum';
import { TOPIC_BY_ID } from '../engine/school';
import { strongTopics, subjectMistakes, subjectProgress, weakTopics, weekActivity } from '../engine/schoolbank';
import { WORLD } from '../data/worlds';
import { TRAVEL, TRAVEL_BY_ID, stampsOf } from '../data/travel';
import { LANDMARKS, landmarksOf } from '../data/landmarks';
import { FLAG, LANG_NAME } from './main';
import { sfx } from '../lib/sound';

/* ---------------- PIN klaviaturası ---------------- */
function PinPad({ title, error, onDone }: { title: string; error?: string; onDone: (pin: string) => void }) {
  const [v, setV] = useState('');
  const press = (d: string) => {
    sfx.tap();
    const nv = (v + d).slice(0, 4);
    setV(nv);
    if (nv.length === 4) setTimeout(() => (onDone(nv), setV('')), 150);
  };
  return (
    <Card className="text-center">
      <IconTile emoji="🔐" tint="bg-slate-100" size="lg" className="mx-auto" />
      <p className="mt-3 text-lg font-black text-ink">{title}</p>
      <div className="my-4 flex justify-center gap-3" aria-label={`${v.length}/4`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-4 w-4 rounded-full transition ${i < v.length ? 'scale-110 bg-slate-800' : 'bg-slate-200'}`} />
        ))}
      </div>
      {error && <p className="bk-shake mb-2 font-bold text-rose-600">{error}</p>}
      <div className="mx-auto grid max-w-[264px] grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((d) =>
          d ? (
            <button key={d} aria-label={d === '⌫' ? 'delete' : d} onClick={() => (d === '⌫' ? setV(v.slice(0, -1)) : press(d))} className="bk-press h-14 rounded-2xl bg-slate-100 text-2xl font-black text-ink active:bg-slate-200">
              {d}
            </button>
          ) : (
            <span key="x" />
          ),
        )}
      </div>
    </Card>
  );
}

/* ---------------- Valideyn bölməsi ---------------- */
export function Parent() {
  const { t, data, setData } = useStore();
  const [ok, setOk] = useState(false);
  const [first, setFirst] = useState<string | null>(null);
  const [err, setErr] = useState('');
  if (!ok) {
    return (
      <Screen>
        <TopBar title={t('parents')} />
        <p className="mb-3 text-center font-bold text-muted">{t('parentGate')}</p>
        {data.pin ? (
          <PinPad title={t('enterPin')} error={err} onDone={(pin) => (pinHash(pin) === data.pin ? setOk(true) : (sfx.bad(), setErr(t('pinWrong'))))} />
        ) : first === null ? (
          <PinPad title={t('createPin')} onDone={(pin) => setFirst(pin)} />
        ) : (
          <PinPad
            title={t('repeatPin')}
            error={err}
            onDone={(pin) => {
              if (pin !== first) {
                sfx.bad();
                setErr(t('pinMismatch'));
                setFirst(null);
                return;
              }
              setData((d) => ({ ...d, pin: pinHash(pin) }));
              setOk(true);
            }}
          />
        )}
      </Screen>
    );
  }
  return <ParentPanel />;
}

function fmtTime(sec: number) {
  const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
  return h ? `${h} h ${m} m` : `${m} m`;
}

function ParentPanel() {
  const { t, data, setData, L, go, replace } = useStore();
  const [pid, setPid] = useState<string | undefined>(data.activeId ?? data.profiles[0]?.id);
  const p = data.profiles.find((x) => x.id === pid);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [renaming, setRenaming] = useState('');
  const [changePin, setChangePin] = useState(false);
  const upd = (fn: (x: Profile) => Profile) => setData((d) => ({ ...d, profiles: d.profiles.map((x) => (x.id === pid ? fn(x) : x)) }));
  const ask = (k: string, act: () => void) => {
    if (confirm === k) {
      act();
      setConfirm(null);
    } else setConfirm(k);
  };
  if (changePin)
    return (
      <Screen>
        <TopBar title={t('changePin')} onBack={() => setChangePin(false)} />
        <PinPad
          title={t('createPin')}
          onDone={(pin) => {
            setData((d) => ({ ...d, pin: pinHash(pin) }));
            setChangePin(false);
          }}
        />
      </Screen>
    );
  const days = Array.from({ length: 7 }, (_, i) => addDays(dateKey(), i - 6));
  const mins = days.map((d) => Math.round((p?.stats.days[d]?.sec ?? 0) / 60));
  const maxM = Math.max(10, ...mins);
  const cats = p ? CATEGORIES.map((c) => ({ c, s: p.stats.byCat[c] })).filter((x) => x.s && x.s.n >= 3).map((x) => ({ c: x.c, r: x.s!.ok / x.s!.n, n: x.s!.n })) : [];
  const best = [...cats].sort((a, b) => b.r - a.r).filter((x) => x.r >= 0.6).slice(0, 2);
  const weak = [...cats].sort((a, b) => a.r - b.r).filter((x) => x.r < 0.7).slice(0, 2);
  const stagesDone = p ? WORLDS.flatMap(stagesOf).filter((s) => (p.stages[s.id] ?? 0) > 0).length : 0;
  const totalStages = WORLDS.flatMap(stagesOf).length;
  return (
    <Screen>
      <TopBar title={t('parents')} />
      <div className="mb-3 rounded-2xl bg-slate-800 px-4 py-3 text-sm font-bold leading-snug text-slate-100">🔒 {t('parentZone')}</div>
      {data.profiles.length > 1 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {data.profiles.map((x) => (
            <button key={x.id} onClick={() => setPid(x.id)} className={`flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 font-black ${pid === x.id ? 'bg-slate-800 text-white' : 'bk-surface'}`}>
              {x.avatar} {x.name}
            </button>
          ))}
        </div>
      )}
      {p && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Stat label={t('totalTime')} value={fmtTime(p.stats.timeSec)} />
            <Stat label={t('answered')} value={String(p.stats.answered)} />
            <Stat label={t('accuracy')} value={p.stats.answered ? `${Math.round((p.stats.correct / p.stats.answered) * 100)}%` : '—'} />
            <Stat label={t('bestStreak')} value={`🔥 ${p.streak.best}`} />
            <Stat label={t('stagesDone')} value={`${stagesDone}/${totalStages}`} />
            <Stat label={t('level', { n: '' }).trim()} value={`${levelOf(p.xp).level} · XP ${p.xp}`} />
            <Stat label={t('statCountries')} value={`🌍 ${stampsOf(p.awarded)}/${TRAVEL.length}`} />
            <Stat label={t('statPlaces')} value={`🏛️ ${landmarksOf(p.awarded).length}/${LANDMARKS.length}`} />
            <Stat label={t('statGames')} value={String(p.stats.games)} />
            <Stat label={t('achievements')} value={`🏅 ${p.achievements.length}`} />
          </div>
          <Section title={t('periodTitle')}>
            <Card className="space-y-2">
              <PeriodRow label={t('today')} r={period(p, 1)} />
              <PeriodRow label={t('last7')} r={period(p, 7)} />
            </Card>
          </Section>
          <Section title={t('insights')}>
            <Card className="space-y-3">
              {insights(p).map((x, i) => {
                const params = Object.fromEntries(Object.entries(x.params ?? {}).map(([k, v]) => [k, typeof v === 'string' && v.startsWith('cat_') ? t(v as StrKey) : v]));
                return (
                  <div key={i} className="flex items-start gap-3">
                    <span className="text-xl">{x.emoji}</span>
                    <div className="flex-1">
                      <p className="font-bold leading-snug text-slate-700">{t(x.key, params)}</p>
                      {x.cat && (x.key === 'insWeak' || x.key === 'insUntried' || x.key === 'insChallenge') && (
                        <button
                          onClick={() => {
                            if (data.activeId !== p.id) setData((d) => ({ ...d, activeId: p.id }));
                            replace({ name: 'home' });
                            go({ name: 'quiz', session: { kind: 'mode', mode: x.key === 'insChallenge' ? 'challenge' : 'learn', cat: x.cat } });
                          }}
                          className="mt-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-black text-brand-700"
                        >
                          {x.key === 'insChallenge' ? '⚡ ' + t('mode_challenge') : '💡 ' + t('mode_learn')} →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </Card>
          </Section>
          <Section title={t('skillTitle')}>
            <Card className="space-y-2">
              {CATEGORIES.filter((c) => (p.stats.byCat[c]?.n ?? 0) >= 3).map((c) => {
                const lv = skillLevel(p, c);
                return (
                  <div key={c} className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700">{t(('cat_' + c) as StrKey)}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-black ${['bg-amber-50 text-amber-700', 'bg-sky-50 text-sky-700', 'bg-emerald-50 text-emerald-700'][lv]}`}>{t((['lvBegin', 'lvGrow', 'lvSure'] as StrKey[])[lv])}</span>
                  </div>
                );
              })}
              {!CATEGORIES.some((c) => (p.stats.byCat[c]?.n ?? 0) >= 3) && <p className="font-bold text-slate-400">{t('noDataYet')}</p>}
            </Card>
          </Section>
          <Section title={t('schoolResults')}>
            <SchoolParent p={p} />
          </Section>
          <Section title={t('recent')}>
            <Card className="space-y-2">
              {p.log.length ? (
                [...p.log]
                  .reverse()
                  .slice(0, 8)
                  .map((a, i) => (
                    <div key={i} className="flex items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 flex-1 truncate font-bold text-slate-700">{activityName(a.kind, a.ref, t, L)}</span>
                      {a.kind !== 'free' && (
                        <span className="font-black text-slate-600">
                          <span className="text-emerald-600">✔ {a.ok}</span> · <span className="text-rose-500">✖ {Math.max(0, a.n - a.ok)}</span>
                        </span>
                      )}
                      <span className="w-20 text-right text-xs font-bold text-slate-400">{fmtWhen(a.at)}</span>
                    </div>
                  ))
              ) : (
                <p className="font-bold text-slate-400">{t('noDataYet')}</p>
              )}
            </Card>
          </Section>
          <Section title={t('weekChart')}>
            <Card>
              <div className="flex h-36 items-end gap-2">
                {mins.map((m, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-xs font-black text-brand-600">{m}</span>
                    <div className="w-full rounded-t-lg bg-slate-700" style={{ height: `${(m / maxM) * 100}px`, minHeight: 3 }} />
                    <span className="text-[10px] font-bold text-slate-400">{days[i].slice(8)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </Section>
          <Section title={t('bestTopics')}>
            <Card className="space-y-2">
              {best.length ? best.map((x) => <TopicRow key={x.c} c={x.c} r={x.r} n={x.n} />) : <p className="font-bold text-slate-400">—</p>}
            </Card>
          </Section>
          <Section title={t('weakTopics')}>
            <Card className="space-y-2">
              {weak.length ? weak.map((x) => <TopicRow key={x.c} c={x.c} r={x.r} n={x.n} />) : <p className="font-bold text-slate-400">—</p>}
            </Card>
          </Section>
          <Section title={t('manageProfiles')}>
            <Card className="space-y-3">
              <div className="flex gap-2">
                <input value={renaming} onChange={(e) => setRenaming(e.target.value)} maxLength={20} placeholder={p.name} className="min-w-0 flex-1 rounded-xl border-2 border-line px-3 py-2 font-bold outline-none" />
                <Btn kind="ghost" className="!px-3 !py-2 !text-base" disabled={!renaming.trim()} onClick={() => (upd((x) => ({ ...x, name: renaming.trim() })), setRenaming(''))}>
                  {t('rename')}
                </Btn>
              </div>
              <div className="flex flex-wrap gap-2">
                {LANGS.map((l) => (
                  <button key={l} onClick={() => upd((x) => ({ ...x, lang: l }))} className={`rounded-xl px-3 py-2 font-black ${p.lang === l ? 'bg-brand-500 text-white' : 'bg-brand-50'}`}>
                    {FLAG[l]} {l.toUpperCase()}
                  </button>
                ))}
              </div>
              <Btn
                kind="ghost"
                className="w-full"
                onClick={() =>
                  ask('reset', () =>
                    upd((x) => {
                      const fresh = newProfile(x.name, x.age, x.lang, x.avatar);
                      return { ...fresh, id: x.id, createdAt: x.createdAt };
                    }),
                  )
                }
              >
                {confirm === 'reset' ? '⚠️ ' + t('confirmTap') : '↺ ' + t('resetProgress')}
              </Btn>
              <Btn
                kind="danger"
                className="w-full"
                onClick={() =>
                  ask('del', () => {
                    setData((d) => {
                      const profiles = d.profiles.filter((x) => x.id !== pid);
                      return { ...d, profiles, activeId: d.activeId === pid ? null : d.activeId };
                    });
                    setPid(data.profiles.find((x) => x.id !== pid)?.id);
                  })
                }
              >
                {confirm === 'del' ? '⚠️ ' + t('confirmTap') : '🗑️ ' + t('deleteProfile')}
              </Btn>
            </Card>
          </Section>
        </>
      )}
      <Section title={t('settings')}>
        <Card className="space-y-4">
          <div>
            <div className="mb-2 font-black">{t('dailyLimit')}</div>
            <div className="flex flex-wrap gap-2">
              {[0, 15, 30, 45, 60].map((m) => (
                <button key={m} onClick={() => setData((d) => ({ ...d, dailyLimit: m }))} className={`rounded-xl px-3 py-2 font-black ${data.dailyLimit === m ? 'bg-brand-500 text-white' : 'bg-brand-50'}`}>
                  {m ? t('minutes', { n: m }) : t('noLimit')}
                </button>
              ))}
            </div>
          </div>
          <Toggle label={t('sound')} on={data.sound} set={(v) => setData((d) => ({ ...d, sound: v }))} />
          <Toggle label={t('music')} on={data.music} set={(v) => setData((d) => ({ ...d, music: v }))} />
          <Btn kind="ghost" className="w-full" onClick={() => setChangePin(true)}>
            🔐 {t('changePin')}
          </Btn>
        </Card>
      </Section>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="!p-3">
      <div className="text-xs font-bold text-muted">{label}</div>
      <div className="text-xl font-black text-brand-700">{value}</div>
    </Card>
  );
}
function TopicRow({ c, r, n }: { c: string; r: number; n: number }) {
  const { t } = useStore();
  return (
    <div>
      <div className="flex justify-between text-sm font-black">
        <span>{t(('cat_' + c) as StrKey)}</span>
        <span>
          {Math.round(r * 100)}% · {n}
        </span>
      </div>
      <Progress value={r} color={r >= 0.7 ? 'bg-emerald-500' : 'bg-amber-400'} />
    </div>
  );
}
function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => set(!on)} className="flex min-h-[48px] w-full items-center justify-between">
      <span className="font-black text-ink">{label}</span>
      <span className={`relative h-8 w-14 rounded-full transition ${on ? 'bg-emerald-500' : 'bg-slate-300'}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? 'left-7' : 'left-1'}`} />
      </span>
    </button>
  );
}

/* ---------------- Uşaq tənzimləmələri ---------------- */
export function Settings() {
  const { t, data, setData, updateProfile, reset } = useStore();
  const p = useProfile();
  return (
    <Screen>
      <TopBar title={t('settings')} />
      <h2 className="mb-2 px-1 text-sm font-black uppercase tracking-wide text-muted">{t('language')}</h2>
      <Card>
        <div className="grid grid-cols-3 gap-2">
            {LANGS.map((l: Lang) => (
              <button key={l} aria-pressed={p.lang === l} onClick={() => updateProfile((x) => ({ ...x, lang: l }))} className={`bk-press rounded-2xl py-3 font-black ${p.lang === l ? 'bg-brand-600 text-white' : 'bg-page text-ink'}`}>
                <span className="block text-2xl">{FLAG[l]}</span>
                <span className="text-xs">{LANG_NAME[l]}</span>
              </button>
            ))}
        </div>
      </Card>
      <h2 className="mb-2 mt-6 px-1 text-sm font-black uppercase tracking-wide text-muted">{t('soundSection')}</h2>
      <Card className="divide-y divide-line !py-1">
        <Toggle label={'🔊 ' + t('sound')} on={data.sound} set={(v) => setData((d) => ({ ...d, sound: v }))} />
        <Toggle label={'🎵 ' + t('music')} on={data.music} set={(v) => setData((d) => ({ ...d, music: v }))} />
      </Card>
      <Card className="mt-6 !p-0 !border-0 !shadow-none !bg-transparent">
        <Btn
          kind="ghost"
          className="w-full"
          onClick={() => {
            setData((d) => ({ ...d, activeId: null }));
            reset({ name: 'profiles' });
          }}
        >
          👥 {t('switchChild')}
        </Btn>
      </Card>
    </Screen>
  );
}

/* ---------------- Profil: avatarlar və aksesuarlar ---------------- */
export function ProfileScreen() {
  const { t, updateProfile, L, pushToast, go, reset } = useStore();
  const p = useProfile();
  const lv = levelOf(p.xp);
  return (
    <Screen>
      <PageHeader title={t('profile')} right={<Pill>🪙 {p.coins}</Pill>} />
      <Card className="text-center">
        <Avatar emoji={p.avatar} equipped={p.equipped} size={110} />
        <div className="mt-2 text-2xl font-black">{p.name}</div>
        <div className="font-bold text-muted">
          {t('level', { n: lv.level })} · XP {p.xp}/{lv.next}
        </div>
        <Progress value={lv.progress} className="mx-auto mt-2 max-w-xs" />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Pill>⭐ {p.stars}</Pill>
          <Pill>🏅 {p.achievements.length}</Pill>
          <Pill>🔥 {p.streak.best}</Pill>
          {p.badges.includes('week_champ') && <Pill>🏆 {t('champion')}</Pill>}
        </div>
      </Card>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(
          [
            ['📈', 'learnStats', { name: 'learnstats' }],
            ['🔁', 'mistakesTitle', { name: 'mistakes' }],
            ['🏅', 'achievements', { name: 'achievements' }],
            ['👨‍👩‍👧', 'parents', { name: 'parent' }],
            ['⚙️', 'settings', { name: 'settings' }],
            ['❓', 'help', { name: 'help' }],
          ] as const
        ).map(([e, k, r]) => (
          <Card key={k} onClick={() => go(r)} className="flex items-center gap-3 !p-3">
            <IconTile emoji={e} tint="bg-page" size="sm" />
            <span className="min-w-0 flex-1 text-sm font-black leading-tight text-ink">{t(k)}</span>
          </Card>
        ))}
      </div>
      <Btn kind="ghost" className="mt-3 w-full" onClick={() => reset({ name: 'profiles' })}>
        👥 {t('switchProfile')}
      </Btn>
      <Section title={t('avatars')}>
        <div className="grid grid-cols-5 gap-2">
          {AVATARS.map((a) => {
            const open = lv.level >= a.level;
            return (
              <button
                key={a.id}
                onClick={() => (open ? updateProfile((x) => ({ ...x, avatar: a.id })) : pushToast({ emoji: '🔒', title: t('unlockAt', { n: a.level }) }))}
                className={`bk-press relative aspect-square rounded-2xl text-3xl ${p.avatar === a.id ? 'bg-amber-100 ring-2 ring-amber-400' : 'bk-surface'} ${open ? '' : 'opacity-40 grayscale'}`}
              >
                {a.id}
                {!open && <span className="absolute bottom-0.5 right-1 text-[10px] font-black text-slate-600">L{a.level}</span>}
              </button>
            );
          })}
        </div>
      </Section>
      <Section title={t('accessories')}>
        <div className="grid grid-cols-2 gap-3">
          {ACCESSORIES.map((a) => {
            const owned = p.owned.includes(a.id);
            const on = p.equipped.includes(a.id);
            return (
              <Card key={a.id} className={`flex items-center gap-3 !p-3 ${on ? '!border-emerald-200' : ''}`}>
                <IconTile emoji={a.emoji} tint={owned ? 'bg-emerald-50' : 'bg-page'} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block font-black leading-tight text-ink">{L(a.name)}</span>
                  {owned ? (
                    <button
                      onClick={() => updateProfile((x) => ({ ...x, equipped: on ? x.equipped.filter((e) => e !== a.id) : [...x.equipped, a.id].slice(-2) }))}
                      className={`mt-1 rounded-lg px-2.5 py-1 text-xs font-black ${on ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-50 text-brand-700'}`}
                    >
                      {on ? '✓ ' + t('takeOff') : t('wear')}
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (p.coins < a.price) return pushToast({ emoji: '🪙', title: t('notEnough') });
                        sfx.coin();
                        updateProfile((x) => (x.owned.includes(a.id) ? x : { ...x, coins: x.coins - a.price, owned: [...x.owned, a.id], equipped: [...x.equipped, a.id].slice(-2) }));
                      }}
                      className="mt-1 rounded-lg bg-amber-100 px-2 py-1 text-xs font-black text-amber-800"
                    >
                      {t('buy')} 🪙 {a.price}
                    </button>
                  )}
                </span>
              </Card>
            );
          })}
        </div>
      </Section>
    </Screen>
  );
}

export function Help() {
  const { t } = useStore();
  return (
    <Screen>
      <TopBar title={t('help')} />
      <div className="flex justify-center">
        <Logo size={90} />
      </div>
      <Card className="mt-4">
        <p className="whitespace-pre-line font-semibold leading-relaxed text-ink">{t('helpText')}</p>
      </Card>
      <p className="mt-4 text-center text-sm font-bold text-muted">
        {t('version')} {__APP_VERSION__}
      </p>
    </Screen>
  );
}

function PeriodRow({ label, r }: { label: string; r: Period }) {
  const { t } = useStore();
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="font-black text-slate-700">{label}</span>
      <span className="text-sm font-bold text-slate-600">
        <span className="text-emerald-600">✔ {r.ok}</span> · <span className="text-rose-500">✖ {r.bad}</span> · ⏱ {Math.round(r.sec / 60)} {t('minShort')}
      </span>
    </div>
  );
}

function fmtWhen(at: number): string {
  const d = new Date(at);
  const pad = (x: number) => String(x).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function activityName(kind: string, ref: string, t: (k: StrKey, p?: Record<string, string | number>) => string, L: (o: any) => string): string {
  if (kind === 'category') return '📚 ' + t(('cat_' + ref) as StrKey);
  if (kind === 'stage') return '🗺️ ' + (WORLD[ref] ? L(WORLD[ref].name) : ref);
  if (kind === 'daily') return '📅 ' + t('dailyTask');
  if (kind === 'weekly') return '🏆 ' + t('weeklyQuiz');
  if (kind === 'mode') return '🎯 ' + t(('mode_' + ref) as StrKey);
  if (kind === 'free') return '🧩 ' + t(('g_' + ref) as StrKey);
  if (kind === 'school' || kind.startsWith('school-')) {
    const subj = SUBJECT_BY_ID[ref.split('#')[0]];
    const name = subj ? L(subj.name) : TOPIC_BY_ID[ref] ? L(TOPIC_BY_ID[ref].name) : ref === 'all' ? '' : ref;
    const mode = kind.startsWith('school-') ? t(('sm_' + kind.slice(7)) as StrKey) : '';
    return '🎒 ' + [name, mode].filter(Boolean).join(' · ');
  }
  if (kind === 'country') return '🛂 ' + (TRAVEL_BY_ID[ref] ? `${TRAVEL_BY_ID[ref].flag} ${L(TRAVEL_BY_ID[ref].name)}` : ref);
  return ref;
}

/** Valideyn: Məktəbli dünyası üzrə real nəticələr */
function SchoolParent({ p }: { p: Profile }) {
  const { t, L } = useStore();
  const rows = SUBJECTS.map((s) => ({ s, pr: subjectProgress(p, s), m: subjectMistakes(p, s).length })).filter((x) => x.pr.n > 0);
  const weak = weakTopics(p).slice(0, 4);
  const strong = strongTopics(p).slice(0, 4);
  const wk = weekActivity(p);
  const today = wk.perDay[wk.perDay.length - 1].n;
  const advice = weak.length ? t('adviceWeak', { t: L(weak[0].name) }) : wk.n < 30 ? t('adviceStart') : t('adviceGood');
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap gap-2 text-sm font-black">
        <span className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">{t('todayActivity', { n: today })}</span>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">{t('weekActivity', { n: wk.n, d: wk.days })}</span>
      </div>
      {rows.length ? (
        rows.map(({ s, pr, m }) => {
          const pc = Math.round((pr.ok / pr.n) * 100);
          return (
            <div key={s.id}>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-black text-slate-700">
                  {s.emoji} {L(s.name)}
                </span>
                <span className="font-bold text-slate-500">
                  {t('solvedPct', { n: pr.n, p: pc })}
                  {m > 0 && <span className="text-rose-500"> · ✗ {m}</span>}
                </span>
              </div>
              <Progress value={pr.ok / pr.n} className="mt-1" color={pc >= 80 ? 'bg-emerald-500' : pc >= 50 ? 'bg-brand-500' : 'bg-amber-400'} />
            </div>
          );
        })
      ) : (
        <p className="font-bold text-slate-400">{t('noDataYet')}</p>
      )}
      {weak.length + strong.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-2xl bg-amber-50 p-2.5">
            <div className="mb-1 text-xs font-black uppercase text-amber-700">{t('weakTopics')}</div>
            {weak.length ? weak.map((x) => <div key={x.key} className="font-bold text-ink">{L(x.name)} · {Math.round(x.acc * 100)}%</div>) : <div className="font-bold text-slate-400">—</div>}
          </div>
          <div className="rounded-2xl bg-emerald-50 p-2.5">
            <div className="mb-1 text-xs font-black uppercase text-emerald-700">{t('strongTopics')}</div>
            {strong.length ? strong.map((x) => <div key={x.key} className="font-bold text-ink">{L(x.name)} · {Math.round(x.acc * 100)}%</div>) : <div className="font-bold text-slate-400">—</div>}
          </div>
        </div>
      ) : (
        rows.length > 0 && <p className="text-sm font-bold text-slate-400">{t('needMoreData')}</p>
      )}
      <p className="rounded-2xl bg-page px-3 py-2 text-sm font-bold text-ink">💡 {advice}</p>
    </Card>
  );
}
