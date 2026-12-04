import { useId, useMemo } from 'react';
import type { OrnamentTone } from './ornamentPaths';

interface AnimatedArtworkBackdropProps {
  tone?: OrnamentTone;
  density?: 'hero' | 'editorial' | 'subtle';
  className?: string;
}

interface RibbonStrand {
  key: number;
  d: string;
  strokeWidth: number;
  opacity: number;
  useSecondary: boolean;
}

export function buildParametricRibbonStrands(
  count: number,
  variant: 'primary' | 'secondary'
): RibbonStrand[] {
  const strands: RibbonStrand[] = [];

  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const centered = t - 0.5; // -0.5 .. +0.5

    if (variant === 'primary') {
      // Sweeping S-twist ribbon inspired by multi-strand metallic spline calligraphy
      const x0 = 110 + t * 260;
      const y0 = 760;

      const cx1 = -40 + t * 54;
      const cy1 = 560 - centered * 48;

      const waistX = 290 - centered * 18;
      const waistY = 345 + centered * 44;

      const cx1b = 140 + t * 34;
      const cy1b = 455 - centered * 12;

      const cx2a = 450 + centered * 95;
      const cy2a = 215 + centered * 75;

      const cx2b = 980 + t * 140;
      const cy2b = 155 - centered * 88;

      const x1 = 1390 - t * 92;
      const y1 = -40;

      const d = `M ${x0.toFixed(1)} ${y0} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx1b.toFixed(1)} ${cy1b.toFixed(1)}, ${waistX.toFixed(1)} ${waistY.toFixed(1)} C ${cx2a.toFixed(1)} ${cy2a.toFixed(1)}, ${cx2b.toFixed(1)} ${cy2b.toFixed(1)}, ${x1.toFixed(1)} ${y1}`;

      const edgeFalloff = 1 - Math.abs(centered) * 0.45;
      strands.push({
        key: i,
        d,
        strokeWidth: Number((0.95 + edgeFalloff * 0.55).toFixed(2)),
        opacity: Number((0.52 + edgeFalloff * 0.44).toFixed(2)),
        useSecondary: i % 3 === 1,
      });
    } else {
      // Counter-draped right-flank metallic wave adding architectural balance on widescreen viewports
      const x0 = 920 + t * 230;
      const y0 = 760;

      const cx1 = 1090 - centered * 140;
      const cy1 = 540 + centered * 70;

      const midX = 1230 + centered * 24;
      const midY = 355 - centered * 38;

      const cx2 = 1350 - centered * 55;
      const cy2 = 175 + centered * 52;

      const x1 = 1520;
      const y1 = 40 + t * 170;

      const d = `M ${x0.toFixed(1)} ${y0} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${(midX - 55).toFixed(1)} ${(midY + 65).toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)} S ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${x1} ${y1.toFixed(1)}`;

      const edgeFalloff = 1 - Math.abs(centered) * 0.4;
      strands.push({
        key: i,
        d,
        strokeWidth: Number((0.8 + edgeFalloff * 0.45).toFixed(2)),
        opacity: Number((0.42 + edgeFalloff * 0.4).toFixed(2)),
        useSecondary: i % 2 === 0,
      });
    }
  }

  return strands;
}

const COMPASS_SPOKE_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
const OCTAGON_PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * Dual-Layer Continuous Infinite Artwork Backdrop:
 * 1) Signature rotating architectural compass mandalas, botanical rosettes & 3D floating filigree crests.
 * 2) Sweeping parametric multi-strand S-curve wave ribbons inspired by metallic spline calligraphy.
 * Automatically renders high-contrast obsidian-antique tones on white/ivory surfaces and luminous champagne-gold on dark surfaces.
 */
export function AnimatedArtworkBackdrop({
  tone = 'black',
  density = 'editorial',
  className = '',
}: AnimatedArtworkBackdropProps) {
  const uid = useId().replace(/:/g, '');
  const gradPrimaryId = `ribbon-primary-${uid}`;
  const gradSecondaryId = `ribbon-secondary-${uid}`;
  const mandalaGradId = `mandala-foil-${uid}`;
  const isGold = tone === 'gold';

  const primaryStrands = useMemo(() => buildParametricRibbonStrands(22, 'primary'), []);
  const secondaryStrands = useMemo(
    () => (density === 'subtle' ? [] : buildParametricRibbonStrands(14, 'secondary')),
    [density]
  );

  const ribbonMasterOpacity =
    density === 'hero'
      ? isGold
        ? 'opacity-[0.50]'
        : 'opacity-[0.42]'
      : density === 'editorial'
      ? isGold
        ? 'opacity-[0.38]'
        : 'opacity-[0.32]'
      : isGold
      ? 'opacity-[0.28]'
      : 'opacity-[0.24]';

  const mandalaOpacity =
    density === 'hero'
      ? isGold
        ? 'opacity-[0.36]'
        : 'opacity-[0.24]'
      : density === 'editorial'
      ? isGold
        ? 'opacity-[0.28]'
        : 'opacity-[0.19]'
      : isGold
      ? 'opacity-[0.22]'
      : 'opacity-[0.14]';

  const primaryStrokeColor = isGold ? '#E6CF9B' : '#1C1C1C';
  const accentStrokeColor = isGold ? '#D6B56D' : '#6F5422';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <svg className="sr-only" width="0" height="0" aria-hidden="true">
        <defs>
          {isGold ? (
            <>
              <linearGradient id={gradPrimaryId} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9A742E" />
                <stop offset="35%" stopColor="#F6E6B4" />
                <stop offset="68%" stopColor="#D6B56D" />
                <stop offset="100%" stopColor="#B89552" />
              </linearGradient>
              <linearGradient id={gradSecondaryId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D6B56D" />
                <stop offset="50%" stopColor="#FAF0CC" />
                <stop offset="100%" stopColor="#A68238" />
              </linearGradient>
              <linearGradient id={mandalaGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F6E6B4" />
                <stop offset="50%" stopColor="#D6B56D" />
                <stop offset="100%" stopColor="#A68238" />
              </linearGradient>
            </>
          ) : (
            <>
              {/* High-contrast obsidian charcoal blended with burnished gold lustre so artwork stands out cleanly on white */}
              <linearGradient id={gradPrimaryId} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#161616" />
                <stop offset="34%" stopColor="#7C5E24" />
                <stop offset="64%" stopColor="#B89552" />
                <stop offset="100%" stopColor="#161616" />
              </linearGradient>
              <linearGradient id={gradSecondaryId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#242424" />
                <stop offset="48%" stopColor="#8F6E2E" />
                <stop offset="100%" stopColor="#161616" />
              </linearGradient>
              <linearGradient id={mandalaGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#161616" />
                <stop offset="50%" stopColor="#5C4924" />
                <stop offset="100%" stopColor="#1C1C1C" />
              </linearGradient>
            </>
          )}
        </defs>
      </svg>

      {/* LAYER 1: CLASSIC ROTATING ARCHITECTURAL & BOTANICAL MANDALA ARTWORK */}
      <div className={`absolute inset-0 ${mandalaOpacity}`}>
        {/* Primary Orbital Compass Mandala (Right-Flank Atmospheric Crown) */}
        <div className="absolute -right-28 -top-24 w-[420px] h-[420px] sm:w-[540px] sm:h-[540px] lg:w-[620px] lg:h-[620px]">
          <div className="w-full h-full animate-takwa-spin-slow">
            <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
              <circle
                cx="200"
                cy="200"
                r="186"
                stroke={`url(#${mandalaGradId})`}
                strokeWidth="1.2"
                strokeDasharray="10 6"
              />
              <circle
                cx="200"
                cy="200"
                r="164"
                stroke={primaryStrokeColor}
                strokeWidth="1.3"
                strokeOpacity="0.85"
              />
              <circle
                cx="200"
                cy="200"
                r="138"
                stroke={accentStrokeColor}
                strokeWidth="0.95"
                strokeOpacity="0.7"
                strokeDasharray="4 5"
              />
              {/* Architectural Compass Spokes */}
              {COMPASS_SPOKE_ANGLES.map((deg) => (
                <line
                  key={deg}
                  x1="200"
                  y1="38"
                  x2="200"
                  y2="72"
                  stroke={primaryStrokeColor}
                  strokeWidth="1.15"
                  strokeOpacity="0.78"
                  transform={`rotate(${deg} 200 200)`}
                />
              ))}
              {/* Octagonal Architectural Lattice Frame */}
              <polygon
                points="200,34 317,83 366,200 317,317 200,366 83,317 34,200 83,83"
                stroke={`url(#${mandalaGradId})`}
                strokeWidth="1.1"
                strokeOpacity="0.8"
              />
              <polygon
                points="200,56 302,98 344,200 302,302 200,344 98,302 56,200 98,98"
                stroke={accentStrokeColor}
                strokeWidth="0.9"
                strokeOpacity="0.65"
                transform="rotate(22.5 200 200)"
              />
            </svg>
          </div>

          {/* Counter-Rotating Botanical Rosette & Lotus Wreath Inside Mandala */}
          <div className="absolute inset-0 p-[18%] animate-takwa-spin-counter">
            <svg viewBox="0 0 260 260" fill="none" className="w-full h-full">
              <circle
                cx="130"
                cy="130"
                r="112"
                stroke={`url(#${mandalaGradId})`}
                strokeWidth="1.15"
              />
              <circle
                cx="130"
                cy="130"
                r="82"
                stroke={primaryStrokeColor}
                strokeWidth="0.95"
                strokeOpacity="0.75"
              />
              {OCTAGON_PETAL_ANGLES.map((deg) => (
                <g key={deg} transform={`rotate(${deg} 130 130)`}>
                  <path
                    d="M130 20 C142 48, 142 74, 130 96 C118 74, 118 48, 130 20 Z"
                    stroke={`url(#${mandalaGradId})`}
                    strokeWidth="1.2"
                    fill={accentStrokeColor}
                    fillOpacity={isGold ? 0.14 : 0.08}
                  />
                  <circle cx="130" cy="14" r="2.6" fill={accentStrokeColor} fillOpacity="0.85" />
                </g>
              ))}
              <circle cx="130" cy="130" r="22" stroke={primaryStrokeColor} strokeWidth="1.2" />
            </svg>
          </div>
        </div>

        {/* Secondary Floating 3D Botanical & Scrollwork Crest (Left-Flank Balance) */}
        {density !== 'subtle' && (
          <div className="hidden sm:block absolute -left-20 bottom-[-70px] w-[320px] h-[320px] lg:w-[400px] lg:h-[400px]">
            <div className="w-full h-full animate-takwa-spin-counter">
              <svg viewBox="0 0 320 320" fill="none" className="w-full h-full">
                <circle
                  cx="160"
                  cy="160"
                  r="142"
                  stroke={`url(#${mandalaGradId})`}
                  strokeWidth="1.15"
                  strokeDasharray="8 6"
                />
                <circle
                  cx="160"
                  cy="160"
                  r="114"
                  stroke={primaryStrokeColor}
                  strokeWidth="1.1"
                  strokeOpacity="0.78"
                />
                {OCTAGON_PETAL_ANGLES.map((deg) => (
                  <path
                    key={deg}
                    d="M160 44 C172 68, 172 96, 160 116 C148 96, 148 68, 160 44 Z"
                    stroke={accentStrokeColor}
                    strokeWidth="1.05"
                    fill={accentStrokeColor}
                    fillOpacity={isGold ? 0.12 : 0.07}
                    transform={`rotate(${deg} 160 160)`}
                  />
                ))}
              </svg>
            </div>
          </div>
        )}

        {/* Floating 3D Architectural Filigree Crest & Flowing Botanical Wave Tendrils */}
        <div className="absolute inset-0 animate-takwa-float-3d">
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="w-full h-full"
          >
            <path
              d="M-40 145 C190 70, 380 215, 620 130 C835 55, 1080 185, 1480 88"
              stroke={`url(#${mandalaGradId})`}
              strokeWidth="1.25"
              strokeOpacity="0.7"
              className="animate-takwa-filigree-wave"
            />
            <path
              d="M-30 595 C235 660, 480 510, 745 585 C980 650, 1210 520, 1475 610"
              stroke={accentStrokeColor}
              strokeWidth="1.15"
              strokeOpacity="0.65"
              className="animate-takwa-filigree-wave"
            />
            {/* Delicate floating diamond & botanical lotus accents */}
            <path
              d="M120 138 L128 148 L120 158 L112 148 Z"
              stroke={primaryStrokeColor}
              strokeWidth="1.1"
              fill={accentStrokeColor}
              fillOpacity="0.25"
            />
            <path
              d="M1310 558 L1318 568 L1310 578 L1302 568 Z"
              stroke={primaryStrokeColor}
              strokeWidth="1.1"
              fill={accentStrokeColor}
              fillOpacity="0.25"
            />
          </svg>
        </div>
      </div>

      {/* LAYER 2: INFINITE PARAMETRIC MULTI-STRAND S-TWIST WAVE RIBBON ARTWORK */}
      <div className={`absolute inset-0 ${ribbonMasterOpacity}`}>
        <div className="absolute inset-0 animate-takwa-ribbon-flow">
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="w-full h-full"
          >
            <g className="animate-takwa-ribbon-shimmer">
              {primaryStrands.map((strand) => (
                <path
                  key={strand.key}
                  d={strand.d}
                  stroke={`url(#${strand.useSecondary ? gradSecondaryId : gradPrimaryId})`}
                  strokeWidth={strand.strokeWidth}
                  strokeOpacity={strand.opacity}
                  strokeLinecap="round"
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Counter-Phase Secondary Wave Ribbon Mesh */}
        {secondaryStrands.length > 0 && (
          <div className="absolute inset-0 animate-takwa-ribbon-counter">
            <svg
              viewBox="0 0 1440 720"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
              className="w-full h-full"
            >
              {secondaryStrands.map((strand) => (
                <path
                  key={strand.key}
                  d={strand.d}
                  stroke={`url(#${strand.useSecondary ? gradPrimaryId : gradSecondaryId})`}
                  strokeWidth={strand.strokeWidth}
                  strokeOpacity={strand.opacity * 0.85}
                  strokeLinecap="round"
                />
              ))}
            </svg>
          </div>
        )}

        {/* Ambient Metallic Sheen Sweep */}
        {density !== 'subtle' && (
          <div
            className={`absolute inset-y-0 left-0 w-1/3 animate-takwa-foil-sweep bg-gradient-to-r from-transparent ${
              isGold ? 'via-[#E6CF9B]/22' : 'via-[#B89552]/12'
            } to-transparent`}
          />
        )}
      </div>
    </div>
  );
}
