import { BotanicalOrnament } from './BotanicalOrnament';
import { GoldenFlourish } from './GoldenFlourish';
import type { OrnamentTone } from './ornamentPaths';

interface OrnamentalDividerProps {
  variant?: 'classical' | 'botanical' | 'imperial' | 'lotus';
  tone?: OrnamentTone;
  className?: string;
}

export function OrnamentalDivider({
  variant = 'classical',
  tone = 'black',
  className = '',
}: OrnamentalDividerProps) {
  const lineGradLeft =
    tone === 'gold'
      ? 'from-transparent to-[#D6B56D]/65'
      : 'from-transparent to-[#1C1C1C]/40';
  const lineGradRight =
    tone === 'gold'
      ? 'from-transparent to-[#D6B56D]/65'
      : 'from-transparent to-[#1C1C1C]/40';

  return (
    <div
      className={`flex items-center justify-center gap-3 sm:gap-4 my-2 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <div className={`h-px flex-1 max-w-[160px] bg-gradient-to-r ${lineGradLeft}`} />
      <div className="w-44 sm:w-64 lg:w-72 shrink-0 animate-takwa-float-3d">
        {variant === 'classical' ? (
          <GoldenFlourish pattern="classical-ribbon-divider" tone={tone} active />
        ) : variant === 'imperial' ? (
          <GoldenFlourish pattern="classical-imperial-border" tone={tone} active />
        ) : variant === 'lotus' ? (
          <BotanicalOrnament pattern="botanical-lotus-wing" tone={tone} active />
        ) : (
          <BotanicalOrnament pattern="botanical-leaf-divider" tone={tone} active />
        )}
      </div>
      <div className={`h-px flex-1 max-w-[160px] bg-gradient-to-l ${lineGradRight}`} />
    </div>
  );
}
