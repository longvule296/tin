import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Calendar, ChevronRight, Layers } from 'lucide-react';
import type { AnimationPreset, MindMapNode } from '../types/mindmap';
import { getMotionConfig } from '../lib/animations';
import { SafeImage } from './SafeImage';

interface BranchDetailViewProps {
  branch: MindMapNode;
  allBranches: MindMapNode[];
  subNodes: MindMapNode[];
  defaultSubAnimation: AnimationPreset;
  onBack: () => void;
  onSwitchBranch: (branch: MindMapNode) => void;
}

function TypewriterText({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    setDisplayed('');
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 2;
      if (idx >= text.length) {
        setDisplayed(text);
        window.clearInterval(interval);
      } else {
        setDisplayed(text.slice(0, idx));
      }
    }, 14);
    return () => window.clearInterval(interval);
  }, [text]);

  return <span>{displayed}</span>;
}

export function BranchDetailView({
  branch,
  allBranches,
  subNodes,
  defaultSubAnimation,
  onBack,
  onSwitchBranch,
}: BranchDetailViewProps) {
  const [selectedSubId, setSelectedSubId] = useState<string | null>(
    subNodes[0]?.id ?? null
  );
  const [hoveredSubId, setHoveredSubId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSubId(subNodes[0]?.id ?? null);
  }, [branch.id, subNodes]);

  const activeSubNode =
    subNodes.find((s) => s.id === selectedSubId) || subNodes[0] || null;

  const activePreset: AnimationPreset =
    activeSubNode?.animation || defaultSubAnimation || 'cinematic';
  const motionCfg = getMotionConfig(activePreset, 480);

  return (
    <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
      {/* Top Return & Branch Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-amber-200/15">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-amber-200 hover:text-amber-100 bg-[#1B1614] hover:bg-[#241D1A] border border-amber-200/20 px-4 py-2 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Sơ đồ tư duy</span>
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1">
          {allBranches.map((item, idx) => {
            const isCurrent = item.id === branch.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => !isCurrent && onSwitchBranch(item)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-red-800 text-amber-50 border border-amber-300/35'
                    : 'bg-[#191412] text-stone-300 hover:text-amber-200 border border-amber-200/10'
                }`}
              >
                Nhánh {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Branch Hero Banner */}
      <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#191412]/85 border border-amber-200/15 rounded-2xl p-5 sm:p-7">
        <div className="lg:col-span-8 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs text-amber-300/90 mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>Nhánh lịch sử</span>
            {branch.yearBadge && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{branch.yearBadge}</span>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#F7F1E5] leading-tight text-balance">
            {branch.title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-stone-300 leading-relaxed max-w-2xl">
            {branch.content}
          </p>
        </div>
        <div className="lg:col-span-4">
          <SafeImage
            src={branch.imageUrl}
            alt={branch.title}
            aspectClass="aspect-[4/3] lg:h-full"
          />
        </div>
      </div>

      {/* Sub-Nodes Tree + Editorial Detail Panel */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Sub-nodes list */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-amber-200 tracking-wide">
              Các ý trọng tâm ({subNodes.length})
            </h2>
            <span className="text-xs text-stone-400">Chọn một ý để xem chi tiết</span>
          </div>

          {subNodes.length === 0 ? (
            <div className="rounded-xl bg-[#191412] border border-amber-200/15 p-6 text-center text-sm text-stone-400">
              Nhánh này chưa có nhánh nhỏ. Quản trị viên có thể thêm nhánh nhỏ trong mục Quản lý.
            </div>
          ) : (
            <div className="relative pl-5 space-y-3">
              <div
                className="absolute left-1.5 top-3 bottom-3 w-px bg-amber-300/25"
                aria-hidden="true"
              />
              {subNodes.map((sub, idx) => {
                const isSelected = activeSubNode?.id === sub.id;
                const isHovered = hoveredSubId === sub.id;
                const isDimmed = hoveredSubId !== null && !isHovered && !isSelected;

                return (
                  <button
                    key={sub.id}
                    type="button"
                    onMouseEnter={() => setHoveredSubId(sub.id)}
                    onMouseLeave={() => setHoveredSubId(null)}
                    onClick={() => setSelectedSubId(sub.id)}
                    className={`relative w-full text-left rounded-xl p-4 border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#251A17] border-amber-400/60 shadow-[0_0_24px_rgba(245,158,11,0.2)] scale-[1.01]'
                        : 'bg-[#191412]/90 border-amber-200/15 hover:border-amber-300/45 hover:scale-[1.02] hover:brightness-110'
                    } ${isDimmed ? 'opacity-55' : 'opacity-100'}`}
                  >
                    <span
                      className={`absolute -left-[19px] top-5 w-2.5 h-2.5 rounded-full border-2 border-[#110E0D] ${
                        isSelected ? 'bg-amber-400' : 'bg-stone-500'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-amber-300/85 mb-1">
                          <span className="font-mono tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {sub.yearBadge && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-stone-300">
                                {sub.yearBadge}
                              </span>
                            </>
                          )}
                        </div>
                        <h3
                          className={`text-sm sm:text-base leading-snug ${
                            isSelected || isHovered
                              ? 'font-bold text-amber-100'
                              : 'font-medium text-[#F5EFE6]'
                          }`}
                        >
                          {sub.title}
                        </h3>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected ? 'text-amber-300 translate-x-0.5' : 'text-stone-500'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Detailed Reading Panel */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {activeSubNode && (
              <motion.article
                key={activeSubNode.id}
                initial={motionCfg.initial}
                animate={motionCfg.animate}
                exit={motionCfg.exit}
                transition={motionCfg.transition}
                className={`relative overflow-hidden rounded-2xl bg-[#191412]/95 border border-amber-200/20 p-6 sm:p-8 shadow-2xl ${
                  motionCfg.className || ''
                }`}
              >
                {/* Decorative floating gold sparks if particles preset is active */}
                {activePreset === 'particles' && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    {[12, 28, 46, 68, 84].map((leftPct, i) => (
                      <motion.span
                        key={leftPct}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: [0, 0.7, 0], y: -40 }}
                        transition={{ duration: 1.8 + i * 0.25, repeat: Infinity }}
                        style={{ left: `${leftPct}%`, bottom: '12%' }}
                        className="absolute w-1.5 h-1.5 rounded-full bg-amber-300/70"
                      />
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 text-xs text-amber-300/90 mb-3">
                  {activeSubNode.yearBadge && (
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      {activeSubNode.yearBadge}
                    </span>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{activeSubNode.shortLabel || branch.title}</span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F1E5] leading-snug text-balance">
                  {activeSubNode.title}
                </h2>

                <div className="mt-5">
                  <SafeImage
                    src={activeSubNode.imageUrl || branch.imageUrl}
                    alt={activeSubNode.title}
                    aspectClass="aspect-[16/9]"
                  />
                </div>

                <div className="mt-6 text-base sm:text-lg text-stone-200 leading-relaxed max-w-prose">
                  {activePreset === 'typewriter' ? (
                    <TypewriterText text={activeSubNode.content} />
                  ) : (
                    <p>{activeSubNode.content}</p>
                  )}
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
