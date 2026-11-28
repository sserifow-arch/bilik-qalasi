import type { Question } from '../lib/types';
import { ageGroupOf } from '../lib/types';
import { useStore } from '../lib/store';
import { LIVE } from '../engine/select';
import { generate } from '../engine/generators';
import { similarSchool } from '../engine/school';
import { mulberry32, shuffle } from '../lib/util';

/** Ətraflı izah: niyə belədir, addım-addım həll, qayda, yeni nümunə */
export function Explanation({ q }: { q: Question }) {
  const { t, L } = useStore();
  return (
    <div className="mt-3 space-y-3">
      <div className="rounded-2xl bg-white/80 p-3">
        <div className="text-xs font-black uppercase tracking-wide text-muted">{t('whyTitle')}</div>
        <p className="mt-1 font-bold leading-snug text-ink">{L(q.e)}</p>
      </div>
      {q.steps && q.steps.length > 0 && (
        <div className="rounded-2xl bg-white/80 p-3">
          <div className="text-xs font-black uppercase tracking-wide text-muted">{t('stepsTitle')}</div>
          <ol className="mt-1 space-y-1">
            {q.steps.map((s, k) => (
              <li key={k} className="flex gap-2 font-bold text-ink">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-black text-white">{k + 1}</span>
                <span className="leading-snug">{L(s)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {q.rule && (
        <div className="rounded-2xl border-2 border-brand-100 bg-brand-50 p-3">
          <div className="text-xs font-black uppercase tracking-wide text-brand-700">📌 {t('ruleTitle')}</div>
          <p className="mt-1 font-bold leading-snug text-ink">{L(q.rule)}</p>
        </div>
      )}
      {q.example && (
        <div className="rounded-2xl bg-white/80 p-3">
          <div className="text-xs font-black uppercase tracking-wide text-muted">✏️ {t('exampleTitle')}</div>
          <p className="mt-1 font-bold leading-snug text-ink">{L(q.example)}</p>
        </div>
      )}
      {q.hint && !q.rule && (
        <div className="rounded-2xl bg-white/80 p-3">
          <div className="text-xs font-black uppercase tracking-wide text-muted">💡 {t('hintBtn')}</div>
          <p className="mt-1 font-bold leading-snug text-ink">{L(q.hint)}</p>
        </div>
      )}
    </div>
  );
}

/** Oxşar sual: məktəb mövzusu / avtomatik generator / eyni alt mövzudan baza sualı (yaşa uyğun, təkrarsız) */
export function findSimilar(q: Question, age: number, used: Set<string>): Question | null {
  const r = mulberry32(Date.now());
  const s = similarSchool(q, r);
  if (s) return s;
  const g = ageGroupOf(age);
  if (q.gen) return generate(q.cat, r, q.d, g);
  const pool = LIVE.filter((x) => x.sub === q.sub && x.id !== q.id && x.ages.includes(g) && !used.has(x.id));
  return pool.length ? shuffle(r, pool)[0] : null;
}
