import { memo, useState } from 'react';
import { ART, FLAGS } from '../data/art';

const seg = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new (Intl as any).Segmenter(undefined, { granularity: 'grapheme' }) : null;
const split = (s: string): string[] => (seg ? Array.from(seg.segment(s), (x: any) => x.segment as string) : Array.from(s));
const key = (g: string) => g.replace(/️/g, '');
const ARTN: Record<string, string> = Object.fromEntries(Object.entries(ART).map(([k, v]) => [key(k), v]));

/** Emojinin offline şəkli (3D illüstrasiya və ya bayraq); yoxdursa null */
export function artUrl(g: string): { src: string; flag: boolean } | null {
  if (FLAGS[g]) return { src: `./flags/${FLAGS[g]}.webp`, flag: true };
  const a = ART[g] ?? ARTN[key(g)];
  return a ? { src: `./art/${a}.webp`, flag: false } : null;
}

function One({ g, size }: { g: string; size: string }) {
  const [bad, setBad] = useState(false);
  const a = artUrl(g);
  if (!a || bad) return <span style={{ fontSize: size, lineHeight: 1 }}>{g}</span>;
  return (
    <img
      src={a.src}
      alt=""
      draggable={false}
      loading="lazy"
      decoding="async"
      onError={() => setBad(true)}
      className={a.flag ? 'inline-block rounded-[3px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.08)]' : 'inline-block object-contain'}
      style={a.flag ? { width: `calc(${size} * 1.25)`, height: `calc(${size} * 0.94)`, verticalAlign: 'middle' } : { width: size, height: size, verticalAlign: 'middle' }}
    />
  );
}

/**
 * Emoji mətnini şəkillərlə göstərir. Hərf və rəqəmlər mətn olaraq qalır.
 * size: CSS ölçüsü ('1em' — ətrafdakı şriftə uyğun).
 */
export const Emo = memo(function Emo({ e, size = '1em', className = '', label }: { e: string; size?: string; className?: string; label?: string }) {
  // ardıcıl mətn hissələri bir yerdə qalır (sözlər hərf-hərf bölünmür)
  const runs: { art: boolean; s: string }[] = [];
  for (const g of split(e)) {
    const art = !!artUrl(g);
    const last = runs[runs.length - 1];
    if (!art && last && !last.art) last.s += g;
    else runs.push({ art, s: g });
  }
  return (
    <span className={`inline-flex flex-wrap items-center justify-center gap-[0.08em] ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {runs.map((r, i) => (r.art ? <One key={i} g={r.s} size={size} /> : <span key={i}>{r.s}</span>))}
    </span>
  );
});
