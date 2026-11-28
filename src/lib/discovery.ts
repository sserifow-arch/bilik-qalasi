import type { Profile, T3 } from './types';
import { LANDMARKS, lmKey } from '../data/landmarks';
import { INFO, TRAVEL } from '../data/travel';
import { hashStr, shuffle, mulberry32, dateKey } from './util';
import type { Route } from './store';

export interface Discovery {
  key: string;
  kind: 'landmark' | 'country';
  emoji: string;
  title: T3;
  sub: T3;
  fact: T3;
  /** interaktiv sual */
  ask: 'askCountry' | 'askCapital';
  options: T3[];
  optionIcons: string[];
  correct: number;
  /** düz cavabda kolleksiyaya düşən element */
  collect?: string;
  /** əlaqəli fəaliyyət */
  related: Route;
}

const dayNo = (date: string) => Math.floor(Date.parse(date + 'T12:00:00Z') / 864e5);

/** Yaşa uyğun kəşflər hovuzu (məşhur yerlər və ölkələr növbə ilə) */
export function discoveryPool(age: number): { kind: 'landmark' | 'country'; id: string }[] {
  const lm = LANDMARKS.filter((l) => l.minAge <= Math.max(age, 6)).map((l) => ({ kind: 'landmark' as const, id: l.id }));
  const cs = TRAVEL.map((c) => ({ kind: 'country' as const, id: c.id }));
  const out: { kind: 'landmark' | 'country'; id: string }[] = [];
  for (let i = 0; i < Math.max(lm.length, cs.length); i++) {
    if (lm[i]) out.push(lm[i]);
    if (cs[i]) out.push(cs[i]);
  }
  return out;
}

/**
 * Günün kəşfi: tarixə və profilə görə seçilir, bütün hovuz bitənə qədər təkrarlanmır.
 * İnternet tələb etmir.
 */
export function dailyDiscovery(p: Pick<Profile, 'id' | 'age'>, date = dateKey()): Discovery {
  const pool = discoveryPool(p.age);
  const idx = (dayNo(date) + (hashStr(p.id) % pool.length)) % pool.length;
  const item = pool[idx];
  const rng = mulberry32(hashStr(date + p.id));
  if (item.kind === 'landmark') {
    const l = LANDMARKS.find((x) => x.id === item.id)!;
    const others = shuffle(rng, LANDMARKS.filter((x) => x.flag !== l.flag && x.country.en !== l.country.en)).filter((x, i, a) => a.findIndex((y) => y.flag === x.flag) === i).slice(0, 2);
    const opts = shuffle(rng, [l, ...others]);
    return {
      key: `disc:${date}`, kind: 'landmark', emoji: l.emoji, title: l.name, sub: l.place, fact: l.fact, ask: 'askCountry',
      options: opts.map((x) => x.country), optionIcons: opts.map((x) => x.flag), correct: opts.indexOf(l), collect: lmKey(l.id),
      related: { name: 'game', session: { kind: 'free', game: 'detective' }, game: 'detective' },
    };
  }
  const c = TRAVEL.find((x) => x.id === item.id)!;
  const others = shuffle(rng, TRAVEL.filter((x) => x.id !== c.id)).slice(0, 2);
  const opts = shuffle(rng, [c, ...others]);
  return {
    key: `disc:${date}`, kind: 'country', emoji: c.flag, title: c.name, sub: INFO[c.id]?.lang ?? c.capital, fact: c.fact, ask: 'askCapital',
    options: opts.map((x) => x.capital), optionIcons: opts.map(() => '🏛️'), correct: opts.indexOf(c),
    related: { name: 'country', id: c.id },
  };
}
