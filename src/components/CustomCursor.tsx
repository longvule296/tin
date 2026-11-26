import React, { useEffect, useRef, useState } from 'react';
import { HammerSickleEmblem } from './HistoricalIcons';

interface ClickBurst {
  id: number;
  x: number;
  y: number;
  type: 'star' | 'emblem';
}

export function CustomCursor({ isAdmin }: { isAdmin: boolean }) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [bursts, setBursts] = useState<ClickBurst[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    // Only enable custom cursor on pointer-fine desktop devices
    const media = window.matchMedia('(pointer: fine)');
    setEnabled(media.matches);
    const onMediaChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    media.addEventListener('change', onMediaChange);
    return () => media.removeEventListener('change', onMediaChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const animate = () => {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const spawnBurst = (x: number, y: number, type: 'star' | 'emblem') => {
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-6), { id, x, y, type }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, 900);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        spawnBurst(e.clientX, e.clientY, 'star');
      } else if (e.button === 2) {
        spawnBurst(e.clientX, e.clientY, 'emblem');
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      // Keep right-click usable inside form inputs and admin editing controls,
      // while showing the Hammer & Sickle emblem pulse everywhere.
      spawnBurst(e.clientX, e.clientY, 'emblem');
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAdmin) return;
      const key = e.key.toLowerCase();
      const blocked =
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        (e.ctrlKey && key === 'u');
      if (blocked) {
        e.preventDefault();
        setNotice('Chế độ trình bày lịch sử đang được bảo vệ cho người xem.');
        window.setTimeout(() => setNotice(null), 2400);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, isAdmin]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden" aria-hidden="true">
      {/* Follower ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -ml-4 -mt-4 w-8 h-8 rounded-full border border-amber-400/55 bg-amber-500/5 transition-opacity duration-200 will-change-transform"
      />
      {/* Center dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-1 -mt-1 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.75)] will-change-transform"
      />

      {/* Click bursts */}
      {bursts.map((burst) =>
        burst.type === 'star' ? (
          <div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            className="fixed cursor-star-burst"
          >
            <svg viewBox="0 0 32 32" className="w-7 h-7 drop-shadow-[0_0_8px_rgba(251,191,36,0.7)]">
              <polygon
                points="16,2 19.8,11.4 30,12.2 22.2,18.8 24.6,28.8 16,23.4 7.4,28.8 9.8,18.8 2,12.2 12.2,11.4"
                fill="#FBBF24"
                stroke="#B91C1C"
                strokeWidth="1.2"
              />
            </svg>
          </div>
        ) : (
          <div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            className="fixed cursor-emblem-pulse flex items-center justify-center rounded-full bg-red-950/85 border border-amber-400/60 p-2 shadow-[0_0_18px_rgba(185,28,28,0.55)]"
          >
            <HammerSickleEmblem className="w-6 h-6" color="#FBBF24" />
          </div>
        )
      )}

      {notice && (
        <div className="fixed bottom-5 right-5 bg-[#1B1614]/95 border border-amber-300/30 text-amber-100 text-xs px-4 py-2.5 rounded-lg shadow-xl">
          {notice}
        </div>
      )}
    </div>
  );
}
