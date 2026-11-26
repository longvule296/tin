import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, Compass, Layers } from 'lucide-react';
import type { AnimationPreset, MindMapNode, SiteSettings } from '../types/mindmap';
import { getMotionConfig } from '../lib/animations';
import { HammerSickleEmblem, VietnamFlagIcon } from './HistoricalIcons';
import { SafeImage } from './SafeImage';

interface MindMapStageProps {
  settings: SiteSettings;
  branches: MindMapNode[];
  allNodes: MindMapNode[];
  mainAnimation: AnimationPreset;
  mainDurationMs: number;
  onSelectBranch: (branch: MindMapNode) => void;
}

interface ConnectorPath {
  id: string;
  d: string;
  color: string;
  active: boolean;
}

export function MindMapStage({
  settings,
  branches,
  allNodes,
  mainAnimation,
  mainDurationMs,
  onSelectBranch,
}: MindMapStageProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const branchRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [paths, setPaths] = useState<ConnectorPath[]>([]);

  const leftBranches = useMemo(
    () => branches.filter((_, idx) => idx % 2 === 0),
    [branches]
  );
  const rightBranches = useMemo(
    () => branches.filter((_, idx) => idx % 2 === 1),
    [branches]
  );

  const subCountByBranch = useMemo(() => {
    const map: Record<string, number> = {};
    for (const node of allNodes) {
      if (node.parentId) {
        map[node.parentId] = (map[node.parentId] || 0) + 1;
      }
    }
    return map;
  }, [allNodes]);

  useEffect(() => {
    const computePaths = () => {
      const container = canvasRef.current;
      const centerEl = centerRef.current;
      if (!container || !centerEl) return;

      const cRect = container.getBoundingClientRect();
      const centerRect = centerEl.getBoundingClientRect();
      const cx = centerRect.left - cRect.left + centerRect.width / 2;
      const cy = centerRect.top - cRect.top + centerRect.height / 2;

      const nextPaths: ConnectorPath[] = [];
      for (const branch of branches) {
        const el = branchRefs.current[branch.id];
        if (!el) continue;
        const bRect = el.getBoundingClientRect();
        const isLeft = bRect.left + bRect.width / 2 < centerRect.left + centerRect.width / 2;

        const startX = isLeft
          ? centerRect.left - cRect.left + 8
          : centerRect.right - cRect.left - 8;
        const startY = cy;
        const endX = isLeft
          ? bRect.right - cRect.left
          : bRect.left - cRect.left;
        const endY = bRect.top - cRect.top + bRect.height / 2;

        const ctrlOffset = Math.abs(endX - startX) * 0.52;
        const c1x = isLeft ? startX - ctrlOffset : startX + ctrlOffset;
        const c2x = isLeft ? endX + ctrlOffset : endX - ctrlOffset;

        nextPaths.push({
          id: branch.id,
          d: `M ${startX} ${startY} C ${c1x} ${startY}, ${c2x} ${endY}, ${endX} ${endY}`,
          color: branch.color || '#D97706',
          active: hoveredId === branch.id,
        });
      }
      setPaths(nextPaths);
    };

    computePaths();
    const timer = window.setTimeout(computePaths, 120);
    const ro = new ResizeObserver(computePaths);
    if (canvasRef.current) ro.observe(canvasRef.current);
    window.addEventListener('resize', computePaths);

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener('resize', computePaths);
    };
  }, [branches, hoveredId]);

  const stageMotion = getMotionConfig(mainAnimation, mainDurationMs);

  const renderBranchCard = (branch: MindMapNode, index: number) => {
    const isHovered = hoveredId === branch.id;
    const isDimmed = hoveredId !== null && !isHovered;
    const childCount = subCountByBranch[branch.id] || 0;

    return (
      <button
        key={branch.id}
        ref={(el) => {
          branchRefs.current[branch.id] = el;
        }}
        type="button"
        onMouseEnter={() => setHoveredId(branch.id)}
        onMouseLeave={() => setHoveredId(null)}
        onFocus={() => setHoveredId(branch.id)}
        onBlur={() => setHoveredId(null)}
        onClick={() => onSelectBranch(branch)}
        style={{
          borderColor: isHovered ? branch.color || '#F59E0B' : 'rgba(253, 230, 138, 0.16)',
          boxShadow: isHovered
            ? `0 0 28px ${branch.color}44, 0 12px 32px rgba(0,0,0,0.45)`
            : '0 8px 24px rgba(0,0,0,0.3)',
        }}
        className={`group relative w-full text-left rounded-2xl bg-[#191412]/90 backdrop-blur-sm border p-4 sm:p-5 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
          isHovered ? 'scale-[1.03] brightness-110 z-20' : 'scale-100'
        } ${isDimmed ? 'opacity-55' : 'opacity-100'}`}
      >
        <div className="flex items-start gap-4">
          <div className="w-20 sm:w-24 shrink-0">
            <SafeImage
              src={branch.imageUrl}
              alt={branch.title}
              aspectClass="aspect-[4/3]"
              hoverZoom={false}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs text-amber-300/90 mb-1">
              <span className="font-mono tabular-nums font-medium">
                Nhánh {String(index + 1).padStart(2, '0')}
              </span>
              {branch.yearBadge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-stone-300">{branch.yearBadge}</span>
                </>
              )}
            </div>
            <h3
              className={`font-display text-base sm:text-lg leading-snug text-[#F7F1E5] transition-all ${
                isHovered ? 'font-bold text-amber-100' : 'font-semibold'
              }`}
            >
              {branch.title}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-stone-300 line-clamp-2 leading-relaxed">
              {branch.content}
            </p>
            <div className="mt-3 flex items-center justify-between text-xs text-amber-300/90">
              <span className="inline-flex items-center gap-1.5 text-stone-400">
                <Layers className="w-3.5 h-3.5 text-amber-400/80" />
                <span className="tabular-nums">{childCount} ý chính</span>
              </span>
              <span className="inline-flex items-center gap-1 font-medium group-hover:translate-x-0.5 transition-transform">
                Khám phá
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </button>
    );
  };

  return (
    <motion.section
      id="mindmap-section"
      initial={stageMotion.initial}
      animate={stageMotion.animate}
      transition={stageMotion.transition}
      className={`relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 ${
        stageMotion.className || ''
      }`}
    >
      {/* Main Header Title */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2.5 text-xs tracking-[0.18em] uppercase text-amber-300/90 mb-3">
          <VietnamFlagIcon className="w-6 h-4" />
          <span>Lịch sử Cách mạng Việt Nam</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-amber-200 drop-shadow-[0_2px_18px_rgba(185,28,28,0.45)] text-balance">
          {settings.siteTitle}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-stone-300 leading-relaxed text-balance">
          {settings.subtitle}
        </p>
      </div>

      {/* Desktop Radial / Horizontal Mind Map */}
      <div ref={canvasRef} className="hidden lg:block relative min-h-[540px]">
        {/* Dynamic Curved Connector SVG */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full z-0"
          aria-hidden="true"
        >
          {paths.map((p) => (
            <g key={p.id}>
              <path
                d={p.d}
                fill="none"
                stroke={p.active ? '#FBBF24' : p.color}
                strokeWidth={p.active ? 3 : 2}
                strokeOpacity={hoveredId && !p.active ? 0.25 : p.active ? 0.95 : 0.6}
                className="transition-all duration-200"
              />
            </g>
          ))}
        </svg>

        <div className="relative z-10 grid grid-cols-12 gap-8 items-center">
          {/* Left Column Branches */}
          <div className="col-span-4 space-y-6">
            {leftBranches.map((branch) => {
              const globalIdx = branches.findIndex((b) => b.id === branch.id);
              return renderBranchCard(branch, globalIdx);
            })}
          </div>

          {/* Center Core Node */}
          <div className="col-span-4 flex justify-center">
            <div
              ref={centerRef}
              onMouseEnter={() => setHoveredId(null)}
              className="relative w-full max-w-[330px] rounded-3xl bg-gradient-to-b from-[#6B1212] via-[#4A0D0D] to-[#290909] border-2 border-amber-400/55 p-7 text-center shadow-[0_0_50px_rgba(185,28,28,0.45)]"
            >
              <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/15 border border-amber-300/45 flex items-center justify-center mb-4">
                <HammerSickleEmblem className="w-7 h-7" color="#FBBF24" />
              </div>
              <p className="text-xs tracking-[0.16em] uppercase text-amber-300/90 mb-2">
                Chủ đề trung tâm
              </p>
              <h2 className="font-display text-xl font-bold text-amber-50 leading-snug text-balance">
                {settings.centerNodeTitle}
              </h2>
              <p className="mt-3 text-xs text-amber-100/80 leading-relaxed">
                {settings.centerNodeSubtitle}
              </p>
              <div className="mt-4 pt-3 border-t border-amber-200/20 flex items-center justify-center gap-2 text-xs text-amber-200/90">
                <Compass className="w-3.5 h-3.5" />
                <span>Chọn một nhánh để xem chi tiết</span>
              </div>
            </div>
          </div>

          {/* Right Column Branches */}
          <div className="col-span-4 space-y-6">
            {rightBranches.map((branch) => {
              const globalIdx = branches.findIndex((b) => b.id === branch.id);
              return renderBranchCard(branch, globalIdx);
            })}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Vertical Mind Map */}
      <div className="lg:hidden relative">
        {/* Center Node on top */}
        <div className="rounded-2xl bg-gradient-to-b from-[#6B1212] to-[#290909] border border-amber-400/50 p-6 text-center shadow-xl">
          <div className="mx-auto w-10 h-10 rounded-full bg-amber-500/15 border border-amber-300/40 flex items-center justify-center mb-3">
            <HammerSickleEmblem className="w-6 h-6" color="#FBBF24" />
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-amber-50 text-balance">
            {settings.centerNodeTitle}
          </h2>
          <p className="mt-2 text-xs text-amber-100/80 leading-relaxed">
            {settings.centerNodeSubtitle}
          </p>
        </div>

        {/* Vertical Spine & Branches */}
        <div className="relative pl-6 mt-6 space-y-4">
          <div
            className="absolute left-2.5 top-0 bottom-4 w-px bg-gradient-to-b from-amber-400/70 via-red-700/60 to-amber-400/20"
            aria-hidden="true"
          />
          {branches.map((branch, idx) => (
            <div key={branch.id} className="relative">
              <div
                className="absolute -left-[19px] top-7 w-3 h-3 rounded-full bg-amber-400 border-2 border-[#110E0D]"
                aria-hidden="true"
              />
              {renderBranchCard(branch, idx)}
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
