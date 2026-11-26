import React from 'react';
import { Anchor, ShieldCheck } from 'lucide-react';
import type { SiteSettings } from '../types/mindmap';
import { SafeImage } from './SafeImage';
import { VietnamFlagIcon, VietnamSovereigntyMapSvg } from './HistoricalIcons';

export function SovereigntySection({ settings }: { settings: SiteSettings }) {
  return (
    <section
      id="sovereignty-section"
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-4"
    >
      <div className="rounded-2xl bg-[#191412]/90 border border-amber-200/20 p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Narrative + Photo */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3 text-xs tracking-[0.16em] uppercase text-amber-300/90">
              <VietnamFlagIcon className="w-6 h-4 shrink-0" />
              <span>Chủ quyền Quốc gia · Biển đảo Việt Nam</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F1E5] leading-tight text-balance">
              {settings.sovereigntyTitle}
            </h2>

            <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-prose">
              {settings.sovereigntyText}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl bg-[#120F0E] border border-amber-200/15 p-4">
                <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold mb-1">
                  <Anchor className="w-4 h-4" />
                  <span>Quần đảo Hoàng Sa</span>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Thuộc thành phố Đà Nẵng — bộ phận lãnh thổ thiêng liêng không thể tách rời của Việt Nam.
                </p>
              </div>
              <div className="rounded-xl bg-[#120F0E] border border-amber-200/15 p-4">
                <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold mb-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Quần đảo Trường Sa</span>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Thuộc tỉnh Khánh Hòa — tiền đồn vững chắc bảo vệ chủ quyền biển, đảo Tổ quốc trên Biển Đông.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <SafeImage
                src={settings.sovereigntyImage}
                alt="Cờ đỏ sao vàng tung bay trên vùng biển đảo thiêng liêng của Việt Nam"
                aspectClass="aspect-[16/9]"
              />
            </div>
          </div>

          {/* Right Map Illustration */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-sm rounded-2xl bg-[#120F0E] border border-amber-200/15 p-4">
              <VietnamSovereigntyMapSvg className="w-full h-auto" />
              <p className="mt-2 text-center text-xs text-stone-400">
                Bản đồ minh họa lãnh thổ Việt Nam cùng hai quần đảo Hoàng Sa và Trường Sa
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
