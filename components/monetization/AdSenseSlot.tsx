'use client';

import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

interface AdSenseSlotProps {
  slotId: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  layout?: 'in-article' | '';
  minHeightClass?: string;
  label?: string;
}

export default function AdSenseSlot({
  slotId,
  format = 'auto',
  layout = '',
  minHeightClass = 'min-h-[110px]',
  label = 'Advertisement',
}: AdSenseSlotProps) {
  const pushedRef = useRef(false);
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !slotId || pushedRef.current) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore duplicate push errors during React strict mode re-renders
    }
  }, [clientId, slotId]);

  if (!clientId) {
    return null;
  }

  return (
    <aside
      aria-label={label}
      className={`my-6 rounded-xl border border-[#E5E3DC] bg-white/80 px-3 py-2.5 text-center shadow-2xs ${minHeightClass}`}
    >
      <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5">
        {label}
      </span>
      <ins
        className="adsbygoogle block overflow-hidden"
        style={{ display: 'block', textAlign: 'center' }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format={format}
        {...(layout ? { 'data-ad-layout': layout } : {})}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
