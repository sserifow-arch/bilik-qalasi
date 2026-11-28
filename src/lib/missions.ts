import type { Profile } from './types';
import { dateKey, hashStr, weekStart } from './util';
import { LOGIC_GAMES } from '../data/worlds';
import type { StrKey } from '../i18n/strings';

export interface Mission {
  id: string;
  emoji: string;
  key: StrKey;
  goal: number;
  /** real məlumatdan hesablanan irəliləyiş */
  value: number;
  claimKey: string;
}

const startOfDay = (date: string) => new Date(date + 'T00:00:00').getTime();

/** Bu gün üçün 3 missiya (tarixə görə növbələşir). Hamısı faktiki fəaliyyətdən hesablanır. */
export function dailyMissions(p: Profile, date = dateKey()): Mission[] {
  const from = startOfDay(date);
  const today = p.log.filter((a) => a.at >= from);
  const day = p.stats.days[date];
  const all: Omit<Mission, 'claimKey'>[] = [
    { id: 'answer', emoji: '✅', key: 'mis_answer', goal: 10, value: day?.ok ?? 0 },
    { id: 'discover', emoji: '🌟', key: 'mis_discover', goal: 1, value: p.awarded[`disc:${date}`] ? 1 : 0 },
    { id: 'country', emoji: '🧳', key: 'mis_country', goal: 1, value: today.filter((a) => a.kind === 'country').length },
    { id: 'logic', emoji: '🧠', key: 'mis_logic', goal: 2, value: today.filter((a) => (a.kind === 'free' && LOGIC_GAMES.includes(a.ref as any)) || (a.kind === 'category' && a.ref === 'logic')).length },
    { id: 'detective', emoji: '🔎', key: 'mis_detective', goal: 1, value: today.filter((a) => a.kind === 'free' && a.ref === 'detective').length },
    { id: 'learn', emoji: '💡', key: 'mis_learn', goal: 1, value: today.filter((a) => a.kind === 'mode' && a.ref === 'learn').length },
  ];
  const start = hashStr(date) % all.length;
  // «Günün kəşfi» həmişə var, qalan ikisi növbə ilə
  const rest = all.filter((m) => m.id !== 'discover');
  const pick = [all[1], rest[start % rest.length], rest[(start + 2) % rest.length]];
  return pick.map((m) => ({ ...m, value: Math.min(m.value, m.goal), claimKey: `mis:${date}:${m.id}` }));
}

/** Həftəlik missiya: bu həftə 3 yeni ölkə möhürü */
export function weeklyMission(p: Profile, now = new Date()): Mission {
  const from = weekStart(now).getTime();
  const n = Object.entries(p.awarded).filter(([k, v]) => k.startsWith('stamp:') && v >= from).length;
  return { id: 'w_stamps', emoji: '🗺️', key: 'mis_week_stamps', goal: 3, value: Math.min(n, 3), claimKey: `mis:${dateKey(weekStart(now))}:w_stamps` };
}

export const MISSION_REWARD = { coins: 10, xp: 15 };
export const WEEKLY_REWARD = { coins: 40, xp: 60, stars: 2 };
