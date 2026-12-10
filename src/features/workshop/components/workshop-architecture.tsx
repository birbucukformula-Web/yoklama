"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import { cn } from "cn";

interface WorkshopSoftShellLayerProps {
  width: number;
  height: number;
}

/**
 * Expandable soft-art architectural shell:
 * - Whisper-soft low-contrast ivory/beige ceramic tiles (zero noisy checkerboard)
 * - Warm diagonal natural daylight beams & soft ambient wall shadows
 * - Cream interior plaster walls, columns & thin warm color-matched outlines
 * - BANDO translucent slate-glass partition
 * - Unobstructed Mekanik balcony door threshold (no exterior balcony)
 * - Grounded interior floor area in front of the bottom panoramic windows
 */
export function WorkshopSoftShellLayer({
  width,
  height,
}: WorkshopSoftShellLayerProps) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="FST Atölye modüler piksel-art ortamı"
      className="pointer-events-none block size-full select-none"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern
          id="fst-soft-ceramic-tiles"
          width="80"
          height="80"
          patternUnits="userSpaceOnUse"
        >
          <rect width="80" height="80" fill="#F6E3CF" />
          <rect x="0" y="0" width="40" height="40" fill="#F7E5D3" />
          <rect x="40" y="40" width="40" height="40" fill="#F5E1CC" />
          <rect x="40" y="0" width="40" height="40" fill="#F6E3CE" />
          <rect x="0" y="40" width="40" height="40" fill="#F6E2CE" />
          {/* Low-contrast hairline ceramic grout */}
          <line x1="0" y1="0.5" x2="80" y2="0.5" stroke="#E9D1BC" strokeWidth="1" />
          <line x1="0" y1="40.5" x2="80" y2="40.5" stroke="#E9D1BC" strokeWidth="1" />
          <line x1="0.5" y1="0" x2="0.5" y2="80" stroke="#E9D1BC" strokeWidth="1" />
          <line x1="40.5" y1="0" x2="40.5" y2="80" stroke="#E9D1BC" strokeWidth="1" />
          {/* Subtle tile material shimmer */}
          <rect x="10" y="10" width="5" height="2" fill="#FBF1E6" fillOpacity="0.65" />
          <rect x="52" y="52" width="5" height="2" fill="#FBF1E6" fillOpacity="0.55" />
        </pattern>

        <linearGradient id="fst-wall-ao-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8A614A" stopOpacity="0.13" />
          <stop offset="100%" stopColor="#8A614A" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="fst-sunbeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF7" stopOpacity="0.33" />
          <stop offset="72%" stopColor="#FFF9EE" stopOpacity="0.13" />
          <stop offset="100%" stopColor="#FFF9EE" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Layer 1: Seamless warm ceramic floor */}
      <rect
        x="0"
        y="136"
        width={width}
        height={height - 236}
        fill="url(#fst-soft-ceramic-tiles)"
      />

      {/* Soft diagonal daylight streams from top panoramic windows */}
      <polygon points="88,144 188,144 58,832 0,832" fill="url(#fst-sunbeam)" />
      <polygon points="212,144 410,144 218,832 66,832" fill="url(#fst-sunbeam)" />
      <polygon points="444,144 714,144 510,832 296,832" fill="url(#fst-sunbeam)" />
      <polygon points="880,250 1120,250 886,832 690,832" fill="url(#fst-sunbeam)" />
      <polygon points="1160,250 1370,250 1146,832 960,832" fill="url(#fst-sunbeam)" />
      <polygon points="1386,248 1528,248 1344,832 1210,832" fill="url(#fst-sunbeam)" />

      {/* Soft perimeter wall-to-floor ambient occlusion */}
      <rect x="64" y="140" width="668" height="22" fill="url(#fst-wall-ao-top)" />
      <rect x="818" y="250" width="718" height="24" fill="url(#fst-wall-ao-top)" />

      {/* Mekanik top-left balcony door threshold strip (clear interior access) */}
      <rect x="78" y="142" width="96" height="8" rx="1" fill="#DEC1AC" />
      <rect x="80" y="144" width="92" height="3" fill="#EFE0D3" />

      {/* Layer 2: Soft plaster perimeter walls & structural columns */}
      <rect x="0" y="0" width={width} height="142" fill="#F6E2D0" />
      <rect x="0" y="0" width={width} height="14" fill="#FCF3EA" />
      <line x1="0" y1="14.5" x2={width} y2="14.5" stroke="#C4A48E" strokeWidth="1.5" />
      <rect x="0" y="132" width="732" height="10" fill="#E6C9B4" />
      <line x1="0" y1="142" x2="732" y2="142" stroke="#B6937D" strokeWidth="1.5" />

      {/* Back-right wall behind Yazılım */}
      <rect x="818" y="14" width={width - 818} height="238" fill="#F5DFCC" />
      <rect x="818" y="240" width={width - 818} height="12" fill="#E6C9B4" />
      <line x1="818" y1="252" x2={width - 60} y2="252" stroke="#B6937D" strokeWidth="1.5" />

      {/* Left & right structural walls */}
      <rect x="0" y="14" width="62" height={height - 122} fill="#F6E2D0" />
      <rect x="0" y="14" width="12" height={height - 122} fill="#FCF3EA" />
      <line x1="62" y1="14" x2="62" y2={height - 108} stroke="#C09F89" strokeWidth="1.5" />

      <rect x={width - 62} y="14" width="62" height={height - 122} fill="#F6E2D0" />
      <rect x={width - 12} y="14" width="12" height={height - 122} fill="#FCF3EA" />
      <line
        x1={width - 62}
        y1="14"
        x2={width - 62}
        y2={height - 108}
        stroke="#C09F89"
        strokeWidth="1.5"
      />

      {/* Central structural column (holds FST banner) */}
      <rect
        x="728"
        y="12"
        width="90"
        height="316"
        fill="#F8E7D7"
        stroke="#B6937D"
        strokeWidth="1.5"
      />
      <rect x="808" y="13" width="9" height="314" fill="#E8CCB7" />
      <rect
        x="726"
        y="320"
        width="94"
        height="9"
        rx="1"
        fill="#E2C3AC"
        stroke="#B6937D"
        strokeWidth="1.2"
      />

      {/* Right structural column (between staircase & entrance door) */}
      <rect
        x="1326"
        y="12"
        width="46"
        height="248"
        fill="#F8E7D7"
        stroke="#B6937D"
        strokeWidth="1.5"
      />
      <rect x="1364" y="13" width="7" height="246" fill="#E8CCB7" />
      <rect
        x="1324"
        y="252"
        width="50"
        height="8"
        rx="1"
        fill="#E2C3AC"
        stroke="#B6937D"
        strokeWidth="1.2"
      />

      {/* BANDO translucent slate-glass partition */}
      <g id="bando-glass-partition">
        <rect x="434" y="142" width="4" height="110" fill="#8C9DAE" />
        <rect x="436" y="142" width="2" height="110" fill="#D5ECFA" fillOpacity="0.7" />
        <rect
          x="434"
          y="246"
          width="84"
          height="8"
          fill="#D7ECFA"
          fillOpacity="0.45"
          stroke="#8C9DAE"
          strokeWidth="1.2"
        />
        <rect
          x="634"
          y="246"
          width="92"
          height="8"
          fill="#D7ECFA"
          fillOpacity="0.45"
          stroke="#8C9DAE"
          strokeWidth="1.2"
        />
        <rect x="723" y="142" width="4" height="110" fill="#8C9DAE" />
      </g>

      {/* Bottom panoramic window parapet wall (placed cleanly behind interior floor sofas) */}
      <rect x="0" y="844" width={width} height="116" fill="#F4DFCC" />
      <rect
        x="0"
        y="838"
        width={width}
        height="12"
        fill="#FCF3EA"
        stroke="#B89680"
        strokeWidth="1.3"
      />
    </svg>
  );
}

/**
 * Foreground structural pillars along the bottom panoramic window wall.
 */
export function WorkshopBottomPillarsOverlay({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[7] block size-full select-none"
      preserveAspectRatio="xMidYMid meet"
    >
      <rect
        x="526"
        y="824"
        width="36"
        height="136"
        fill="#F8E7D7"
        stroke="#B6937D"
        strokeWidth="1.4"
      />
      <rect x="554" y="825" width="7" height="134" fill="#E8CCB7" />
      <rect
        x="1154"
        y="824"
        width="36"
        height="136"
        fill="#F8E7D7"
        stroke="#B6937D"
        strokeWidth="1.4"
      />
      <rect x="1182" y="825" width="7" height="134" fill="#E8CCB7" />
      <rect x="0" y="948" width={width} height="12" fill="#728090" />
    </svg>
  );
}

/**
 * Thin, subtle red elliptical ground ring beneath the current user's workstation.
 * Refined in Stage A.2 to be thinner and less visually dominant at rest, while
 * softly pulsing during Find Self.
 */
export function CurrentUserGroundRing({
  x,
  y,
  worldWidth,
  worldHeight,
  isHighlighted = false,
}: {
  x: number;
  y: number;
  worldWidth: number;
  worldHeight: number;
  isHighlighted?: boolean;
}) {
  return (
    <svg
      viewBox={`0 0 ${worldWidth} ${worldHeight}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[13] block size-full select-none"
      preserveAspectRatio="xMidYMid meet"
    >
      <g
        data-current-user-ground-ring="true"
        transform={`translate(${x}, ${y})`}
      >
        {isHighlighted && (
          <ellipse
            cx={0}
            cy={0}
            rx={34}
            ry={15}
            fill="rgba(220, 38, 38, 0.08)"
            stroke="#DC2626"
            strokeOpacity={0.55}
            strokeWidth={1.6}
            className="animate-pulse"
          />
        )}
        <ellipse
          cx={0}
          cy={0}
          rx={26}
          ry={11}
          fill="rgba(220, 38, 38, 0.045)"
          stroke="#DC2626"
          strokeOpacity={isHighlighted ? 0.85 : 0.52}
          strokeWidth={isHighlighted ? 1.8 : 1.25}
        />
      </g>
    </svg>
  );
}

interface WorkshopSpriteProps {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  worldW: number;
  worldH: number;
  zClassName?: string;
  flipX?: boolean;
  clipPath?: string;
  stretch?: boolean;
}

/**
 * Modular transparent pixel-art PNG sprite placed in exact world-pixel
 * coordinates converted cleanly to responsive stage percentages.
 * Never distorts furniture (uses object-contain unless explicit architectural fill).
 */
export function WorkshopSprite({
  src,
  x,
  y,
  w,
  h,
  worldW,
  worldH,
  zClassName,
  flipX = false,
  clipPath,
  stretch = false,
}: WorkshopSpriteProps) {
  const style: CSSProperties = {
    left: `${((x / worldW) * 100).toFixed(3)}%`,
    top: `${((y / worldH) * 100).toFixed(3)}%`,
    width: `${((w / worldW) * 100).toFixed(3)}%`,
    height: `${((h / worldH) * 100).toFixed(3)}%`,
    clipPath,
  };

  return (
    <div
      aria-hidden="true"
      style={style}
      className={cn(
        "pointer-events-none absolute select-none",
        flipX && "-scale-x-100",
        zClassName
      )}
    >
      <Image
        src={src}
        alt=""
        fill
        unoptimized
        draggable={false}
        className={cn(
          "[image-rendering:pixelated]",
          stretch ? "object-fill" : "object-contain"
        )}
      />
    </div>
  );
}

/**
 * Soft radial contact shadow grounding modular furniture & plants on the
 * warm ceramic workshop floor.
 */
export function WorkshopContactShadow({
  x,
  y,
  w,
  h,
  worldW,
  worldH,
  zClassName = "z-[8]",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  worldW: number;
  worldH: number;
  zClassName?: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        left: `${((x / worldW) * 100).toFixed(3)}%`,
        top: `${((y / worldH) * 100).toFixed(3)}%`,
        width: `${((w / worldW) * 100).toFixed(3)}%`,
        height: `${((h / worldH) * 100).toFixed(3)}%`,
        background:
          "radial-gradient(ellipse at center, rgba(96, 66, 48, 0.19) 0%, rgba(96, 66, 48, 0.06) 62%, transparent 100%)",
      }}
      className={cn("pointer-events-none absolute rounded-full", zClassName)}
    />
  );
}
