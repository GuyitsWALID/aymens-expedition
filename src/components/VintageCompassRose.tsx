'use client';

interface VintageCompassRoseProps {
  /** Current map bearing in degrees (rotates compass live) */
  bearing: number;
  /** Click to smoothly snap map back to North-up */
  onResetNorth: () => void;
}

/**
 * Hand-crafted 1936 antique brass & sepia-ink 8-point Compass Rose.
 * Rotates live with the WebGL map's compass bearing; click to reset North.
 */
export function VintageCompassRose({ bearing, onResetNorth }: VintageCompassRoseProps) {
  return (
    <button
      type="button"
      onClick={onResetNorth}
      title="Click to reset North & horizon"
      aria-label="Compass rose — click to reset North"
      className="group pointer-events-auto relative flex h-[92px] w-[92px] cursor-pointer items-center justify-center rounded-full transition-transform duration-300 hover:scale-105 focus:outline-none"
    >
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full drop-shadow-[0_3px_8px_rgba(44,24,8,0.22)]"
        style={{
          transform: `rotate(${-bearing}deg)`,
          transition: 'transform 120ms linear',
        }}
      >
        {/* Outer fine graduated rings */}
        <circle
          cx="60"
          cy="60"
          r="38"
          fill="rgba(244, 232, 206, 0.56)"
          stroke="#4E341B"
          strokeWidth="1.2"
        />
        <circle cx="60" cy="60" r="34" fill="none" stroke="#6E4C2A" strokeWidth="0.7" strokeDasharray="2 3" />
        <circle cx="60" cy="60" r="24" fill="none" stroke="#4E341B" strokeWidth="0.6" opacity="0.55" />

        {/* Ordinal diagonal spikes (NE, SE, SW, NW) */}
        {[45, 135, 225, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <polygon points="60,26 65,60 60,60" fill="#B58E58" stroke="#4A3018" strokeWidth="0.6" />
            <polygon points="60,26 55,60 60,60" fill="#EFE0BE" stroke="#4A3018" strokeWidth="0.6" />
          </g>
        ))}

        {/* Cardinal main points (N, E, S, W) — North tinted crimson-ochre */}
        {[
          { deg: 0, dark: '#8F2117', light: '#F2C98A' },
          { deg: 90, dark: '#54381E', light: '#F4E5C4' },
          { deg: 180, dark: '#54381E', light: '#F4E5C4' },
          { deg: 270, dark: '#54381E', light: '#F4E5C4' },
        ].map(({ deg, dark, light }) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <polygon points="60,16 66.5,60 60,60" fill={dark} stroke="#36200E" strokeWidth="0.7" />
            <polygon points="60,16 53.5,60 60,60" fill={light} stroke="#36200E" strokeWidth="0.7" />
          </g>
        ))}

        {/* Center antique brass boss */}
        <circle cx="60" cy="60" r="5.2" fill="#D5A14B" stroke="#36200E" strokeWidth="1" />
        <circle cx="60" cy="60" r="2.1" fill="#36200E" />

        {/* Cardinal letters */}
        <text
          x="60"
          y="11.5"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fontFamily="Georgia, serif"
          fill="#7D1C14"
        >
          N
        </text>
        <text
          x="60"
          y="116"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fontFamily="Georgia, serif"
          fill="#3E2712"
        >
          S
        </text>
        <text
          x="111"
          y="64"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fontFamily="Georgia, serif"
          fill="#3E2712"
        >
          E
        </text>
        <text
          x="9.5"
          y="64"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fontFamily="Georgia, serif"
          fill="#3E2712"
        >
          W
        </text>
      </svg>
    </button>
  );
}
