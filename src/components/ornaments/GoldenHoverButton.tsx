import React, { useState } from 'react';

interface GoldenHoverButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ivory';
  children: React.ReactNode;
}

export function GoldenHoverButton({
  variant = 'primary',
  children,
  className = '',
  ...rest
}: GoldenHoverButtonProps) {
  const [hovered, setHovered] = useState(false);

  const isDarkButton = variant === 'primary';
  const strokeHex = isDarkButton ? '#D6B56D' : '#1A1A1A';

  const baseStyles = isDarkButton
    ? 'bg-[#161616] text-white border border-[#161616] hover:border-[#D6B56D]'
    : variant === 'ivory'
    ? 'bg-[#F8F6F1] text-[#242424] border border-[#1C1C1C]/35 hover:bg-white hover:border-[#1A1A1A]'
    : 'bg-white text-[#242424] border border-[#1C1C1C] hover:bg-[#F8F6F1]';

  const hoverShadow = isDarkButton
    ? 'shadow-[0_12px_30px_-10px_rgba(214,181,109,0.45)]'
    : 'shadow-[0_12px_28px_-12px_rgba(20,20,20,0.22)]';

  return (
    <button
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className={`relative inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${baseStyles} ${
        hovered ? `ornament-active ${hoverShadow}` : ''
      } ${className}`}
      {...rest}
    >
      {/* Delicate 4-corner SVG filigree strokes */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0.5 left-0.5 w-3.5 h-3.5"
      >
        <path
          d="M2 15V2H15"
          stroke={strokeHex}
          strokeWidth="1.4"
          className="ornament-stroke"
          style={{ '--dash-len': 28 } as React.CSSProperties}
        />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0.5 right-0.5 w-3.5 h-3.5"
      >
        <path
          d="M9 2H22V15"
          stroke={strokeHex}
          strokeWidth="1.4"
          className="ornament-stroke"
          style={{ '--dash-len': 28 } as React.CSSProperties}
        />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0.5 left-0.5 w-3.5 h-3.5"
      >
        <path
          d="M2 9V22H15"
          stroke={strokeHex}
          strokeWidth="1.4"
          className="ornament-stroke"
          style={{ '--dash-len': 28 } as React.CSSProperties}
        />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0.5 right-0.5 w-3.5 h-3.5"
      >
        <path
          d="M22 9V22H9"
          stroke={strokeHex}
          strokeWidth="1.4"
          className="ornament-stroke"
          style={{ '--dash-len': 28 } as React.CSSProperties}
        />
      </svg>
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
