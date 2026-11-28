import { describe, expect, it } from 'vitest';
import { SUBJECTS, SUBJECT_BY_ID } from '../src/data/curriculum';
import { SCHOOL_MATH, schoolQuestion } from '../src/engine/school';
import {
  SIMPLE,
  buildSchool,
  examSeconds,
  fitsGrade,
  lessonCards,
  modeAvailable,
  strongTopics,
  subjectMistakes,
  subjectProgress,
  topicPool,
  weakTopics,
  weekActivity,
  type SchoolMode,
} from '../src/engine/schoolbank';
import { applyAdaptive } from '../src/engine/adaptive';
import { newProfile, recordAnswer } from '../src/lib/progress';
import { LIVE } from '../src/engine/select';
import { addDays, dateKey, mulberry32 } from '../src/lib/util';

const MODES: SchoolMode[] = ['practice', 'test', 'exam', 'hard'];

describe('Məktəbli dünyası: sessiyalar', () => {
  it('mövcud göstərilən hər rejim üçün real suallar qurulur (saxta düymə yoxdur)', () => {
    const p = newProfile('Test', 10, 'az', '🦁');
    for (const s of SUBJECTS)
      for (let g = 1; g <= 11; g++)
        for (const m of MODES) {
          if (!modeAvailable(s, g, m, p)) continue;
          const qs = buildSchool({ subject: s.id, grade: g, mode: m }, p, mulberry32(g * 31 + m.length));
          expect(qs.length, `${s.id} ${g} ${m}`).toBeGreaterThan(0);
          for (const q of qs) expect(q.status).toBe('approved');
        }
  });
  it('fənn sualları yalnız həmin fəndəndir', () => {
    const p = newProfile('Test', 12, 'az', '🦁');
    for (const s of SUBJECTS) {
      const keys = new Set([...s.subs, ...s.topics.flatMap((x) => (x.gen ? [x.gen] : []))]);
      const qs = buildSchool({ subject: s.id, grade: 6, mode: 'practice' }, p, mulberry32(7));
      for (const q of qs) expect(keys.has(q.sub), `${s.id}: ${q.id}`).toBe(true);
    }
  });
  it('mövzu testi 5 sualdır, qarışıq test bir neçə fəndən olur', () => {
    const p = newProfile('Test', 12, 'az', '🦁');
    expect(buildSchool({ subject: 'math', grade: 5, mode: 'test', topic: 'm5-frac' }, p, mulberry32(1)).length).toBe(5);
    const mixed = buildSchool({ subject: 'all', grade: 7, mode: 'mixed' }, p, mulberry32(2));
    expect(mixed.length).toBeGreaterThan(5);
    const subs = new Set(mixed.map((q) => SUBJECTS.find((s) => s.subs.includes(q.sub) || s.topics.some((x) => x.gen === q.sub))?.id));
    expect(subs.size).toBeGreaterThan(2);
  });
  it('mövzu xəritəsi: göstərilən hər sual mövcuddur və həmin fəndəndir; ids olmayanlar sinif aralığına uyğundur', () => {
    const ids = new Set(LIVE.map((q) => q.id));
    for (const s of SUBJECTS)
      s.topics.forEach((tp) => {
        const own = new Set(topicPool(s, tp).map((q) => q.id));
        for (const id of tp.ids ?? []) expect(ids.has(id) && own.has(id), `${s.id}: ${id}`).toBe(true);
        for (const q of topicPool(s, tp)) {
          expect(s.subs.includes(q.sub), `${s.id}: ${q.id}`).toBe(true);
          if (!tp.ids?.includes(q.id) && !tp.allGrades) expect(fitsGrade(q, tp.g[0], tp.g[1]), `${s.id}: ${q.id}`).toBe(true);
        }
      });
  });
  it('Fizika «Mexanika» mövzusunda yalnız mexanika sualları var', () => {
    const s = SUBJECT_BY_ID.physics;
    expect(topicPool(s, s.topics[1]).map((q) => q.id).sort()).toEqual(['phy02', 'phy05', 'phy10', 'phy11', 'sci04']);
  });
  it('imtahan vaxtı müsbətdir və kiçik siniflərə daha çox vaxt verilir', () => {
    expect(examSeconds(2, 15)).toBeGreaterThan(examSeconds(10, 15));
    expect(examSeconds(10, 15)).toBeGreaterThan(0);
  });
});

describe('Məktəbli dünyası: dərs', () => {
  it('hər riyaziyyat mövzusunun 3 dildə sadə izahı var', () => {
    for (const tp of SCHOOL_MATH) {
      const s = SIMPLE[tp.id];
      expect(!!s, tp.id).toBe(true);
      for (const l of ['az', 'ru', 'en'] as const) expect(s[l].length, tp.id + l).toBeGreaterThan(20);
    }
  });
  it('«Bir daha izah et» riyaziyyatda yeni nümunələr verir', () => {
    const s = SUBJECT_BY_ID.math;
    const tp = s.topics.find((x) => x.gen === 'm6-eq')!;
    const a = lessonCards(s, tp, 100).map((c) => c.q.en).join();
    const b = lessonCards(s, tp, 100 + 7919).map((c) => c.q.en).join();
    expect(a === b).toBe(false);
  });
  it('digər fənlərdə dərs kartları real izahlı suallardan götürülür', () => {
    let any = 0;
    for (const s of SUBJECTS.filter((x) => x.id !== 'math'))
      s.topics.forEach((tp) => {
        for (const c of lessonCards(s, tp, 5, 50)) {
          any++;
          expect(!!(c.rule || c.example || c.steps?.length)).toBe(true);
        }
      });
    expect(any).toBeGreaterThan(10);
  });
});

describe('Məktəbli dünyası: statistika real cavablardan', () => {
  it('fənn nəticəsi, zəif/güclü mövzular və səhvlər cavablara görə dəyişir', () => {
    let p = newProfile('Test', 12, 'az', '🦁');
    expect(subjectProgress(p, SUBJECT_BY_ID.math).n).toBe(0);
    expect(weakTopics(p).length).toBe(0);
    const r = mulberry32(3);
    for (let k = 0; k < 5; k++) {
      const q = schoolQuestion('m6-pct', r);
      p = applyAdaptive(recordAnswer(p, q, false, 5), q, false, 5);
    }
    for (let k = 0; k < 6; k++) {
      const q = schoolQuestion('m6-eq', r);
      p = applyAdaptive(recordAnswer(p, q, true, 5), q, true, 5);
    }
    expect(subjectProgress(p, SUBJECT_BY_ID.math)).toMatchObject({ n: 11, ok: 6 });
    expect(weakTopics(p)[0].key).toBe('m6-pct');
    expect(strongTopics(p)[0].key).toBe('m6-eq');
    expect(subjectMistakes(p, SUBJECT_BY_ID.math).length).toBe(1);
    // səhvlərin təkrarı həmin mövzudan yeni sual verir
    const rev = buildSchool({ subject: 'math', grade: 6, mode: 'review' }, p, mulberry32(9));
    expect(rev.length).toBe(1);
    expect(rev[0].sub).toBe('m6-pct');
  });
  it('həftəlik fəaliyyət son 7 günü sayır', () => {
    const p = newProfile('Test', 9, 'az', '🦁');
    const today = dateKey();
    p.stats.days = { [today]: { n: 10, ok: 8, sec: 60 }, [addDays(today, -3)]: { n: 5, ok: 5, sec: 30 }, [addDays(today, -9)]: { n: 50, ok: 50, sec: 300 } };
    const w = weekActivity(p, today);
    expect(w.n).toBe(15);
    expect(w.days).toBe(2);
    expect(w.perDay.length).toBe(7);
  });
  it('bazada eyni sualın təkrarı yoxdur (Azərbaycan dili fənni)', () => {
    const az = LIVE.filter((q) => q.sub === 'vocabulary').map((q) => q.q.az.toLowerCase().replace(/[^\p{L}\s]/gu, '').trim() + '|' + q.o[q.a].az + '|' + q.img);
    expect(new Set(az).size).toBe(az.length);
  });
});
