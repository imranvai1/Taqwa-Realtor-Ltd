import React, { useState, type CSSProperties } from 'react';
import { BotanicalOrnament } from './BotanicalOrnament';
import { GoldenFlourish } from './GoldenFlourish';
import type { OrnamentPatternId, OrnamentTone } from './ornamentPaths';

export type OrnamentVariant =
  | 'classical'
  | 'botanical'
  | 'circular'
  | 'crest'
  | 'pillar'
  | 'medallion'
  | 'bouquet'
  | 'iris'
  | 'stepped'
  | 'blossom'
  | 'rosette'
  | 'pearl-spiral';

export type CardSurface = 'white' | 'ivory' | 'black';

interface OrnamentalHoverCardProps {
  children: React.ReactNode;
  variant?: OrnamentVariant;
  surface?: CardSurface;
  tone?: OrnamentTone;
  classicalPattern?: OrnamentPatternId;
  botanicalPattern?: OrnamentPatternId;
  suppressTopCorners?: boolean;
  className?: string;
  onClick?: () => void;
}

export function OrnamentalHoverCard({
  children,
  variant = 'classical',
  surface = 'white',
  tone,
  classicalPattern = 'ref-stepped-lotus',
  botanicalPattern = 'ref-blossom-flame',
  suppressTopCorners = false,
  className = '',
  onClick,
}: OrnamentalHoverCardProps) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Black boxes always receive gold ornamental flourishes; white/ivory boxes receive black flourishes
  const resolvedTone: OrnamentTone = tone ?? (surface === 'black' ? 'gold' : 'black');

  const surfaceStyles =
    surface === 'black'
      ? 'bg-[#161616] text-white border-[#2E2B26] ornamental-card-black'
      : surface === 'ivory'
      ? 'bg-[#F8F6F1] text-[#242424] border-[#EAE6DE] ornamental-card-light'
      : 'bg-white text-[#242424] border-[#EAE6DE] ornamental-card-light';

  const haloBorder =
    resolvedTone === 'gold' ? 'border-[#D6B56D]/50' : 'border-[#1C1C1C]/28';
  const shimmerClass =
    resolvedTone === 'gold' ? 'via-[#E6CF9B]/22' : 'via-[#1A1A1A]/7';

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      setHovered(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Number((-ny * 2.4).toFixed(2)),
      y: Number((nx * 2.4).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') {
      setHovered((prev) => !prev);
    }
  };

  return (
    <div
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onClick={onClick}
      className={`group relative overflow-hidden border ornamental-card-surface ${surfaceStyles} ${
        hovered ? 'ornament-active' : 'ornament-resting'
      } ${className}`}
      style={
        {
          '--tilt-x': `${tilt.x}deg`,
          '--tilt-y': `${tilt.y}deg`,
        } as CSSProperties
      }
    >
      {/* Subtle metallic gold or architectural ink shimmer sweep */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 golden-shimmer-sheen bg-gradient-to-r from-transparent ${shimmerClass} to-transparent`}
      />

      {/* Delicate inner hairline frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[6px] border ${haloBorder} transition-opacity duration-500 ${
          hovered ? 'opacity-100' : 'opacity-25'
        }`}
      />

      {/* 1. Classical Four-Corner Scrollwork (pairs stepped lotus brackets + original corner scroll) */}
      {variant === 'classical' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-11 h-11 z-10">
                <GoldenFlourish pattern={classicalPattern} tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-14 h-14 -scale-x-100 z-10">
                <GoldenFlourish pattern="ref-calligraphic-wing" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-10 h-10 -scale-y-100 z-10">
            <GoldenFlourish pattern="classical-corner-scroll" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-11 h-11 scale-x-[-1] scale-y-[-1] z-10">
            <GoldenFlourish pattern={classicalPattern} tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      {/* 2. Botanical Vines & Blossoms */}
      {variant === 'botanical' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-20 h-20 -scale-x-100 z-10">
                <BotanicalOrnament pattern={botanicalPattern} tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-10 h-10 z-10">
                <GoldenFlourish pattern="ref-minimal-lotus-scroll" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-14 h-14 scale-x-[-1] scale-y-[-1] z-10">
            <BotanicalOrnament pattern="ref-vine-spirals" tone={resolvedTone} active={hovered} />
          </div>
          {suppressTopCorners && (
            <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-11 h-11 -scale-y-100 z-10">
              <BotanicalOrnament pattern="botanical-vine-corner" tone={resolvedTone} active={hovered} />
            </div>
          )}
        </>
      )}

      {/* 3. Circular Floral Wreath & Pearl Spiral Corners */}
      {variant === 'circular' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute -top-5 -right-5 w-28 h-28 opacity-95 z-10">
                <BotanicalOrnament pattern="botanical-circular-wreath" tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-11 h-11 z-10">
                <BotanicalOrnament pattern="ref-pearl-spiral" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-12 h-12 scale-x-[-1] scale-y-[-1] z-10">
            <BotanicalOrnament pattern="ref-rosette-vine" tone={resolvedTone} active={hovered} />
          </div>
          {suppressTopCorners && (
            <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-11 h-11 -scale-y-100 z-10">
              <BotanicalOrnament pattern="ref-pearl-spiral" tone={resolvedTone} active={hovered} />
            </div>
          )}
        </>
      )}

      {/* 4. Top-Right Acanthus Crest, Reference Calligraphic Wings & Bottom Lotus Wing */}
      {variant === 'crest' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-16 h-16 -scale-x-100 z-10">
                <GoldenFlourish pattern="ref-calligraphic-wing" tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-2 right-14 w-36 z-10">
                <GoldenFlourish pattern="classical-arch-crown" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-11 h-11 -scale-y-100 z-10">
            <GoldenFlourish pattern="ref-minimal-lotus-scroll" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-3 w-28 z-10">
            <BotanicalOrnament pattern="botanical-lotus-wing" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      {/* 5. Vertical Architectural Pillar Brackets + Stepped Corner Anchors */}
      {variant === 'pillar' && !suppressTopCorners && (
        <>
          <div className="pointer-events-none absolute top-1.5 right-1.5 w-12 h-12 -scale-x-100 z-10">
            <GoldenFlourish pattern="ref-stepped-lotus" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-0.5 w-8 h-28 z-10">
            <GoldenFlourish pattern="classical-pillar-brackets" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-0.5 w-11 h-32 -scale-x-100 z-10">
            <GoldenFlourish pattern="classical-pillar-brackets" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-11 h-11 scale-x-[-1] scale-y-[-1] z-10">
            <GoldenFlourish pattern="ref-stepped-lotus" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}
      {variant === 'pillar' && suppressTopCorners && (
        <>
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-10 h-10 -scale-y-100 z-10">
            <GoldenFlourish pattern="ref-stepped-lotus" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-10 h-10 scale-x-[-1] scale-y-[-1] z-10">
            <GoldenFlourish pattern="ref-stepped-lotus" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      {/* 6. Classical Diamond Medallion & Art-Nouveau Lotus Bud Spray */}
      {variant === 'medallion' && (
        <>
          <div className="pointer-events-none absolute -bottom-3 -right-3 w-16 h-16 opacity-90 z-10">
            <GoldenFlourish pattern="classical-diamond-medallion" tone={resolvedTone} active={hovered} />
          </div>
          {!suppressTopCorners && (
            <div className="pointer-events-none absolute top-1.5 right-1.5 w-20 h-20 -scale-x-100 z-10">
              <BotanicalOrnament pattern="ref-lotus-bud-spray" tone={resolvedTone} active={hovered} />
            </div>
          )}
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-11 h-11 -scale-y-100 z-10">
            <BotanicalOrnament pattern="botanical-stem-flourish" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      {/* 7. Cascading Floral Bouquet + Open Blossom Flame */}
      {variant === 'bouquet' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-24 h-24 -scale-x-100 z-10">
                <BotanicalOrnament pattern="ref-blossom-flame" tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-11 h-11 z-10">
                <BotanicalOrnament pattern="ref-pearl-spiral" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-14 h-14 scale-x-[-1] scale-y-[-1] z-10">
            <BotanicalOrnament pattern="botanical-floral-bouquet" tone={resolvedTone} active={hovered} />
          </div>
          {suppressTopCorners && (
            <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-12 h-12 -scale-y-100 z-10">
              <BotanicalOrnament pattern="ref-rosette-vine" tone={resolvedTone} active={hovered} />
            </div>
          )}
        </>
      )}

      {/* 8. Iris Floral Crown & Cascading Rosette Vine Corners */}
      {variant === 'iris' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-20 h-20 -scale-x-100 z-10">
                <BotanicalOrnament pattern="ref-rosette-vine" tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-2 right-16 w-36 z-10">
                <BotanicalOrnament pattern="botanical-iris-crest" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-12 h-12 -scale-y-100 z-10">
            <BotanicalOrnament pattern="ref-vine-spirals" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-3 w-32 z-10">
            <BotanicalOrnament pattern="botanical-olive-spray" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      {/* 9. Dedicated Stepped Architectural Lotus Corners (image_3cfce585) */}
      {variant === 'stepped' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-12 h-12 z-10">
                <GoldenFlourish pattern="ref-stepped-lotus" tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-14 h-14 -scale-x-100 z-10">
                <GoldenFlourish pattern="ref-stepped-lotus" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-10 h-10 -scale-y-100 z-10">
            <GoldenFlourish pattern="ref-stepped-lotus" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-10 h-10 scale-x-[-1] scale-y-[-1] z-10">
            <GoldenFlourish pattern="ref-stepped-lotus" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      {/* 10. Dedicated 4-Petal Open Blossom & Flame Plumes (image_7691dcb6) */}
      {variant === 'blossom' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-12 h-12 z-10">
                <BotanicalOrnament pattern="ref-blossom-flame" tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-20 h-20 -scale-x-100 z-10">
                <BotanicalOrnament pattern="ref-blossom-flame" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-10 h-10 -scale-y-100 z-10">
            <BotanicalOrnament pattern="ref-blossom-flame" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-11 h-11 scale-x-[-1] scale-y-[-1] z-10">
            <BotanicalOrnament pattern="ref-blossom-flame" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      {/* 11. Dedicated Spiral Vine & Daisy Rosettes (image_62a1de49) */}
      {variant === 'rosette' && (
        <>
          {!suppressTopCorners && (
            <div className="pointer-events-none absolute top-1.5 right-1.5 w-20 h-20 -scale-x-100 z-10">
              <BotanicalOrnament pattern="ref-rosette-vine" tone={resolvedTone} active={hovered} />
            </div>
          )}
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-10 h-10 -scale-y-100 z-10">
            <BotanicalOrnament pattern="ref-rosette-vine" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-11 h-11 scale-x-[-1] scale-y-[-1] z-10">
            <BotanicalOrnament pattern="ref-rosette-vine" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      {/* 12. Dedicated Pearl Spiral Scrolls (image_e59b599a) */}
      {variant === 'pearl-spiral' && (
        <>
          {!suppressTopCorners && (
            <>
              <div className="pointer-events-none absolute top-1.5 left-1.5 w-12 h-12 z-10">
                <BotanicalOrnament pattern="ref-pearl-spiral" tone={resolvedTone} active={hovered} />
              </div>
              <div className="pointer-events-none absolute top-1.5 right-1.5 w-16 h-16 -scale-x-100 z-10">
                <BotanicalOrnament pattern="ref-pearl-spiral" tone={resolvedTone} active={hovered} />
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 w-10 h-10 -scale-y-100 z-10">
            <BotanicalOrnament pattern="ref-pearl-spiral" tone={resolvedTone} active={hovered} />
          </div>
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 w-11 h-11 scale-x-[-1] scale-y-[-1] z-10">
            <BotanicalOrnament pattern="ref-pearl-spiral" tone={resolvedTone} active={hovered} />
          </div>
        </>
      )}

      <div className="relative z-0 h-full">{children}</div>
    </div>
  );
}
