'use client';

import { useId } from 'react';
import { motion } from 'framer-motion';

export type PushpinTone = 'crimson' | 'brass' | 'forest';

interface Pushpin3DProps {
  /** Visual lacquer/metal finish of the 3D pushpin head */
  tone?: PushpinTone;
  /** Pin is hovered, active in auto-tour, or selected on mobile */
  isElevated?: boolean;
  /** Show subtle antique-gold cartographer's ring around the pinhole (e.g. Next Trips mode) */
  showTourHalo?: boolean;
  /** Scale multiplier (1 for main full-size atlas, 0.78 for Studio mini-map) */
  scale?: number;
  /** Optional accessible label */
  ariaLabel?: string;
}

const PALETTES: Record<
  PushpinTone,
  {
    rimDark: string;
    bodyDeep: string;
    bodyMid: string;
    bodyBright: string;
    capGlow: string;
    capHighlight: string;
    rimBounce: string;
  }
> = {
  // Classic 1930s Indiana Jones vintage oxblood-crimson enamel pushpin
  crimson: {
    rimDark: '#470907',
    bodyDeep: '#7C1310',
    bodyMid: '#B92119',
    bodyBright: '#DF3C2F',
    capGlow: '#FF9D8E',
    capHighlight: '#FFF5F2',
    rimBounce: '#E58A6E',
  },
  // Burnished antique brass/gold pushpin for highlighted Next Trips
  brass: {
    rimDark: '#4A2B04',
    bodyDeep: '#84540F',
    bodyMid: '#C68A25',
    bodyBright: '#E5B44C',
    capGlow: '#FFE69C',
    capHighlight: '#FFFCEE',
    rimBounce: '#F2D082',
  },
  // Deep expedition pine lacquer (secondary option)
  forest: {
    rimDark: '#0D2618',
    bodyDeep: '#1B4930',
    bodyMid: '#2D724B',
    bodyBright: '#479667',
    capGlow: '#9CE0B6',
    capHighlight: '#F2FFF6',
    rimBounce: '#85C49E',
  },
};

/**
 * Physically-lit 3D Old-School Map Pushpin (thumbtack / cartographer's pin).
 *
 * Geometry calibration:
 * - SVG viewBox is 68 x 78.
 * - The exact steel needle tip pierces the parchment at (19, 67).
 * - Wrapper anchors CSS (0, 0) directly to the puncture coordinate (19, 67),
 *   so placing this component at `left: mapX%; top: mapY%` pins the metal tip
 *   with sub-pixel accuracy into the exact landmark dot on the map.
 * - On hover (`isElevated`), the 3D pushpin lifts out along its angled axis
 *   while its directional cast shadow detaches across the parchment below.
 */
export function Pushpin3D({
  tone = 'crimson',
  isElevated = false,
  showTourHalo = false,
  scale = 1,
  ariaLabel,
}: Pushpin3DProps) {
  const uid = useId().replace(/:/g, '');
  const p = PALETTES[tone];

  const width = Math.round(76 * scale);
  const height = Math.round(84 * scale);
  // Offset so viewBox (19, 67) lands precisely on (0, 0) of the anchor container
  const anchorOffsetX = -Math.round(19 * scale);
  const anchorOffsetY = -Math.round(67 * scale);

  return (
    <div
      aria-label={ariaLabel}
      className="pointer-events-none relative select-none"
      style={{
        width: 0,
        height: 0,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 76 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: 'absolute',
          left: anchorOffsetX,
          top: anchorOffsetY,
          overflow: 'visible',
        }}
      >
        <defs>
          {/* Soft pinhole indentation shadow on parchment */}
          <radialGradient id={`dimple-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1D0E05" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#3B210E" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#3B210E" stopOpacity="0" />
          </radialGradient>

          {/* Soft directional cast shadow blur */}
          <filter id={`shadow-blur-${uid}`} x="-40%" y="-40%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.1" />
          </filter>

          {/* Brushed steel needle cylindrical reflection */}
          <linearGradient id={`needle-${uid}`} x1="0%" y1="0%" x2="100%" y2="25%">
            <stop offset="0%" stopColor="#2F2924" />
            <stop offset="32%" stopColor="#BDB6AC" />
            <stop offset="52%" stopColor="#FFFFFF" />
            <stop offset="76%" stopColor="#7C7369" />
            <stop offset="100%" stopColor="#3B332B" />
          </linearGradient>

          {/* Antique brass ferrule ring at base of pin body */}
          <linearGradient id={`ferrule-${uid}`} x1="0%" y1="0%" x2="100%" y2="40%">
            <stop offset="0%" stopColor="#5C3B0C" />
            <stop offset="38%" stopColor="#E4B963" />
            <stop offset="58%" stopColor="#FFF0B8" />
            <stop offset="85%" stopColor="#9A681C" />
            <stop offset="100%" stopColor="#4A2D07" />
          </linearGradient>

          {/* Lower flared base collar 3D shading */}
          <linearGradient id={`base-${uid}`} x1="12%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor={p.bodyBright} />
            <stop offset="34%" stopColor={p.bodyMid} />
            <stop offset="74%" stopColor={p.bodyDeep} />
            <stop offset="100%" stopColor={p.rimDark} />
          </linearGradient>

          {/* Tapered waist / barrel cylindrical 3D gradient */}
          <linearGradient id={`barrel-${uid}`} x1="5%" y1="15%" x2="95%" y2="85%">
            <stop offset="0%" stopColor={p.bodyBright} />
            <stop offset="22%" stopColor={p.capGlow} />
            <stop offset="48%" stopColor={p.bodyMid} />
            <stop offset="80%" stopColor={p.bodyDeep} />
            <stop offset="100%" stopColor={p.rimDark} />
          </linearGradient>

          {/* Side thickness wall of upper rounded cap */}
          <linearGradient id={`cap-wall-${uid}`} x1="6%" y1="10%" x2="92%" y2="90%">
            <stop offset="0%" stopColor={p.bodyBright} />
            <stop offset="42%" stopColor={p.bodyMid} />
            <stop offset="78%" stopColor={p.bodyDeep} />
            <stop offset="100%" stopColor={p.rimDark} />
          </linearGradient>

          {/* Glossy convex top dome radial lighting (top-left warm sunlit specular) */}
          <radialGradient id={`cap-top-${uid}`} cx="34%" cy="30%" r="68%" fx="28%" fy="24%">
            <stop offset="0%" stopColor={p.capHighlight} stopOpacity="0.96" />
            <stop offset="16%" stopColor={p.capGlow} />
            <stop offset="46%" stopColor={p.bodyBright} />
            <stop offset="78%" stopColor={p.bodyMid} />
            <stop offset="100%" stopColor={p.bodyDeep} />
          </radialGradient>

          {/* Crisp curved glass/lacquer specular crescent */}
          <linearGradient id={`gloss-${uid}`} x1="0%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* OPTIONAL ANTIQUE BRASS EXPEDITION RING (NEXT TRIPS HIGHLIGHT) */}
        {showTourHalo && (
          <g transform="translate(19, 67)">
            <circle
              r="14"
              fill="none"
              stroke="#B87A18"
              strokeWidth="1.2"
              strokeDasharray="3 2.5"
              opacity="0.72"
              className="brass-beacon-ring"
            />
            <circle
              r="10.5"
              fill="rgba(218, 165, 58, 0.14)"
              stroke="#8F5B0C"
              strokeWidth="1"
              opacity="0.8"
            />
          </g>
        )}

        {/* LAYER 1: PAPER PUNCTURE DIMPLE & NEEDLE HOLE (STAYS ANCHORED AT 19, 67) */}
        <ellipse cx="19" cy="67" rx="7.2" ry="3.4" fill={`url(#dimple-${uid})`} />
        <ellipse cx="19" cy="67" rx="2.1" ry="1.25" fill="#180B04" opacity="0.92" />

        {/* LAYER 2: REALISTIC DIRECTIONAL CAST SHADOW ON THE PARCHMENT (UPPER-LEFT STUDIO LIGHT) */}
        <motion.g
          initial={false}
          animate={
            isElevated
              ? { x: 7, y: 5.5, opacity: 0.28, scale: 1.07 }
              : { x: 0, y: 0, opacity: 0.48, scale: 1 }
          }
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          style={{
            transformOrigin: '19px 67px',
            mixBlendMode: 'multiply',
          }}
          filter={`url(#shadow-blur-${uid})`}
        >
          {/* Tapered shadow of steel shaft stretching down-right across parchment from puncture hole */}
          <path d="M 19 67 L 38 66.5 L 38.5 69.2 L 19.8 68.5 Z" fill="#2A1606" />
          {/* Flared base collar & hourglass waist shadow */}
          <ellipse
            cx="42.5"
            cy="68.8"
            rx="8.8"
            ry="4.3"
            transform="rotate(8 42.5 68.8)"
            fill="#2B1707"
          />
          {/* Sculpted round top-cap shadow resting further down-right on the map */}
          <ellipse
            cx="54"
            cy="70.8"
            rx="12.2"
            ry="6.1"
            transform="rotate(10 54 70.8)"
            fill="#241205"
          />
        </motion.g>

        {/* LAYER 3: PHYSICAL 3D PUSHPIN (LIFTS OUT ALONG ITS ANGLED AXIS ON HOVER) */}
        <motion.g
          animate={
            isElevated
              ? { x: 3.2, y: -8.5, scale: 1.13 }
              : { x: 0, y: 0, scale: 1 }
          }
          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
          style={{ transformOrigin: '19px 67px' }}
        >
          {/* Rotate the sculpted vertical pin ~24deg clockwise around its piercing point (19, 67) */}
          <g transform="translate(19, 67) rotate(24)">
            {/* 3A. SHARP TAPERED BRUSHED-STEEL NEEDLE SHAFT (tip at 0,0 -> base at 0,-21) */}
            <path
              d="M 0 0 L -1.85 -20.5 L 1.85 -20.5 Z"
              fill={`url(#needle-${uid})`}
            />
            {/* Crisp sunlit metallic edge streak along left side of needle */}
            <line
              x1="-0.3"
              y1="-2"
              x2="-0.85"
              y2="-19.5"
              stroke="#FFFFFF"
              strokeWidth="0.65"
              strokeOpacity="0.85"
              strokeLinecap="round"
            />
            {/* Tiny dark shadow right under collar on the shaft */}
            <rect x="-1.9" y="-21.2" width="3.8" height="2.4" fill="#231208" opacity="0.55" />

            {/* 3B. ANTIQUE BRASS FERRULE COLLAR */}
            <ellipse cx="0" cy="-20.6" rx="3.4" ry="1.45" fill={`url(#ferrule-${uid})`} />

            {/* 3C. LOWER FLARED BASE DISK OF THE CLASSIC MAP PUSHPIN */}
            {/* Underside depth lip */}
            <ellipse cx="0" cy="-21.8" rx="9.4" ry="3.7" fill={p.rimDark} />
            {/* Main lower collar bevel */}
            <path
              d="M -9.4 -22.2 C -9.4 -25.4, 9.4 -25.4, 9.4 -22.2 C 9.4 -19.6, -9.4 -19.6, -9.4 -22.2 Z"
              fill={`url(#base-${uid})`}
            />
            {/* Subtle warm parchment reflection along lower outer lip */}
            <path
              d="M -7.6 -21.2 Q 0 -19.4 7.6 -21.2"
              stroke={p.rimBounce}
              strokeWidth="0.7"
              strokeOpacity="0.5"
              fill="none"
            />
            {/* Upper face of lower collar catching soft light */}
            <ellipse cx="0" cy="-23.8" rx="8.8" ry="3.1" fill={`url(#base-${uid})`} />

            {/* 3D. CONCAVE HOURGLASS GRIP WAIST / BARREL */}
            <path
              d="M -6.8 -24.2 C -5.4 -29.5, -5.1 -35.8, -6.5 -41.5 L 6.5 -41.5 C 5.1 -35.8, 5.4 -29.5, 6.8 -24.2 C 4.2 -22.3, -4.2 -22.3, -6.8 -24.2 Z"
              fill={`url(#barrel-${uid})`}
            />
            {/* Vertical lacquer highlight ribbon along left side of barrel */}
            <path
              d="M -4.2 -24.6 C -3.2 -29.8, -3.1 -35.6, -4.0 -40.8"
              stroke="#FFFFFF"
              strokeWidth="1.35"
              strokeOpacity="0.46"
              strokeLinecap="round"
              fill="none"
            />
            {/* Deep shadow crease right underneath top cap overhang */}
            <ellipse cx="0" cy="-41.2" rx="7.2" ry="2.4" fill={p.rimDark} opacity="0.72" />

            {/* 3E. SCULPTED 3D ROUND CAP / ENAMEL HEAD */}
            {/* Thick rounded underside wall of cap */}
            <path
              d="M -13.2 -46.8 L -13.2 -43.2 C -13.2 -39.1, 13.2 -39.1, 13.2 -43.2 L 13.2 -46.8 Z"
              fill={`url(#cap-wall-${uid})`}
            />
            {/* Soft bounced rim highlight at bottom edge of cap wall */}
            <path
              d="M -11.4 -42.4 Q 0 -39.4 11.4 -42.4"
              stroke={p.rimBounce}
              strokeWidth="0.75"
              strokeOpacity="0.42"
              fill="none"
            />

            {/* Main glossy convex top face of the pushpin head */}
            <ellipse
              cx="0"
              cy="-47.2"
              rx="13.2"
              ry="7.4"
              fill={`url(#cap-top-${uid})`}
              stroke={p.rimDark}
              strokeOpacity="0.35"
              strokeWidth="0.6"
            />

            {/* Subtle machined recessed bevel ring inside the cap top */}
            <ellipse
              cx="0"
              cy="-47.3"
              rx="10.4"
              ry="5.5"
              fill="none"
              stroke={p.rimDark}
              strokeOpacity="0.22"
              strokeWidth="0.75"
            />

            {/* Crisp glossy crescent specular catchlight (top-left) */}
            <path
              d="M -9.8 -48.6 C -8.6 -52.4, -2.5 -53.9, 3.6 -52.5 C -1.8 -51.7, -6.4 -50.2, -8.3 -47.4 Z"
              fill={`url(#gloss-${uid})`}
            />

            {/* Pinpoint specular dot for authentic glazed enamel realism */}
            <ellipse
              cx="-4.6"
              cy="-50.3"
              rx="2.3"
              ry="1.05"
              transform="rotate(-14 -4.6 -50.3)"
              fill="#FFFFFF"
              opacity="0.78"
            />
          </g>
        </motion.g>
      </svg>
    </div>
  );
}
