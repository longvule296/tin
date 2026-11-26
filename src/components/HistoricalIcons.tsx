import React from 'react';

export function VietnamFlagIcon({ className = 'w-6 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      className={className}
      role="img"
      aria-label="Quốc kỳ nước Cộng hòa Xã hội Chủ nghĩa Việt Nam"
    >
      <rect width="30" height="20" rx="1.5" fill="#DA251D" />
      <polygon
        points="15,3.5 16.55,8.25 21.55,8.25 17.5,11.18 19.05,15.95 15,13 10.95,15.95 12.5,11.18 8.45,8.25 13.45,8.25"
        fill="#FFCD00"
      />
    </svg>
  );
}

export function HammerSickleEmblem({
  className = 'w-6 h-6',
  color = '#F59E0B',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      role="img"
      aria-label="Biểu tượng Búa Liềm"
    >
      {/* Sickle crescent */}
      <path
        d="M44.5 13.5C34.2 6.8 20.4 9.8 13.7 20.1C8.3 28.5 9.6 39.4 16.5 46.2L12.6 50.1C11.4 51.3 11.4 53.2 12.6 54.4C13.8 55.6 15.7 55.6 16.9 54.4L21.1 50.2C27.5 53.7 35.4 53.4 41.6 49.4C49.5 44.3 53.2 34.7 50.8 25.8C49.4 20.7 46.5 16.5 44.5 13.5ZM38.2 43.2C32.4 47.0 24.8 46.5 19.6 42.1C14.1 37.3 13.2 29.0 17.5 23.1C22.4 16.4 31.8 14.8 38.7 19.6C44.5 23.6 46.6 31.3 43.5 37.6C42.2 40.2 40.3 41.8 38.2 43.2Z"
        fill={color}
      />
      {/* Hammer */}
      <path
        d="M21.2 19.4L27.8 12.8L35.2 20.2L31.4 24.0L49.4 42.0C50.7 43.3 50.7 45.4 49.4 46.7C48.1 48.0 46.0 48.0 44.7 46.7L26.7 28.7L23.5 31.9L16.1 24.5L21.2 19.4Z"
        fill={color}
      />
    </svg>
  );
}

export function VietnamSovereigntyMapSvg({ className = 'w-full h-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 440"
      className={className}
      fill="none"
      role="img"
      aria-label="Bản đồ Việt Nam với hai quần đảo Hoàng Sa và Trường Sa"
    >
      <defs>
        <radialGradient id="seaGlow" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="rgba(14, 116, 144, 0.28)" />
          <stop offset="100%" stopColor="rgba(17, 14, 13, 0)" />
        </radialGradient>
        <linearGradient id="landFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B91C1C" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="360" height="440" rx="16" fill="url(#seaGlow)" />

      {/* Subtle maritime grid lines */}
      <g stroke="rgba(251, 191, 36, 0.1)" strokeWidth="0.75" strokeDasharray="3 4">
        <line x1="20" y1="90" x2="340" y2="90" />
        <line x1="20" y1="180" x2="340" y2="180" />
        <line x1="20" y1="270" x2="340" y2="270" />
        <line x1="20" y1="360" x2="340" y2="360" />
        <line x1="120" y1="20" x2="120" y2="420" />
        <line x1="240" y1="20" x2="240" y2="420" />
      </g>

      {/* Stylized mainland S-shape silhouette of Vietnam */}
      <path
        d="M112 36 L142 32 L166 48 L175 68 L162 84 L145 92 L134 112 L138 136 L154 162 L170 184 L184 214 L188 248 L182 282 L164 316 L138 344 L118 372 L106 396 L94 388 L98 362 L114 338 L128 312 L144 286 L148 254 L142 222 L126 192 L110 164 L96 132 L84 102 L72 78 L86 52 Z"
        fill="url(#landFill)"
        stroke="#F59E0B"
        strokeWidth="1.5"
      />

      {/* Hanoi & Ho Chi Minh City markers */}
      <circle cx="132" cy="70" r="3.5" fill="#FBBF24" />
      <text x="140" y="73" fill="#FDE68A" fontSize="10" fontFamily="Be Vietnam Pro, sans-serif">
        Hà Nội
      </text>

      <circle cx="134" cy="326" r="3.5" fill="#FBBF24" />
      <text x="48" y="328" fill="#FDE68A" fontSize="10" fontFamily="Be Vietnam Pro, sans-serif">
        TP. Hồ Chí Minh
      </text>

      {/* Hoang Sa Archipelago */}
      <g>
        <circle cx="248" cy="176" r="18" fill="rgba(217, 119, 6, 0.14)" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="243" cy="172" r="2.2" fill="#FBBF24" />
        <circle cx="252" cy="178" r="2.2" fill="#FBBF24" />
        <circle cx="247" cy="183" r="1.8" fill="#FBBF24" />
        <text x="220" y="207" fill="#FDE68A" fontSize="10.5" fontWeight="600" fontFamily="Be Vietnam Pro, sans-serif">
          QĐ. Hoàng Sa
        </text>
        <text x="228" y="219" fill="#D6D3D1" fontSize="8.5" fontFamily="Be Vietnam Pro, sans-serif">
          (Đà Nẵng - Việt Nam)
        </text>
      </g>

      {/* Truong Sa Archipelago */}
      <g>
        <circle cx="268" cy="316" r="24" fill="rgba(217, 119, 6, 0.14)" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="260" cy="308" r="2.2" fill="#FBBF24" />
        <circle cx="272" cy="312" r="2.2" fill="#FBBF24" />
        <circle cx="264" cy="322" r="2.2" fill="#FBBF24" />
        <circle cx="277" cy="325" r="2.0" fill="#FBBF24" />
        <text x="234" y="354" fill="#FDE68A" fontSize="10.5" fontWeight="600" fontFamily="Be Vietnam Pro, sans-serif">
          QĐ. Trường Sa
        </text>
        <text x="236" y="366" fill="#D6D3D1" fontSize="8.5" fontFamily="Be Vietnam Pro, sans-serif">
          (Khánh Hòa - Việt Nam)
        </text>
      </g>

      {/* East Sea label */}
      <text
        x="212"
        y="258"
        fill="rgba(186, 230, 253, 0.65)"
        fontSize="11"
        fontStyle="italic"
        letterSpacing="2"
        fontFamily="Playfair Display, serif"
      >
        BIỂN ĐÔNG
      </text>
    </svg>
  );
}
