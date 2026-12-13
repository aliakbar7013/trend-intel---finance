'use client';

import { useEffect, useState } from 'react';

interface ReadingProgressBarProps {
  targetId?: string;
}

export default function ReadingProgressBar({
  targetId = 'article-content',
}: ReadingProgressBarProps) {
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    let ticking = false;

    const updateProgress = () => {
      const targetEl = document.getElementById(targetId);

      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        // Start tracking once the top of the article enters the viewport; finish when its bottom reaches the bottom
        const totalScrollable = Math.max(1, rect.height - windowHeight * 0.65);
        const scrolled = Math.min(Math.max(0, -rect.top + 80), totalScrollable);
        setProgress(Math.round((scrolled / totalScrollable) * 100));
      } else {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
        setProgress(Math.min(100, Math.max(0, Math.round(pct))));
      }

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [targetId]);

  return (
    <div
      role="progressbar"
      aria-label="Article reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      className="fixed top-16 left-0 right-0 z-30 h-[3px] bg-[#E5E3DC]/60 pointer-events-none"
    >
      <div
        style={{ transform: `scaleX(${progress / 100})` }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#047857] via-[#059669] to-[#B45309] transition-transform duration-150 ease-out"
      />
    </div>
  );
}
