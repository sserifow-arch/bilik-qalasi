import { describe, expect, it } from 'vitest';
import { LANDMARKS, landmarksOf, lmKey } from '../src/data/landmarks';
import { MYSTERY } from '../src/data/mystery';
import { dailyDiscovery, discoveryPool } from '../src/lib/discovery';
import { dailyMissions, weeklyMission } from '../src/lib/missions';
import { newProfile } from '../src/lib/progress';
import { addDays } from '../src/lib/util';
import { LANGS } from '../src/lib/types';

describe('məşhur yerlər və sirli qutu', () => {
  it('hər yerin 3 dildə adı, faktı və 3 ipucu var; id-lər unikaldır', () => {
    expect(new Set(LANDMARKS.map((l) => l.id)).size).toBe(LANDMARKS.length);
    for (const l of LANDMARKS) for (const lg of LANGS) {
      expect(l.name[lg].length).toBeGreaterThan(1);
      expect(l.fact[lg].length).toBeGreaterThan(15);
      for (const c of l.clues) expect(c[lg].length).toBeGreaterThan(8);
    }
  });
  it('sirli qutu elementləri unikaldır və 3 dildə ipucu var', () => {
    expect(new Set(MYSTERY.map((m) => m.emoji)).size).toBe(MYSTERY.length);
    for (const m of MYSTERY) for (const lg of LANGS) for (const c of m.clues) expect(c[lg].length).toBeGreaterThan(5);
  });
  it('kolleksiya yalnız qazanılmış yerləri sayır', () => {
    expect(landmarksOf({ [lmKey('eiffel')]: 1, 'stamp:fr': 1 }).map((l) => l.id)).toEqual(['eiffel']);
  });
});

describe('günün kəşfi', () => {
  it('eyni gün eyni kəşf, hovuz bitənə qədər təkrar yoxdur', () => {
    const p = newProfile('A', 9, 'az', '🦁');
    const n = discoveryPool(p.age).length;
    const seen = new Set<string>();
    for (let i = 0; i < n; i++) {
      const d = dailyDiscovery(p, addDays('2026-12-01', i));
      seen.add(d.kind + ':' + d.title.en);
      expect(dailyDiscovery(p, addDays('2026-12-01', i)).title.en).toBe(d.title.en);
      expect(d.options[d.correct]).toBeTruthy();
      expect(new Set(d.options.map((o) => o.en)).size).toBe(d.options.length);
    }
    expect(seen.size).toBe(n);
  });
  it('kiçik yaşa çətin yerlər düşmür', () => {
    const ids = discoveryPool(4).filter((x) => x.kind === 'landmark').map((x) => x.id);
    for (const id of ids) expect(LANDMARKS.find((l) => l.id === id)!.minAge).toBeLessThanOrEqual(6);
  });
});

describe('missiyalar', () => {
  it('irəliləyiş yalnız real fəaliyyətdən gəlir', () => {
    const date = '2026-12-02';
    const p = newProfile('A', 9, 'az', '🦁');
    const empty = dailyMissions(p, date);
    expect(empty.length).toBe(3);
    for (const m of empty) expect(m.value).toBe(0);
    p.awarded[`disc:${date}`] = Date.now();
    expect(dailyMissions(p, date).find((m) => m.id === 'discover')!.value).toBe(1);
  });
  it('həftəlik missiya yalnız bu həftənin möhürlərini sayır', () => {
    const now = new Date('2026-12-02T12:00:00');
    const p = newProfile('A', 9, 'az', '🦁');
    p.awarded['stamp:fr'] = new Date('2026-11-01T12:00:00').getTime();
    p.awarded['stamp:it'] = now.getTime();
    expect(weeklyMission(p, now).value).toBe(1);
  });
});
