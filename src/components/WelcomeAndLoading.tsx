import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Anchor, BookOpen, Flag, Newspaper } from 'lucide-react';
import { VietnamFlagIcon } from './HistoricalIcons';

interface WelcomeScreenProps {
  userName: string;
  backgroundUrl: string;
  onComplete: () => void;
}

export function WelcomeScreen({ userName, backgroundUrl, onComplete }: WelcomeScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 1900);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-6 overflow-hidden bg-[#110E0D]">
      <img
        src={backgroundUrl}
        alt="Chào mừng"
        className="absolute inset-0 w-full h-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-radial from-red-950/35 via-[#110E0D]/80 to-[#110E0D]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 text-center max-w-xl"
      >
        <div className="inline-flex items-center justify-center mb-5">
          <VietnamFlagIcon className="w-10 h-7 shadow-lg" />
        </div>
        <h2
          className="font-display text-3xl sm:text-5xl font-bold text-amber-100 tracking-tight drop-shadow-[0_0_28px_rgba(245,158,11,0.4)]"
        >
          Welcome, {userName}
        </h2>
        <p className="mt-3 text-sm sm:text-base text-stone-300">
          Đang mở không gian tư liệu lịch sử cách mạng Việt Nam...
        </p>
      </motion.div>
    </div>
  );
}

interface LoadingScreenProps {
  title: string;
  subtitle?: string;
  backgroundUrl: string;
  overlayOpacity?: number;
  branchId?: string;
  showPartyTitleAt100?: boolean;
  partyTitleText?: string;
  onComplete: () => void;
}

function BranchThemeGlyph({ branchId }: { branchId?: string }) {
  if (branchId === 'branch-1') {
    return (
      <motion.div
        animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="w-16 h-16 rounded-2xl bg-red-950/70 border border-amber-400/35 flex items-center justify-center shadow-lg"
      >
        <Anchor className="w-8 h-8 text-amber-300" />
      </motion.div>
    );
  }
  if (branchId === 'branch-2') {
    return (
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
        className="w-16 h-16 rounded-2xl bg-amber-950/70 border border-amber-400/35 flex items-center justify-center shadow-lg"
      >
        <BookOpen className="w-8 h-8 text-amber-300" />
      </motion.div>
    );
  }
  if (branchId === 'branch-3') {
    return (
      <motion.div
        animate={{ x: [-3, 3, -3] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="w-16 h-16 rounded-2xl bg-teal-950/70 border border-amber-400/35 flex items-center justify-center shadow-lg"
      >
        <Newspaper className="w-8 h-8 text-amber-300" />
      </motion.div>
    );
  }
  return (
    <motion.div
      animate={{ scale: [1, 1.07, 1] }}
      transition={{ duration: 2.0, repeat: Infinity, ease: 'easeInOut' }}
      className="w-16 h-16 rounded-2xl bg-red-950/70 border border-amber-400/40 flex items-center justify-center shadow-lg"
    >
      <Flag className="w-8 h-8 text-amber-300" />
    </motion.div>
  );
}

export function LoadingProgressScreen({
  title,
  subtitle,
  backgroundUrl,
  overlayOpacity = 0.74,
  branchId,
  showPartyTitleAt100 = false,
  partyTitleText = 'ĐẢNG CỘNG SẢN VIỆT NAM',
  onComplete,
}: LoadingScreenProps) {
  const [percent, setPercent] = useState(1);
  const [showBigTitle, setShowBigTitle] = useState(false);

  useEffect(() => {
    setPercent(1);
    setShowBigTitle(false);

    const totalDuration = showPartyTitleAt100 ? 2500 : 1850;
    const stepMs = totalDuration / 99;
    let current = 1;

    const interval = window.setInterval(() => {
      current += 1;
      if (current >= 100) {
        setPercent(100);
        window.clearInterval(interval);
        if (showPartyTitleAt100) {
          window.setTimeout(() => setShowBigTitle(true), 220);
          window.setTimeout(onComplete, 1650);
        } else {
          window.setTimeout(onComplete, 320);
        }
      } else {
        setPercent(current);
      }
    }, stepMs);

    return () => window.clearInterval(interval);
  }, [onComplete, showPartyTitleAt100, branchId, title]);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-6 overflow-hidden bg-[#110E0D]">
      <img
        src={backgroundUrl}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 scale-105"
      />
      <div
        className="absolute inset-0 bg-[#110E0D]"
        style={{ opacity: Math.min(0.92, Math.max(0.45, overlayOpacity)) }}
      />

      {!showBigTitle ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-lg text-center flex flex-col items-center"
        >
          <BranchThemeGlyph branchId={branchId} />

          <h2 className="mt-6 font-display text-2xl sm:text-3xl font-bold text-[#F7F1E5] text-balance">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-2 text-sm text-stone-300 max-w-md leading-relaxed">{subtitle}</p>
          )}

          {/* Progress Bar */}
          <div className="w-full mt-8">
            <div className="flex items-center justify-between text-xs text-amber-200/90 mb-2">
              <span className="tracking-wider uppercase">Đang tải tư liệu</span>
              <span className="font-mono tabular-nums font-semibold text-sm text-amber-300">
                {percent}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-stone-900/90 border border-amber-200/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-red-700 via-amber-500 to-amber-300 transition-[width] duration-75 ease-linear"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 text-center max-w-4xl"
        >
          <div className="flex justify-center mb-5">
            <VietnamFlagIcon className="w-14 h-9 shadow-2xl" />
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-wide text-amber-300 drop-shadow-[0_4px_30px_rgba(185,28,28,0.65)] text-balance">
            {partyTitleText}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-amber-100/85 tracking-widest uppercase">
            Sơ đồ tư duy lịch sử tương tác
          </p>
        </motion.div>
      )}
    </div>
  );
}
