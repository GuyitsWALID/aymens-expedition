'use client';

interface VintageCompassRoseProps {
  /** Current map bearing in degrees (rotates compass live) */
  bearing: number;
  /** Click to smoothly snap map back to North-up */
  onResetNorth: () => void;
}

/**
 * Modern minimalist north compass button inspired by natural Ethiopian highland tones.
 * Rotates live with the WebGL map's compass bearing; click to reset North.
 */
export function VintageCompassRose({ bearing, onResetNorth }: VintageCompassRoseProps) {
  return (
    <button
      type="button"
      onClick={onResetNorth}
      title="Click to reset North & horizon"
      aria-label="Compass — click to reset North"
      className="group pointer-events-auto relative flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-full border border-[#1B4332]/15 bg-[#FAF9F5]/95 shadow-[0_4px_14px_rgba(16,42,32,0.14),0_1px_3px_rgba(16,42,32,0.08)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[#FDFCF9] hover:shadow-[0_6px_18px_rgba(16,42,32,0.18),0_2px_4px_rgba(16,42,32,0.1)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/50 focus-visible:ring-offset-2"
    >
      <svg
        viewBox="0 0 52 52"
        className="h-full w-full"
        style={{
          transform: `rotate(${-bearing}deg)`,
          transition: 'transform 120ms linear',
        }}
      >
        {/* Subtle compass dial ring with clean top break for N */}
        <path
          d="M 33.3 7.92 A 19.5 19.5 0 1 1 18.7 7.92"
          fill="none"
          stroke="#1B4332"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Minimal cardinal ticks (E, S, W) */}
        <line x1="43.8" y1="26" x2="46.2" y2="26" stroke="#1B4332" strokeOpacity="0.35" strokeWidth="1.15" strokeLinecap="round" />
        <line x1="26" y1="43.8" x2="26" y2="46.2" stroke="#1B4332" strokeOpacity="0.35" strokeWidth="1.15" strokeLinecap="round" />
        <line x1="5.8" y1="26" x2="8.2" y2="26" stroke="#1B4332" strokeOpacity="0.35" strokeWidth="1.15" strokeLinecap="round" />

        {/* Subtle ordinal reference dots */}
        <circle cx="39.8" cy="12.2" r="0.75" fill="#1B4332" fillOpacity="0.24" />
        <circle cx="39.8" cy="39.8" r="0.75" fill="#1B4332" fillOpacity="0.24" />
        <circle cx="12.2" cy="39.8" r="0.75" fill="#1B4332" fillOpacity="0.24" />
        <circle cx="12.2" cy="12.2" r="0.75" fill="#1B4332" fillOpacity="0.24" />

        {/* Sharp, clear North label */}
        <text
          x="26"
          y="10.4"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="var(--font-sans), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
          fill="#153829"
        >
          N
        </text>

        {/* North needle — coral red with subtle two-tone facet */}
        <polygon points="26,13.5 22.4,26 26,26" fill="#EA5A47" />
        <polygon points="26,13.5 29.6,26 26,26" fill="#CE4232" />

        {/* South needle — dark forest green with subtle two-tone facet */}
        <polygon points="26,38.5 22.4,26 26,26" fill="#255943" />
        <polygon points="26,38.5 29.6,26 26,26" fill="#153829" />

        {/* Clean center pivot */}
        <circle cx="26" cy="26" r="2.2" fill="#FAF9F5" />
        <circle cx="26" cy="26" r="1.1" fill="#153829" />
      </svg>
    </button>
  );
}
