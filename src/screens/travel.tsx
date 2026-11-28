import { useProfile, useStore } from '../lib/store';
import { ageGroupOf } from '../lib/types';
import { INFO, TRAVEL, TRAVEL_BY_ID, stampKey, stampsOf, type Region } from '../data/travel';
import { LIVE } from '../engine/select';
import { Btn, Card, Pill, Progress, Screen, TopBar } from '../components/ui';
import { readAloud, canRead } from '../lib/sound';
import type { StrKey } from '../i18n/strings';

const REGIONS: { id: Region; key: StrKey }[] = [
  { id: 'home', key: 'regHome' },
  { id: 'neighbour', key: 'regNeighbour' },
  { id: 'world', key: 'regWorld' },
];

/** Dünya pasportu: ölkələri kəşf et, suallara cavab ver, möhür topla */
export function Passport() {
  const { t, go, L } = useStore();
  const p = useProfile();
  const n = stampsOf(p.awarded);
  const found = TRAVEL.filter((c) => p.awarded[stampKey(c.id)]);
  return (
    <Screen>
      <TopBar title={t('passport')} right={<Pill>🛂 {n}/{TRAVEL.length}</Pill>} />
      <Card className="!bg-orange-50">
        <p className="font-bold leading-snug text-slate-700">{t('passportIntro')}</p>
        <Progress value={n / TRAVEL.length} className="mt-3 !bg-white" color="bg-orange-400" />
      </Card>
      {/* Mənim kəşflərim — yalnız real qazanılmış möhürlərdən */}
      <h2 className="mb-2 mt-5 px-1 text-lg font-black text-slate-800">🌍 {t('myDiscoveries')}</h2>
      <Card>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat v={n} label={t('discCountries')} />
          <Stat v={found.reduce((s, c) => s + c.sights.length, 0)} label={t('discSights')} />
          <Stat v={found.length} label={t('discFacts')} />
        </div>
        {found.length > 0 && <div className="mt-3 flex flex-wrap justify-center gap-1 text-2xl">{found.map((c) => <span key={c.id}>{c.flag}</span>)}</div>}
      </Card>
      {REGIONS.map((r) => (
        <section key={r.id} className="mt-5">
          <h2 className="mb-2 px-1 text-lg font-black text-slate-800">{t(r.key)}</h2>
          <div className="grid grid-cols-3 gap-3">
            {TRAVEL.filter((c) => c.region === r.id).map((c) => {
              const got = !!p.awarded[stampKey(c.id)];
              return (
                <Card key={c.id} onClick={() => go({ name: 'country', id: c.id })} className={`relative !p-3 text-center ${got ? '!bg-emerald-50' : ''}`}>
                  <div className={`text-4xl ${got ? '' : 'opacity-80'}`}>{c.flag}</div>
                  <div className="mt-1 truncate text-sm font-black text-slate-700">{L(c.name)}</div>
                  {got && <span className="absolute right-1.5 top-1.5 rotate-12 text-lg">✅</span>}
                </Card>
              );
            })}
          </div>
        </section>
      ))}
    </Screen>
  );
}

export function CountryScreen({ id }: { id: string }) {
  const { t, go, L, lang } = useStore();
  const p = useProfile();
  const c = TRAVEL_BY_ID[id];
  if (!c) return null;
  const got = !!p.awarded[stampKey(c.id)];
  const g = ageGroupOf(p.age);
  const count = LIVE.filter((q) => q.ages.includes(g) && (c.id === 'az' ? q.cat === 'azerbaijan' : q.cat === 'world' && q.tags.includes(c.id))).length;
  const story = `${L(c.name)}. ${t('capital')}: ${L(c.capital)}. ${L(c.fact)}`;
  return (
    <Screen>
      <TopBar title={L(c.name)} />
      <Card className="text-center">
        <div className="text-8xl leading-none">{c.flag}</div>
        <h2 className="mt-3 text-2xl font-black text-slate-800">{t('letsExplore', { c: L(c.name) })}</h2>
        <div className="mt-3 space-y-1 text-left font-bold text-slate-500">
          <p>🏛️ {t('capital')}: <span className="text-slate-800">{L(c.capital)}</span></p>
          {INFO[c.id] && <p>🗣️ {t('officialLang')}: <span className="text-slate-800">{L(INFO[c.id].lang)}</span></p>}
          {INFO[c.id] && <p>🗺️ {t('location')}: <span className="text-slate-800">{t(('cont_' + INFO[c.id].continent) as StrKey)}</span></p>}
        </div>
        {canRead(lang) && (
          <button onClick={() => readAloud(story, lang)} className="mt-3 rounded-full bg-violet-50 px-4 py-1.5 text-sm font-extrabold text-violet-700">
            🔊 {t('readAloud')}
          </button>
        )}
      </Card>
      <h3 className="mb-2 mt-5 px-1 font-black text-slate-800">{t('famousPlaces')}</h3>
      <div className="grid grid-cols-3 gap-3">
        {c.sights.map((s, i) => (
          <Card key={i} className="!p-3 text-center">
            <div className="text-4xl">{s.emoji}</div>
            <div className="mt-1 text-xs font-extrabold leading-tight text-slate-700">{L(s.name)}</div>
          </Card>
        ))}
      </div>
      <Card className="mt-4 !bg-amber-50">
        <div className="text-sm font-black uppercase tracking-wide text-amber-700">💡 {t('didYouKnow')}</div>
        <p className="mt-1 font-bold leading-snug text-slate-700">{L(c.fact)}</p>
      </Card>
      <div className="mt-5">
        {count > 0 ? (
          <Btn kind={got ? 'ghost' : 'success'} className="w-full" onClick={() => go({ name: 'quiz', session: { kind: 'country', id: c.id } })}>
            {got ? '🔄 ' + t('retry') : '🛂 ' + t('getStamp', { n: Math.min(5, count) })}
          </Btn>
        ) : (
          <p className="text-center font-bold text-slate-400">{t('noQuestionsAge')}</p>
        )}
        {got && <p className="mt-2 text-center font-extrabold text-emerald-600">✅ {t('stampDone')}</p>}
      </div>
    </Screen>
  );
}

function Stat({ v, label }: { v: number; label: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 py-2">
      <div className="text-2xl font-black text-violet-700">{v}</div>
      <div className="text-xs font-bold text-slate-500">{label}</div>
    </div>
  );
}
