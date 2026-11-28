import { Emo } from '../components/Emo';
import { useEffect, useMemo, useState } from 'react';
import { useProfile, useStore } from '../lib/store';
import { AGE_GROUPS, AGE_RANGE, ageGroupOf, type AgeGroup, type WeeklyEntry } from '../lib/types';
import { ACHIEVEMENTS } from '../lib/progress';
import { addDays, msToWeekEnd, weekKey, weekLabel } from '../lib/util';
import { Avatar, Badge, Btn, Card, Empty, IconTile, Progress, Screen, TopBar } from '../components/ui';
import type { StrKey } from '../i18n/strings';

export interface Row extends WeeklyEntry {}

/** Sıralama: xal azalan, bərabərlikdə daha qısa vaxt */
export const rank = (rows: Row[]) => [...rows].sort((a, b) => b.score - a.score || a.time - b.time);

export function rowsFor(weekly: Record<string, WeeklyEntry[]>, wk: string, g: AgeGroup): Row[] {
  // Yalnız bu cihazdakı real profillərin nəticələri (uydurma iştirakçı yoxdur)
  return rank((weekly[wk] ?? []).filter((e) => e.group === g));
}

const MEDAL = ['🥇', '🥈', '🥉'];

function Table({ rows, me }: { rows: Row[]; me: string }) {
  const { t } = useStore();
  if (!rows.length) return <Empty emoji="🏆" text={t('noResults')} />;
  return (
    <ol className="space-y-1.5">
      {rows.map((r, i) => (
        <li key={r.pid} className={`flex items-center gap-3 rounded-2xl px-2 py-2 ${r.pid === me ? 'bg-amber-50 ring-1 ring-amber-200' : ''}`}>
          <span className="w-8 text-center text-xl font-black">{MEDAL[i] ?? i + 1}</span>
          <Avatar emoji={r.avatar} size={38} />
          <span className="min-w-0 flex-1 truncate font-extrabold">
            {r.name}
          </span>
          <span className="text-right">
            <span className="block font-black text-brand-700">{r.score}</span>
            <span className="text-[11px] font-bold text-slate-400">
              {r.ok}/{r.n} · {r.time}s
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Keçən həftənin birincisinə «Həftənin çempionu» nişanı (bir dəfə) */
export function useChampionCheck() {
  const { data, award, t, profile } = useStore();
  useEffect(() => {
    if (!profile) return;
    const last = addDays(weekKey(), -7);
    const rows = rowsFor(data.weekly, last, ageGroupOf(profile.age));
    // çempionluq yalnız ən azı iki iştirakçı olduqda
    if (rows.length >= 2 && rows[0]?.pid === profile.id) award(`champ:${last}`, { coins: 100, stars: 5, badge: 'week_champ' }, { emoji: '🏆', title: t('champion') });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);
}

export function Weekly() {
  const { t, go, data } = useStore();
  const p = useProfile();
  const wk = weekKey();
  const g = ageGroupOf(p.age);
  const mine = (data.weekly[wk] ?? []).find((e) => e.pid === p.id);
  const rows = rowsFor(data.weekly, wk, g);
  const place = rows.findIndex((r) => r.pid === p.id) + 1;
  const left = msToWeekEnd();
  return (
    <Screen>
      <TopBar title={t('weeklyQuiz')} />
      <div className="rounded-[32px] bg-brand-600 p-5 text-center text-white shadow-[0_12px_30px_-12px_rgba(104,68,245,.6)]">
        <div className="text-6xl">🏆</div>
        <div className="mt-1 text-sm font-black opacity-90">{weekLabel(wk)}</div>
        <div className="text-sm font-bold opacity-90">{t('endsIn', { d: Math.floor(left / 864e5), h: Math.floor((left % 864e5) / 36e5) })}</div>
        {mine ? (
          <div className="mt-3">
            <div className="text-sm font-bold opacity-90">{t('yourScore')}</div>
            <div className="text-4xl font-black">{mine.score}</div>
            <div className="font-extrabold">
              {t('yourPlace')}: {MEDAL[place - 1] ?? ''} {place}
            </div>
          </div>
        ) : (
          <>
            <p className="mt-3 font-bold">{t('weeklyIntro')}</p>
            <Btn kind="accent" className="mt-4 w-full" onClick={() => go({ name: 'quiz', session: { kind: 'weekly' } })}>
              ▶ {t('play')}
            </Btn>
          </>
        )}
      </div>
      <h2 className="mb-2 mt-5 px-1 text-lg font-black">
        {t('thisWeek')} · {AGE_RANGE[g].join('–')}
      </h2>
      <Card>
        <Table rows={rows} me={p.id} />
      </Card>
      <p className="mt-3 px-2 text-center text-xs font-bold text-muted">{t('localNote')}</p>
    </Screen>
  );
}

export function Leaderboard() {
  const { t, data } = useStore();
  const p = useProfile();
  const [g, setG] = useState<AgeGroup>(ageGroupOf(p.age));
  const [which, setWhich] = useState<0 | 1>(0);
  const wk = which === 0 ? weekKey() : addDays(weekKey(), -7);
  const rows = useMemo(() => rowsFor(data.weekly, wk, g), [data.weekly, wk, g]);
  return (
    <Screen>
      <TopBar title={t('winners')} />
      <div className="mb-3 flex gap-2 rounded-2xl bg-brand-50 p-1">
        {[t('thisWeek'), t('lastWeek')].map((x, i) => (
          <button key={x} onClick={() => setWhich(i as 0 | 1)} className={`flex-1 rounded-xl py-2.5 text-sm font-black ${which === i ? 'bg-white text-brand-700 shadow-sm' : 'text-brand-600/70'}`}>
            {x}
          </button>
        ))}
      </div>
      <div className="mb-3 grid grid-cols-4 gap-2">
        {AGE_GROUPS.map((x) => (
          <button key={x} onClick={() => setG(x)} className={`rounded-xl py-2.5 text-sm font-black ${g === x ? 'bg-brand-600 text-white' : 'bk-surface text-ink'}`}>
            {AGE_RANGE[x].join('–')}
          </button>
        ))}
      </div>
      {rows.length >= 2 && (
        <Card className="mb-3 flex items-center gap-3 !bg-amber-50">
          <span className="text-4xl">👑</span>
          <div>
            <div className="text-xs font-black uppercase text-amber-700">{t('champion')}</div>
            <div className="text-lg font-black">
              {rows[0].avatar} {rows[0].name}
            </div>
          </div>
        </Card>
      )}
      <Card>
        <div className="mb-2 text-sm font-bold text-slate-400">{weekLabel(wk)}</div>
        <Table rows={rows} me={p.id} />
      </Card>
      <p className="mt-3 px-2 text-center text-xs font-bold text-muted">{t('localNote')}</p>
    </Screen>
  );
}

export function Achievements() {
  const { t } = useStore();
  const p = useProfile();
  return (
    <Screen>
      <TopBar title={t('achievements')} />
      <Card className="flex items-center gap-4">
        <IconTile emoji="🏅" tint="bg-amber-100" size="lg" />
        <div className="flex-1">
          <div className="text-2xl font-black text-ink">
            {p.achievements.length} / {ACHIEVEMENTS.length}
          </div>
          <Progress value={p.achievements.length / ACHIEVEMENTS.length} className="mt-2" color="bg-amber-400" />
        </div>
      </Card>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {ACHIEVEMENTS.map((a) => {
          const has = p.achievements.includes(a.id);
          return (
            <Card key={a.id} className={`text-center ${has ? '!border-amber-200 !bg-amber-50' : '!bg-page !shadow-none'}`}>
              <div className={`text-5xl ${has ? '' : 'opacity-40 grayscale'}`}>
                <Emo e={a.emoji} />
              </div>
              <div className={`mt-2 font-black leading-tight ${has ? 'text-ink' : 'text-muted'}`}>{t(('a_' + a.id) as StrKey)}</div>
              <div className="mt-2">{has ? <Badge tone="green">✓ {t('unlocked')}</Badge> : <Badge tone="amber">+{a.coins} 🪙</Badge>}</div>
            </Card>
          );
        })}
      </div>
    </Screen>
  );
}
