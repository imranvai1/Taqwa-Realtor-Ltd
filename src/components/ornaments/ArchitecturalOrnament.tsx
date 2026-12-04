import { BotanicalOrnament } from './BotanicalOrnament';
import { GoldenFlourish } from './GoldenFlourish';
import type { OrnamentPatternId, OrnamentTone } from './ornamentPaths';

export type ArchitecturalCornerPreset =
  | 'gallery'
  | 'imperial'
  | 'botanical'
  | 'minimal';

interface ArchitecturalOrnamentProps {
  active?: boolean;
  tone?: OrnamentTone;
  preset?: ArchitecturalCornerPreset;
  className?: string;
}

const PRESET_CORNERS: Record<
  ArchitecturalCornerPreset,
  { tl: OrnamentPatternId; tr: OrnamentPatternId; bl: OrnamentPatternId; br: OrnamentPatternId }
> = {
  gallery: {
    tl: 'ref-stepped-lotus',
    tr: 'ref-blossom-flame',
    bl: 'ref-rosette-vine',
    br: 'ref-stepped-lotus',
  },
  imperial: {
    tl: 'ref-calligraphic-wing',
    tr: 'ref-blossom-flame',
    bl: 'ref-pearl-spiral',
    br: 'classical-corner-scroll',
  },
  botanical: {
    tl: 'ref-vine-spirals',
    tr: 'ref-lotus-bud-spray',
    bl: 'botanical-floral-bouquet',
    br: 'ref-rosette-vine',
  },
  minimal: {
    tl: 'ref-minimal-lotus-scroll',
    tr: 'ref-minimal-lotus-scroll',
    bl: 'ref-minimal-lotus-scroll',
    br: 'ref-minimal-lotus-scroll',
  },
};

export function ArchitecturalOrnament({
  active = true,
  tone = 'black',
  preset = 'imperial',
  className = '',
}: ArchitecturalOrnamentProps) {
  const corners = PRESET_CORNERS[preset];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div className="hidden sm:block absolute top-2 left-2 w-12 h-12 opacity-90">
        <GoldenFlourish pattern={corners.tl} tone={tone} active={active} />
      </div>
      <div className="hidden sm:block absolute top-2 right-2 w-14 h-14 -scale-x-100 opacity-90">
        <BotanicalOrnament pattern={corners.tr} tone={tone} active={active} />
      </div>
      <div className="hidden sm:block absolute bottom-2 left-2 w-14 h-14 -scale-y-100 opacity-85">
        <BotanicalOrnament pattern={corners.bl} tone={tone} active={active} />
      </div>
      <div className="hidden sm:block absolute bottom-2 right-2 w-12 h-12 scale-x-[-1] scale-y-[-1] opacity-90">
        <GoldenFlourish pattern={corners.br} tone={tone} active={active} />
      </div>
    </div>
  );
}
