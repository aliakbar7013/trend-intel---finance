'use client';

import { useEffect, useState } from 'react';
import type { TocItem } from '@/lib/headings';

interface TableOfContentsProps {
  headings: TocItem[];
}

export default function TableOfContents({ headings }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -65% 0px',
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) {
    return null;
  }

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;

    const yOffset = -88; // Offset for sticky h-16 navbar + progress bar
    const y = target.getBoundingClientRect().top + window.scrollY + yOffset;
    window.scrollTo({ top: y, behavior: 'smooth' });
    setActiveId(id);
    setMobileOpen(false);
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <nav aria-label="Table of contents" className="w-full">
      {/* Mobile Collapsible Accordion (< lg) */}
      <div className="lg:hidden mb-6 rounded-2xl border border-[#E5E3DC] bg-white shadow-2xs overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="w-full px-4 py-3 flex items-center justify-between text-left"
        >
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
            <span className="w-2 h-2 rounded-full bg-[#047857]" />
            In This Briefing ({headings.length})
          </span>
          <span className="text-xs font-semibold text-[#047857]">
            {mobileOpen ? 'Hide ▲' : 'Jump to section ▼'}
          </span>
        </button>

        {mobileOpen && (
          <ul className="px-4 pb-3.5 pt-1 border-t border-stone-100 space-y-1.5">
            {headings.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleJump(e, item.id)}
                    className={`block py-1.5 px-2.5 rounded-lg text-xs transition-colors ${
                      isActive
                        ? 'bg-[#ECFDF5] text-[#047857] font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-[#F7F6F2]'
                    }`}
                  >
                    {item.text}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Desktop Sticky Sidebar (>= lg) */}
      <div className="hidden lg:block sticky top-24 rounded-2xl border border-[#E5E3DC] bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-stone-100">
          <span className="w-2 h-2 rounded-full bg-[#047857]" />
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            On This Page
          </p>
        </div>

        <ul className="space-y-1 border-l-2 border-[#E5E3DC]">
          {headings.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className="-ml-[2px]">
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleJump(e, item.id)}
                  className={`block pl-3.5 py-1.5 text-xs leading-snug border-l-2 transition-all ${
                    isActive
                      ? 'border-[#047857] text-[#047857] font-bold bg-[#ECFDF5]/60 rounded-r-lg'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
