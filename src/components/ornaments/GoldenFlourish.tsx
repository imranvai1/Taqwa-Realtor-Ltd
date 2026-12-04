import { useId, type CSSProperties } from 'react';
import {
  getOrnamentPalette,
  ORNAMENT_PATTERNS,
  type OrnamentPatternId,
  type OrnamentTone,
} from './ornamentPaths';

interface GoldenFlourishProps {
  pattern?: OrnamentPatternId;
  active?: boolean;
  tone?: OrnamentTone;
  className?: string;
  width?: number | string;
  height?: number | string;
}

export function GoldenFlourish({
  pattern = 'classical-arch-crown',
  active = true,
  tone = 'black',
  className = '',
  width,
  height,
}: GoldenFlourishProps) {
  const def = ORNAMENT_PATTERNS[pattern];
  const palette = getOrnamentPalette(tone);
  const gradId = useId();
  const useGoldFoil = tone === 'gold';

  return (
    <svg
      viewBox={def.viewBox}
      width={width}
      height={height}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none ${active ? 'ornament-active' : ''} ${className}`}
    >
      {useGoldFoil && (
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F4E2B0" />
            <stop offset="45%" stopColor="#D6B56D" />
            <stop offset="100%" stopColor="#B89552" />
          </linearGradient>
        </defs>
      )}
      {def.strokes.map((stroke, idx) => (
        <path
          key={idx}
          d={stroke.d}
          stroke={useGoldFoil ? `url(#${gradId})` : palette[stroke.color || 'champagne']}
          strokeWidth={stroke.width ?? 1.35}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ornament-stroke"
          style={
            {
              '--dash-len': stroke.dashLen,
              '--stroke-delay': `${stroke.delayMs ?? 0}ms`,
            } as CSSProperties
          }
        />
      ))}
      {def.fills?.map((fill, idx) => (
        <path
          key={`f-${idx}`}
          d={fill.d}
          fill={useGoldFoil ? `url(#${gradId})` : palette[fill.color || 'champagne']}
          fillOpacity={fill.opacity ?? 0.9}
          className="ornament-fill"
          style={
            {
              '--fill-delay': `${fill.delayMs ?? 110}ms`,
            } as CSSProperties
          }
        />
      ))}
    </svg>
  );
}
