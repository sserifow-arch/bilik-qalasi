import { useState } from 'react';
import { useProfile, useStore } from '../lib/store';
import { INFO, TRAVEL_BY_ID, stampKey } from '../data/travel';
import { LANDMARK_BY_ID } from '../data/landmarks';
import { WorldMap, ViewSwitch, type City, type MapView, type PinState } from '../components/WorldMap';
import { Sheet } from '../components/Sheet';
import { Emo } from '../components/Emo';
import { Btn, Card, TopBar, Screen } from '../components/ui';
import type { StrKey } from '../i18n/strings';

/** İnteraktiv dünya xəritəsi: ölkəyə toxun → qısa məlumat → ölkə səhifəsi */
export function MapScreen2() {
  const { t, L, go } = useStore();
  const p = useProfile();
  const [view, setView] = useState<MapView>('world');
  const [sel, setSel] = useState<string | null>(null);
  const [city, setCity] = useState<City | null>(null);
  const pins: Record<string, PinState> = {};
  for (const id of Object.keys(TRAVEL_BY_ID)) if (p.awarded[stampKey(id)]) pins[id] = { tone: 'done' };
  const c = sel ? TRAVEL_BY_ID[sel] : null;
  return (
    <Screen>
      <TopBar title={t('worldMap')} />
      <ViewSwitch view={view} onView={setView} />
      <div className={`overflow-x-auto rounded-3xl border border-line bg-[#dbeefe] ${view === 'world' ? '' : ''}`}>
        <WorldMap view={view} onView={setView} onPick={setSel} onCity={setCity} pins={pins} className={view === 'world' ? 'min-w-[760px]' : ''} />
      </div>
      <p className="mt-3 px-1 text-sm font-bold text-muted">{view === 'world' ? t('mapHintWorld') : view === 'cau' ? t('mapHintCau') : t('mapHintAz')}</p>
      <Card onClick={() => go({ name: 'game', session: { kind: 'free', game: 'mapfind' }, game: 'mapfind' })} className="mt-4 flex items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-3xl">
          <Emo e="📍" />
        </span>
        <span className="flex-1">
          <span className="block font-black text-ink">{t('g_mapfind')}</span>
          <span className="text-sm font-bold text-muted">{t('h_mapfind')}</span>
        </span>
        <span className="text-2xl text-slate-300">›</span>
      </Card>
      {c && (
        <Sheet onClose={() => setSel(null)}>
          <div className="text-center">
            <div className="text-6xl">
              <Emo e={c.flag} />
            </div>
            <h3 className="mt-2 text-2xl font-black text-ink">{L(c.name)}</h3>
            <div className="mt-2 space-y-1 font-bold text-muted">
              <p>🏛️ {t('capital')}: <span className="text-ink">{L(c.capital)}</span></p>
              {INFO[c.id] && <p>🗣️ {t('officialLang')}: <span className="text-ink">{L(INFO[c.id].lang)}</span></p>}
              {INFO[c.id] && <p>🗺️ {t(('cont_' + INFO[c.id].continent) as StrKey)}</p>}
            </div>
            <div className="mt-3 flex justify-center gap-3 text-3xl">
              {c.sights.map((s, i) => (
                <Emo key={i} e={s.emoji} />
              ))}
            </div>
            <Btn className="mt-4 w-full" onClick={() => (setSel(null), go({ name: 'country', id: c.id }))}>
              {t('exploreCountry', { x: L(c.name) })} →
            </Btn>
          </div>
        </Sheet>
      )}
      {city && (
        <Sheet onClose={() => setCity(null)}>
          <div className="text-center">
            <div className="text-6xl">
              <Emo e={city.lm ? LANDMARK_BY_ID[city.lm].emoji : '📍'} />
            </div>
            <h3 className="mt-2 text-2xl font-black text-ink">{L(city.name)}</h3>
            <p className="mt-2 font-bold leading-snug text-ink">{L(city.fact)}</p>
            <Btn kind="ghost" className="mt-4 w-full" onClick={() => (setCity(null), go({ name: 'country', id: 'az' }))}>
              🇦🇿 {t('exploreCountry', { x: L(TRAVEL_BY_ID.az.name) })}
            </Btn>
          </div>
        </Sheet>
      )}
    </Screen>
  );
}
