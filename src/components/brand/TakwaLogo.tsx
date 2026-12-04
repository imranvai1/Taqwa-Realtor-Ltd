interface TakwaLogoProps {
  compact?: boolean;
  tone?: 'black' | 'gold';
  className?: string;
}

/**
 * Renders the brand wordmark or company name so trailing legal designation (`Ltd.` / `Limited`)
 * is set smartly at a refined smaller typographic proportion.
 */
export function CompanyWordmark({
  name = 'Taqwa Realtor Homes Ltd.',
  className = '',
  ltdClassName = 'text-[#B89552]',
}: {
  name?: string;
  className?: string;
  ltdClassName?: string;
}) {
  const cleanName = (name || 'Taqwa Realtor Homes Ltd.').trim();
  const match = cleanName.match(/^(.*?)(?:\s+(Ltd\.?|Limited))$/i);
  const baseName = match ? match[1] : cleanName;
  const suffix = match ? 'Ltd.' : '';

  return (
    <span className={`inline-flex items-baseline gap-1.5 ${className}`}>
      <span>{baseName}</span>
      {suffix && (
        <span
          className={`text-[0.68em] font-semibold tracking-[0.14em] normal-case border-b border-[#D6B56D]/65 pb-[1px] leading-none ${ltdClassName}`}
        >
          {suffix}
        </span>
      )}
    </span>
  );
}

export function TakwaLogo({
  compact = false,
  tone = 'black',
  className = '',
}: TakwaLogoProps) {
  const isGold = tone === 'gold';

  return (
    <span className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer architectural diamond & double hairline frame */}
        <rect
          x="4"
          y="4"
          width="32"
          height="32"
          stroke={isGold ? '#E6CF9B' : '#D6B56D'}
          strokeWidth="1.15"
        />
        <path
          d="M20 2.5L37.5 20L20 37.5L2.5 20L20 2.5Z"
          stroke={isGold ? '#D6B56D' : '#B89552'}
          strokeWidth="0.85"
          strokeOpacity={isGold ? '0.8' : '0.65'}
        />
        {/* Architectural portal arch + T monogram */}
        <path
          d="M12.5 13H27.5M20 13V28.5"
          stroke={isGold ? '#FFFFFF' : '#242424'}
          strokeWidth="1.65"
          strokeLinecap="square"
        />
        <path
          d="M14.5 28.5V21C14.5 17.96 16.96 15.5 20 15.5C23.04 15.5 25.5 17.96 25.5 21V28.5"
          stroke={isGold ? '#D6B56D' : '#B89552'}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Subtle botanical finial dot */}
        <circle cx="20" cy="9.5" r="1.35" fill={isGold ? '#F4E2B0' : '#D6B56D'} />
      </svg>

      {!compact && (
        <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
          <span
            className={`font-serif text-[15px] sm:text-[18px] font-semibold tracking-[0.06em] ${
              isGold ? 'text-white' : 'text-[#242424]'
            }`}
          >
            TAQWA REALTOR HOMES
          </span>
          <span
            className={`font-sans text-[9px] sm:text-[10.5px] font-semibold tracking-[0.14em] border-b border-[#D6B56D]/70 pb-[1px] leading-none ${
              isGold ? 'text-[#E6CF9B]' : 'text-[#B89552]'
            }`}
          >
            Ltd.
          </span>
        </span>
      )}
    </span>
  );
}
