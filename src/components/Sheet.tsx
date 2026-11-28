import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../lib/store';
import { Btn } from './ui';

/** Aşağıdan açılan pəncərə (bottom sheet) */
export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const { t } = useStore();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  // portal: ekranın animasiyası (transform) pəncərəni alt menyunun altında qoymasın
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true">
      <button aria-label={t('close')} className="bk-fade absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="bk-sheet relative w-full max-w-xl rounded-t-[32px] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-3 shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200" />
        {children}
        <Btn kind="ghost" className="mt-5 w-full" onClick={onClose}>
          {t('close')}
        </Btn>
      </div>
    </div>,
    document.body,
  );
}
