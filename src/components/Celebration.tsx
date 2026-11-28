import { createPortal } from 'react-dom';
import { useStore } from '../lib/store';
import { ACHIEVEMENTS } from '../lib/progress';
import type { StrKey } from '../i18n/strings';
import { Emo } from './Emo';
import { Btn } from './ui';

/** Yeni nailiyyət: qısa animasiya, ad, səbəb və real mükafat */
export function Celebration() {
  const { celebrate, dismissCelebrate, t, go, route } = useStore();
  const id = celebrate[0];
  const a = id ? ACHIEVEMENTS.find((x) => x.id === id) : null;
  if (!a) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] grid place-items-center px-6" role="dialog" aria-modal="true" aria-labelledby="ach-title">
      <button aria-label={t('close')} className="bk-fade absolute inset-0 bg-ink/50" onClick={dismissCelebrate} />
      <div className="bk-celebrate relative w-full max-w-sm overflow-hidden rounded-[32px] bg-white px-6 pb-6 pt-8 text-center shadow-2xl">
        <div className="bk-rays pointer-events-none absolute left-1/2 top-[86px] h-[260px] w-[260px] rounded-full" style={{ transform: "translate(-50%, -50%)" }} aria-hidden />
        <div className="relative mx-auto grid h-28 w-28 place-items-center rounded-full bg-amber-100 ring-8 ring-amber-50">
          <Emo e={a.emoji} className="bk-medal text-6xl" />
        </div>
        <p className="relative mt-5 text-sm font-black uppercase tracking-wide text-amber-600">{t('newAchievement')}</p>
        <h2 id="ach-title" className="relative mt-1 text-2xl font-black leading-tight text-ink">
          {t(('a_' + a.id) as StrKey)}
        </h2>
        <p className="relative mt-2 font-bold leading-snug text-muted">{t(('ad_' + a.id) as StrKey)}</p>
        <div className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-lg font-black text-amber-700">
          +{a.coins} <Emo e="🪙" />
        </div>
        <p className="relative mt-2 text-xs font-bold text-muted">{t('achAdded')}</p>
        <div className="relative mt-5 grid gap-2">
          <Btn kind="accent" onClick={dismissCelebrate}>
            {t('great')}
          </Btn>
          {route.name !== 'achievements' && (
            <button
              className="py-2 text-sm font-black text-brand-600"
              onClick={() => {
                dismissCelebrate();
                go({ name: 'achievements' });
              }}
            >
              {t('seeAchievements')} →
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
