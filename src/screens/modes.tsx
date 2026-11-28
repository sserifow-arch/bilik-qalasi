import { useState, type ReactNode } from 'react';
import { useProfile, useStore, type PlayMode } from '../lib/store';
import { CATEGORIES, type Category } from '../lib/types';
import { Card, Screen, TopBar } from '../components/ui';
import type { StrKey } from '../i18n/strings';
import { CAT_EMOJI } from './main';

const MODES: { id: PlayMode; emoji: string; tint: string }[] = [
  { id: 'learn', emoji: '💡', tint: 'bg-amber-50' },
  { id: 'quick', emoji: '⏱️', tint: 'bg-sky-50' },
  { id: 'challenge', emoji: '⚡', tint: 'bg-violet-50' },
  { id: 'survival', emoji: '🔥', tint: 'bg-rose-50' },
];

/** Oyun rejimləri: öyrənmə, sürətli viktorina, çağırış, sağ qalma */
export function ModesScreen() {
  const { t, go } = useStore();
  const p = useProfile();
  const [cat, setCat] = useState<Category | undefined>(undefined);
  const [n, setN] = useState(10);
  const start = (mode: PlayMode) => go({ name: 'quiz', session: { kind: 'mode', mode, cat, ...(mode === 'quick' ? { n } : {}) } });
  return (
    <Screen>
      <TopBar title={t('modes')} />
      <p className="mb-2 text-sm font-extrabold text-slate-500">{t('topic')}</p>
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        <Chip on={!cat} onClick={() => setCat(undefined)}>
          🌈 {t('allTopics')}
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c} on={cat === c} onClick={() => setCat(c)}>
            {CAT_EMOJI[c]} {t(('cat_' + c) as StrKey)}
          </Chip>
        ))}
      </div>
      <div className="space-y-3">
        {MODES.map((m) => (
          <Card key={m.id} onClick={() => start(m.id)} className="flex items-center gap-4">
            <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl ${m.tint}`}>{m.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="text-lg font-black text-slate-800">{t(('mode_' + m.id) as StrKey)}</div>
              <div className="text-sm font-bold leading-snug text-slate-500">{t(('mode_' + m.id + '_d') as StrKey)}</div>
              {m.id === 'survival' && p.records.survival > 0 && <div className="mt-1 text-xs font-black text-rose-600">{t('record', { n: p.records.survival })}</div>}
              {m.id === 'quick' && (
                <div className="mt-2 flex gap-2" onClick={(e) => e.stopPropagation()}>
                  {[5, 10, 15].map((k) => (
                    <span
                      key={k}
                      role="button"
                      onClick={() => setN(k)}
                      className={`rounded-full px-3 py-1 text-sm font-black ${n === k ? 'bg-sky-500 text-white' : 'bg-sky-50 text-sky-700'}`}
                    >
                      {k}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <span className="text-2xl text-slate-400">›</span>
          </Card>
        ))}
      </div>
    </Screen>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-black ${on ? 'bg-violet-600 text-white' : 'bg-white text-slate-700 shadow-sm'}`}>
      {children}
    </button>
  );
}
