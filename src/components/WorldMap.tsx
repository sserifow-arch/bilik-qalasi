import { useMemo, type ReactNode } from 'react';
import { TRAVEL, TRAVEL_BY_ID } from '../data/travel';
import { FLAGS } from '../data/art';
import { useStore } from '../lib/store';
import { AZ_CITIES, CAUCASUS, PIN, type City } from '../data/geo';
export { AZ_CITIES, CAUCASUS, PIN, type City };

/* Sadələşdirilmiş, orijinal illüstrativ xəritə (ekvidistant proyeksiya, 1000×500). Sərhədlər dəqiq deyil — öyrənmə üçündür. */
const X = (lon: number) => ((lon + 180) / 360) * 1000;
const Y = (lat: number) => ((90 - lat) / 180) * 500;
const poly = (pts: [number, number][]) => pts.map(([lo, la]) => `${X(lo).toFixed(1)},${Y(la).toFixed(1)}`).join(' ');

const LAND: [number, number][][] = [
  // Şimali Amerika
  [[-165, 65], [-160, 71], [-130, 71], [-110, 73], [-85, 73], [-75, 68], [-64, 60], [-56, 52], [-66, 45], [-75, 38], [-81, 31], [-80, 25], [-90, 29], [-97, 26], [-97, 20], [-90, 16], [-84, 10], [-78, 8], [-86, 13], [-95, 16], [-105, 20], [-112, 29], [-117, 33], [-124, 40], [-124, 48], [-133, 56], [-150, 60], [-165, 60]],
  // Qrenlandiya
  [[-55, 60], [-45, 60], [-20, 70], [-20, 80], [-60, 82], [-72, 78], [-55, 70]],
  // Cənubi Amerika
  [[-78, 8], [-60, 10], [-50, 0], [-35, -6], [-40, -22], [-48, -27], [-58, -38], [-65, -41], [-66, -55], [-73, -50], [-75, -40], [-71, -18], [-77, -10], [-81, -4], [-80, 2]],
  // Avrasiya
  [[-10, 36], [-9, 43], [-1, 46], [-4, 48], [2, 51], [8, 54], [8, 57], [5, 62], [15, 69], [28, 71], [40, 67], [60, 70], [80, 73], [100, 77], [120, 73], [140, 72], [160, 70], [180, 68], [180, 64], [165, 60], [156, 51], [142, 46], [135, 35], [128, 35], [122, 30], [121, 23], [110, 20], [106, 10], [100, 13], [98, 8], [103, 1], [98, 16], [92, 21], [88, 22], [80, 13], [77, 8], [73, 18], [67, 25], [57, 25], [56, 27], [52, 24], [56, 23], [59, 22], [55, 17], [44, 12], [43, 15], [35, 28], [34, 31], [36, 36], [28, 37], [26, 40], [23, 36], [20, 40], [13, 45], [16, 41], [18, 40], [12, 38], [9, 44], [3, 43], [-1, 37]],
  // Afrika
  [[-17, 21], [-17, 15], [-13, 8], [-8, 4], [4, 6], [9, 4], [10, -2], [13, -6], [12, -18], [18, -34], [26, -34], [33, -26], [40, -15], [40, -5], [51, 11], [43, 12], [37, 22], [33, 31], [20, 31], [10, 37], [-6, 36], [-10, 30]],
  [[44, -25], [47, -25], [50, -15], [48, -13], [44, -17]],
  // Avstraliya, Yeni Zelandiya, Yaponiya, Britaniya, İndoneziya
  [[114, -22], [122, -17], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [133, -32], [116, -35], [114, -26]],
  [[172, -35], [178, -38], [174, -41], [168, -46], [166, -45], [172, -40]],
  [[130, 31], [135, 34], [140, 36], [142, 40], [141, 45], [139, 40], [136, 36], [130, 34]],
  [[-5, 50], [1, 51], [0, 53], [-3, 56], [-5, 58], [-6, 56], [-3, 54], [-5, 52]],
  [[95, 5], [105, -6], [115, -8], [125, -9], [140, -9], [140, -3], [130, -1], [118, 1], [110, 2], [100, 2]],
];
const WATER: [number, number][][] = [
  // Xəzər dənizi
  [[47, 45], [50, 46.5], [53, 45], [51, 41], [53, 40], [54, 37.5], [51, 36.7], [49, 38], [49.4, 40.3], [48, 42]],
  // Qara dəniz
  [[28, 41], [28, 44], [31, 46], [34, 45], [37, 46], [39, 44], [41, 42], [36, 41.5], [31, 41.2]],
];
const AZ_MAIN: [number, number][] = [[45, 41.2], [46.5, 41.9], [47.4, 41.6], [48.6, 41.8], [49.5, 40.6], [50.4, 40.3], [49.6, 40.1], [49.3, 39.5], [48.9, 38.4], [48, 38.9], [48.3, 39.4], [47, 39.2], [46.5, 38.9], [46.5, 39.6], [45.6, 39.9], [45.9, 40.6]];
const AZ_NAX: [number, number][] = [[44.8, 39.7], [45.6, 39.4], [46.1, 38.9], [45.4, 38.9], [44.8, 39.2]];

export type MapView = 'world' | 'cau' | 'az';
const VB: Record<MapView, [number, number, number, number]> = {
  world: [0, 22, 1000, 390],
  cau: [X(28), Y(47.5), X(62) - X(28), Y(31) - Y(47.5)],
  az: [X(44.2), Y(42.4), X(51) - X(44.2), Y(38.1) - Y(42.4)],
};

export interface PinState {
  /** göstərmə üslubu */
  tone?: 'ok' | 'bad' | 'target' | 'done' | 'plain';
  showFlag?: boolean;
}

/**
 * İnteraktiv xəritə. Dünya görünüşündə Qafqaz ölkələri bir «qrup» düyməsi kimidir (toxunanda böyüyür).
 */
export function WorldMap({
  view,
  onView,
  onPick,
  onCity,
  pins,
  flags = true,
  labels = true,
  className = '',
}: {
  view: MapView;
  onView?: (v: MapView) => void;
  onPick?: (id: string) => void;
  onCity?: (c: City) => void;
  pins?: Record<string, PinState>;
  flags?: boolean;
  labels?: boolean;
  className?: string;
}) {
  const { L, t } = useStore();
  const [vx, vy, vw, vh] = VB[view];
  const r = vw * (view === 'world' ? 0.011 : 0.016);
  const hit = vw * (view === 'world' ? 0.026 : 0.035);
  const visible = useMemo(() => TRAVEL.filter((c) => PIN[c.id] && (view === 'world' ? !CAUCASUS.has(c.id) : view === 'cau' ? CAUCASUS.has(c.id) || c.id === 'ru' : false)), [view]);
  const fs = vw * (view === 'world' ? 0.016 : 0.028);
  const cont: [string, number, number][] = [
    [t('cont_namerica'), -105, 50], [t('cont_samerica'), -60, -15], [t('cont_europe'), 15, 58], [t('cont_asia'), 95, 52], [t('cont_africa'), 20, 8], [t('contOceania'), 134, -26],
  ];
  const caucasusTone = Object.entries(pins ?? {}).find(([id, s]) => CAUCASUS.has(id) && s.tone && s.tone !== 'plain')?.[1].tone;
  const pinFill = (s?: PinState) => (s?.tone === 'ok' || s?.tone === 'done' ? '#10b981' : s?.tone === 'bad' ? '#f43f5e' : s?.tone === 'target' ? '#f59e0b' : '#6844f5');
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className={`block w-full select-none ${className}`} role="img" aria-label={t('worldMap')}>
      <rect x={vx} y={vy} width={vw} height={vh} fill="#dbeefe" />
      {LAND.map((p, i) => (
        <polygon key={i} points={poly(p)} fill="#cdebc0" stroke="#ffffff" strokeWidth={vw * 0.0015} strokeLinejoin="round" />
      ))}
      {WATER.map((p, i) => (
        <polygon key={'w' + i} points={poly(p)} fill="#dbeefe" stroke="#c3e1fb" strokeWidth={vw * 0.001} />
      ))}
      {/* Azərbaycan həmişə vurğulanır */}
      <g onClick={() => view === 'cau' && onView?.('az')} style={{ cursor: view === 'cau' ? 'pointer' : undefined }}>
        <polygon points={poly(AZ_MAIN)} fill="#a996ff" stroke="#6844f5" strokeWidth={vw * (view === 'world' ? 0.0012 : 0.003)} strokeLinejoin="round" />
        <polygon points={poly(AZ_NAX)} fill="#a996ff" stroke="#6844f5" strokeWidth={vw * (view === 'world' ? 0.0012 : 0.003)} strokeLinejoin="round" />
      </g>
      {view === 'world' && labels && cont.map(([n, lo, la]) => (
        <text key={n} x={X(lo)} y={Y(la)} textAnchor="middle" fontSize={fs} fontWeight={900} fill="#5d7a55" opacity={0.75} style={{ pointerEvents: 'none' }}>
          {n}
        </text>
      ))}
      {view === 'cau' && labels && (
        <>
          <text x={X(50.8)} y={Y(43.4)} fontSize={fs * 0.8} fontWeight={800} fill="#3b82f6" textAnchor="middle" style={{ pointerEvents: 'none' }}>{t('caspianSea')}</text>
          <text x={X(34)} y={Y(43.3)} fontSize={fs * 0.8} fontWeight={800} fill="#3b82f6" textAnchor="middle" style={{ pointerEvents: 'none' }}>{t('blackSea')}</text>
        </>
      )}
      {/* Qafqaz qrupu (dünya görünüşü) */}
      {view === 'world' && (
        <g onClick={() => onView?.('cau')} style={{ cursor: 'pointer' }} role="button" aria-label={t('zoomCaucasus')}>
          <circle cx={X(46)} cy={Y(39)} r={hit * 1.25} fill="transparent" />
          <circle cx={X(46)} cy={Y(39)} r={r * 2.1} fill={caucasusTone ? pinFill({ tone: caucasusTone }) : '#f59e0b'} stroke="#fff" strokeWidth={r * 0.35} className="bk-mappulse" />
          <text x={X(46)} y={Y(39) + r * 0.75} textAnchor="middle" fontSize={r * 2} fontWeight={900} fill="#fff" style={{ pointerEvents: 'none' }}>
            +
          </text>
        </g>
      )}
      {visible.map((c) => {
        const [la, lo] = PIN[c.id];
        const s = pins?.[c.id];
        const code = FLAGS[c.flag];
        const show = flags && (s?.showFlag ?? true) && code;
        const fill = pinFill(s);
        const cx = X(lo), cy = Y(la);
        return (
          <g key={c.id} onClick={() => onPick?.(c.id)} style={{ cursor: onPick ? 'pointer' : undefined }} role={onPick ? 'button' : undefined} aria-label={L(c.name)} className={s?.tone === 'bad' ? 'bk-shake' : undefined}>
            <circle cx={cx} cy={cy} r={hit} fill="transparent" />
            {s?.tone === 'target' && <circle cx={cx} cy={cy} r={r * 2.2} fill="none" stroke="#f59e0b" strokeWidth={r * 0.4} className="bk-mappulse" />}
            <circle cx={cx} cy={cy} r={r * 1.35} fill="#fff" stroke={fill} strokeWidth={r * 0.35} />
            {show ? (
              <>
                <clipPath id={`clip-${view}-${c.id}`}>
                  <circle cx={cx} cy={cy} r={r * 1.15} />
                </clipPath>
                <image href={`./flags/${code}.webp`} x={cx - r * 1.55} y={cy - r * 1.16} width={r * 3.1} height={r * 2.32} preserveAspectRatio="xMidYMid slice" clipPath={`url(#clip-${view}-${c.id})`} />
              </>
            ) : (
              <circle cx={cx} cy={cy} r={r * 0.75} fill={fill} />
            )}
            {labels && view !== 'world' && (
              <text x={cx} y={cy + r * 2.9} textAnchor="middle" fontSize={fs * 0.72} fontWeight={900} fill="#1f1b3a" stroke="#fff" strokeWidth={fs * 0.18} paintOrder="stroke" style={{ pointerEvents: 'none' }}>
                {L(TRAVEL_BY_ID[c.id].name)}
              </text>
            )}
          </g>
        );
      })}
      {view === 'az' &&
        AZ_CITIES.map((c) => {
          const cx = X(c.at[1]), cy = Y(c.at[0]);
          return (
            <g key={c.id} onClick={() => onCity?.(c)} style={{ cursor: 'pointer' }} role="button" aria-label={L(c.name)}>
              <circle cx={cx} cy={cy} r={hit * 0.7} fill="transparent" />
              <circle cx={cx} cy={cy} r={r * (c.id === 'baku' ? 1.1 : 0.8)} fill={c.id === 'baku' ? '#f59e0b' : '#fff'} stroke="#6844f5" strokeWidth={r * 0.3} />
              <text x={cx} y={cy - r * 1.6} textAnchor="middle" fontSize={fs * 0.6} fontWeight={900} fill="#1f1b3a" stroke="#fff" strokeWidth={fs * 0.15} paintOrder="stroke" style={{ pointerEvents: 'none' }}>
                {L(c.name)}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

/** Görünüş seçimi: Dünya · Qafqaz · Azərbaycan */
export function ViewSwitch({ view, onView, extra }: { view: MapView; onView: (v: MapView) => void; extra?: ReactNode }) {
  const { t } = useStore();
  const items: [MapView, string][] = [
    ['world', '🌍 ' + t('viewWorld')],
    ['cau', '🏔️ ' + t('viewCaucasus')],
    ['az', '🇦🇿 ' + t('viewAz')],
  ];
  return (
    <div className="mb-3 flex gap-1.5 rounded-2xl bg-brand-50 p-1">
      {items.map(([v, label]) => (
        <button key={v} onClick={() => onView(v)} aria-pressed={view === v} className={`flex-1 rounded-xl px-1 py-2 text-[13px] font-black ${view === v ? 'bg-white text-brand-700 shadow-sm' : 'text-brand-600/70'}`}>
          {label}
        </button>
      ))}
      {extra}
    </div>
  );
}
