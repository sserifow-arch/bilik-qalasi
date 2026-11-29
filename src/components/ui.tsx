import { type ReactNode } from 'react';
import { useStore } from '../lib/store';
import { sfx } from '../lib/sound';
import { Mascot, type Mood } from './Mascot';
import { ACCESSORIES } from '../data/cosmetics';
import { Emo } from './Emo';

export function Screen({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bk-screen mx-auto min-h-screen max-w-xl px-4 pb-[calc(env(safe-area-inset-bottom)+28px)] ${className}`}>{children}</div>;
}

export function TopBar({ title, right, onBack }: { title: string; right?: ReactNode; onBack?: () => void }) {
  const { back, t } = useStore();
  return (
    <header className="sticky top-0 z-20 -mx-4 mb-4 flex items-center gap-3 bg-page/90 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] backdrop-blur">
      <button
        aria-label={t('back')}
        onClick={() => {
          sfx.tap();
          (onBack ?? back)();
        }}
        className="bk-surface bk-press grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-xl text-brand-700"
      >
        ←
      </button>
      <h1 className="min-w-0 flex-1 truncate text-xl font-black text-ink">{title}</h1>
      {right}
    </header>
  );
}

export function Card({ children, className = '', onClick, disabled }: { children: ReactNode; className?: string; onClick?: () => void; disabled?: boolean }) {
  const cls = `bk-surface block w-full rounded-3xl p-4 text-left ${onClick && !disabled ? 'bk-press' : ''} ${disabled ? 'opacity-50' : ''} ${className}`;
  if (!onClick) return <div className={cls}>{children}</div>;
  return (
    <button
      className={cls}
      onClick={() => {
        if (disabled) return;
        sfx.tap();
        onClick();
      }}
    >
      {children}
    </button>
  );
}

type Kind = 'primary' | 'accent' | 'success' | 'ghost' | 'danger' | 'teal';
const K: Record<Kind, string> = {
  primary: 'bg-brand-600 text-white shadow-[0_3px_0_#4527c4]',
  accent: 'bg-amber-400 text-amber-950 shadow-[0_3px_0_#d08a00]',
  success: 'bg-emerald-500 text-white shadow-[0_3px_0_#0f8a5f]',
  teal: 'bg-teal-500 text-white shadow-[0_3px_0_#0b7f74]',
  danger: 'bg-rose-500 text-white shadow-[0_3px_0_#b4234a]',
  ghost: 'bg-brand-50 text-brand-700',
};
export function Btn({ children, kind = 'primary', onClick, disabled, className = '' }: { children: ReactNode; kind?: Kind; onClick?: () => void; disabled?: boolean; className?: string }) {
  return (
    <button
      disabled={disabled}
      onClick={() => {
        sfx.tap();
        onClick?.();
      }}
      className={`min-h-[54px] rounded-[18px] px-5 py-3 text-lg font-extrabold transition active:translate-y-1 active:shadow-none disabled:pointer-events-none disabled:opacity-40 ${K[kind]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Pill({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`bk-surface inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold text-ink ${className}`}>{children}</span>;
}

export function Stars({ n, of = 3, className = '' }: { n: number; of?: number; className?: string }) {
  return (
    <span className={className} aria-label={`${n}/${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? '' : 'opacity-25 grayscale'}>
          ⭐
        </span>
      ))}
    </span>
  );
}

export function Progress({ value, className = '', color = 'bg-brand-500' }: { value: number; className?: string; color?: string }) {
  return (
    <div className={`h-2.5 overflow-hidden rounded-full bg-brand-100 ${className}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.max(0, Math.min(1, value)) * 100)}>
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
  );
}

/** Maskotun nitq balonu */
export function Brainy({ text, mood = 'happy', size = 72 }: { text: string; mood?: Mood; size?: number }) {
  return (
    <div className="flex items-end gap-2">
      <Mascot size={size} mood={mood} />
      <div className="bk-surface mb-3 flex-1 rounded-3xl rounded-bl-md px-4 py-3 text-[15px] font-bold leading-snug text-ink">{text}</div>
    </div>
  );
}

/** Avatar + taxılmış aksesuarlar */
export function Avatar({ emoji, equipped = [], size = 56 }: { emoji: string; equipped?: string[]; size?: number }) {
  const acc = ACCESSORIES.filter((a) => equipped.includes(a.id));
  return (
    <span className="relative inline-grid shrink-0 place-items-center rounded-full bg-brand-50 ring-2 ring-white" style={{ width: size, height: size, fontSize: size * 0.58 }}>
      <Emo e={emoji} size="1em" />
      {acc.slice(0, 2).map((a, i) => (
        <span key={a.id} aria-hidden className="absolute" style={{ fontSize: size * 0.34, ...(i === 0 ? { top: -size * 0.16, left: size * 0.3 } : { bottom: -size * 0.05, right: -size * 0.1 }) }}>
          <Emo e={a.emoji} />
        </span>
      ))}
    </span>
  );
}

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+10px)] z-50 flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div key={t.id} className="bk-pop flex items-center gap-3 rounded-3xl bg-white px-4 py-3 shadow-xl">
          <span className="text-3xl">{t.emoji}</span>
          <div>
            <div className="font-black text-ink">{t.title}</div>
            {t.sub && <div className="text-sm font-bold text-brand-600">{t.sub}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Konfetti (yalnız uğur anlarında) */
export function Confetti({ n = 40, behind = false }: { n?: number; behind?: boolean }) {
  const cs = ['#7c5cff', '#26c6da', '#ffc83d', '#ff8a3d', '#2ecc71', '#ff6b8a'];
  return (
    <div className={`pointer-events-none fixed inset-0 overflow-hidden ${behind ? 'z-0' : 'z-40'}`} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          className="bk-confetti absolute top-[-20px] block h-3.5 w-2.5 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, background: cs[i % cs.length], animationDelay: `${(i % 10) * 0.05}s`, animationDuration: `${1.6 + (i % 5) * 0.3}s`, ['--dx' as any]: `${((i * 53) % 160) - 80}px` }}
        />
      ))}
    </div>
  );
}

export function Section({ title, children, right, className = 'mt-7' }: { title: string; children: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-[17px] font-black text-ink">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

/** Rəngli ikon plitəsi (bütün siyahı və kartlarda eyni ölçü) */
export function IconTile({ emoji, tint = 'bg-brand-50', size = 'md', className = '' }: { emoji: ReactNode; tint?: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  if (typeof emoji === 'string') emoji = <Emo e={emoji} size="1.05em" />;
  const s = size === 'sm' ? 'h-11 w-11 text-2xl rounded-xl' : size === 'lg' ? 'h-16 w-16 text-4xl rounded-2xl' : 'h-14 w-14 text-3xl rounded-2xl';
  return (
    <span className={`grid shrink-0 place-items-center ${s} ${tint} ${className}`} aria-hidden>
      {emoji}
    </span>
  );
}

/** Siyahı sətri: ikon + başlıq + alt mətn + sağ tərəf */
export function Row({ emoji, tint, title, sub, right, onClick, className = '' }: { emoji: ReactNode; tint?: string; title: ReactNode; sub?: ReactNode; right?: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <Card onClick={onClick} className={`flex items-center gap-4 ${className}`}>
      <IconTile emoji={emoji} tint={tint} />
      <span className="min-w-0 flex-1">
        <span className="block font-black leading-tight text-ink">{title}</span>
        {sub && <span className="mt-0.5 block text-sm font-bold leading-snug text-muted">{sub}</span>}
      </span>
      {right ?? (onClick ? <span className="text-2xl text-slate-300" aria-hidden>›</span> : null)}
    </Card>
  );
}

/** Əsas bölmələrin başlığı (geri düyməsi olmayan ekranlar) */
export function PageHeader({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <header className="flex items-end gap-3 pb-3 pt-[calc(env(safe-area-inset-top)+18px)]">
      <div className="min-w-0 flex-1">
        <h1 className="text-[28px] font-black leading-tight text-ink">{title}</h1>
        {sub && <p className="mt-0.5 font-bold text-muted">{sub}</p>}
      </div>
      {right}
    </header>
  );
}

/** Boş vəziyyət */
export function Empty({ emoji, text, action }: { emoji: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-line px-6 py-8 text-center">
      <span className="text-5xl" aria-hidden>
        {emoji}
      </span>
      <p className="mt-3 font-bold text-muted">{text}</p>
      {action && <div className="mt-4 w-full">{action}</div>}
    </div>
  );
}

/** Kiçik nişan */
export function Badge({ children, tone = 'brand' }: { children: ReactNode; tone?: 'brand' | 'amber' | 'green' | 'rose' | 'sky' }) {
  const c = { brand: 'bg-brand-50 text-brand-700', amber: 'bg-amber-100 text-amber-800', green: 'bg-emerald-100 text-emerald-800', rose: 'bg-rose-100 text-rose-700', sky: 'bg-sky-100 text-sky-800' }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-black ${c}`}>{children}</span>;
}

/** Siyahı qrupu: bir neçə oxşar keçidi ayrı kartlar əvəzinə bir səthdə, nazik xətlərlə birləşdirir */
export function ListGroup({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bk-surface overflow-hidden rounded-3xl ${className}`}>{children}</div>;
}

export function ListItem({ emoji, tint = 'bg-brand-50', title, sub, right, onClick }: { emoji: ReactNode; tint?: string; title: ReactNode; sub?: ReactNode; right?: ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={() => {
        sfx.tap();
        onClick();
      }}
      className="bk-li flex w-full items-center gap-3.5 px-4 py-3.5 text-left"
    >
      <IconTile emoji={emoji} tint={tint} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block font-black leading-tight text-ink">{title}</span>
        {sub && <span className="mt-0.5 block truncate text-[13px] font-bold text-muted">{sub}</span>}
      </span>
      {right ?? <span className="text-xl text-slate-300" aria-hidden>›</span>}
    </button>
  );
}
