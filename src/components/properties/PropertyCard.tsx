import { useState } from 'react';
import { ArrowUpRight, BedDouble, Bath, Building2, Heart, Maximize2 } from 'lucide-react';
import type { Property } from '../../types/domain';
import { resolveAssetUrl } from '../../utils/assetHelper';
import { formatCurrency, getPropertyHeadStatus } from '../../utils/propertyLogic';
import {
  OrnamentalHoverCard,
  type OrnamentVariant,
} from '../ornaments/OrnamentalHoverCard';

interface PropertyCardProps {
  property: Property;
  isFavorite: boolean;
  onToggleFavorite: (propertyId: string) => void;
  onViewDetails: (slug: string) => void;
  surface?: 'white' | 'black';
  variant?: OrnamentVariant;
}

export function PropertyCard({
  property,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
  surface = 'white',
  variant = 'classical',
}: PropertyCardProps) {
  const [imgError, setImgError] = useState(false);
  const coverImage = property.imageUrls?.[0] ? resolveAssetUrl(property.imageUrls[0]) : undefined;
  const isBlack = surface === 'black';
  const headStatus = getPropertyHeadStatus(property);

  const headBandStyles =
    headStatus.key === 'sold'
      ? 'bg-[#12110F] text-[#E6CF9B] border-b border-[#D6B56D]'
      : headStatus.key === 'rented'
      ? 'bg-[#1B1916] text-[#E6CF9B] border-b border-[#B89552]'
      : headStatus.key === 'featured'
      ? isBlack
        ? 'bg-[#12110F] text-[#E6CF9B] border-b border-[#D6B56D]/75'
        : 'bg-[#F8F6F1] text-[#242424] border-b border-[#D6B56D]'
      : isBlack
      ? 'bg-[#1A1816] text-white/90 border-b border-[#2E2B26]'
      : 'bg-white text-[#242424] border-b border-[#EAE6DE]';

  return (
    <OrnamentalHoverCard
      variant={variant}
      surface={surface}
      suppressTopCorners
      className="flex flex-col h-full"
    >
      <div className="flex flex-col h-full">
        {/* Top-of-Head Luxury Architectural Status Crown (Sold / Rented / Featured / For Sale / For Rent) */}
        <header
          data-testid={`property-head-status-${property.id}`}
          className={`relative z-20 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] tracking-[0.16em] sm:tracking-[0.18em] uppercase ${headBandStyles}`}
        >
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span
              aria-hidden="true"
              className={`text-[10px] leading-none shrink-0 ${
                headStatus.isClosed || headStatus.isFeatured
                  ? 'text-[#D6B56D]'
                  : 'text-[#B89552]'
              }`}
            >
              ◆
            </span>
            <span className="font-semibold tracking-[0.18em] sm:tracking-[0.2em] shrink-0">
              {headStatus.primaryLabel}
            </span>
            <span aria-hidden="true" className="opacity-50 shrink-0">
              ·
            </span>
            <span
              className={`truncate font-normal tracking-[0.1em] sm:tracking-[0.12em] ${
                headStatus.isClosed
                  ? 'text-white/85'
                  : isBlack
                  ? 'text-white/75'
                  : 'text-[#77736C]'
              }`}
            >
              {headStatus.secondaryLabel}
            </span>
          </div>

          <span
            className={`text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] shrink-0 font-medium ${
              headStatus.isClosed
                ? 'text-[#D6B56D]'
                : isBlack
                ? 'text-[#D6B56D]'
                : 'text-[#B89552]'
            }`}
          >
            {headStatus.classification}
          </span>
        </header>

        {/* Responsive Uncropped Property Photograph Container */}
        <div
          className={`relative w-full aspect-[16/10] overflow-hidden border-b ${
            isBlack
              ? 'bg-[#12110F] border-[#2E2B26]'
              : 'bg-[#F4F1EA] border-[#EAE6DE]'
          }`}
        >
          {coverImage && !imgError ? (
            <img
              src={coverImage}
              alt={property.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onClick={() => onViewDetails(property.slug)}
              onError={() => setImgError(true)}
              className="w-full h-full object-contain block cursor-pointer transition-transform duration-500 ease-out group-hover:scale-[1.015]"
            />
          ) : (
            <div
              className={`w-full h-full flex flex-col items-center justify-center p-6 text-center ${
                isBlack
                  ? 'bg-gradient-to-br from-[#22201D] to-[#161616]'
                  : 'bg-gradient-to-br from-[#F8F6F1] to-[#EAE6DE]'
              }`}
            >
              <Building2 className="w-10 h-10 text-[#B89552] mb-2" />
              <span
                className={`font-serif text-sm ${
                  isBlack ? 'text-white/70' : 'text-[#77736C]'
                }`}
              >
                {property.propertyType}
              </span>
            </div>
          )}

          {/* Subtle Sold Signature Seal inside lower-left photograph margin when sold/rented */}
          {headStatus.isClosed && (
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 bg-[#141311]/92 border border-[#D6B56D] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#E6CF9B]">
              {headStatus.key === 'sold' ? 'Sold · Represented by Taqwa' : 'Leased · Taqwa Advisory'}
            </div>
          )}

          {/* Favorite button in top-right */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(property.id);
            }}
            aria-label={
              isFavorite
                ? `Remove ${property.title} from favorites`
                : `Save ${property.title} to favorites`
            }
            className={`absolute top-2.5 right-2.5 z-20 w-9 h-9 flex items-center justify-center border transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-[#161616] text-[#D6B56D] border-[#D6B56D]'
                : isBlack
                ? 'bg-[#161616]/90 text-white border-[#D6B56D]/50 hover:border-[#E6CF9B]'
                : 'bg-white/95 text-[#242424] border-[#EAE6DE] hover:border-[#1C1C1C]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#D6B56D]' : ''}`} />
          </button>
        </div>

        {/* Content Body */}
        <div className="px-5 sm:px-6 pt-5 pb-11 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h3
              className={`font-serif text-xl font-semibold leading-snug line-clamp-2 ${
                isBlack ? 'text-white' : 'text-[#242424]'
              }`}
            >
              {property.title}
            </h3>

            <p className={`text-sm truncate ${isBlack ? 'text-white/65' : 'text-[#77736C]'}`}>
              {property.location} — {property.address}
            </p>
          </div>

          <div
            className={`space-y-4 pt-3 border-t ${
              isBlack ? 'border-[#2E2B26]' : 'border-[#EAE6DE]'
            }`}
          >
            {/* Key Architectural Metrics */}
            <div
              className={`flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums ${
                isBlack ? 'text-white/75' : 'text-[#77736C]'
              }`}
            >
              {typeof property.bedrooms === 'number' && property.bedrooms > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble
                    className={`w-3.5 h-3.5 ${isBlack ? 'text-[#D6B56D]' : 'text-[#B89552]'}`}
                  />
                  {property.bedrooms} Beds
                </span>
              )}
              {typeof property.bathrooms === 'number' && property.bathrooms > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Bath
                    className={`w-3.5 h-3.5 ${isBlack ? 'text-[#D6B56D]' : 'text-[#B89552]'}`}
                  />
                  {property.bathrooms} Baths
                </span>
              )}
              {typeof property.floorArea === 'number' && property.floorArea > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2
                    className={`w-3.5 h-3.5 ${isBlack ? 'text-[#D6B56D]' : 'text-[#B89552]'}`}
                  />
                  {property.floorArea.toLocaleString()} sq ft
                </span>
              )}
              {(!property.floorArea || property.floorArea === 0) &&
                typeof property.landArea === 'number' &&
                property.landArea > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <Maximize2
                      className={`w-3.5 h-3.5 ${isBlack ? 'text-[#D6B56D]' : 'text-[#B89552]'}`}
                    />
                    {property.landArea.toLocaleString()} sq ft land
                  </span>
                )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <span
                className={`font-serif text-xl font-semibold tabular-nums ${
                  headStatus.isClosed
                    ? isBlack
                      ? 'text-white/75'
                      : 'text-[#77736C]'
                    : isBlack
                    ? 'text-[#E6CF9B]'
                    : 'text-[#242424]'
                }`}
              >
                {formatCurrency(property.price, property.currency, property.listingPurpose)}
              </span>

              <button
                type="button"
                onClick={() => onViewDetails(property.slug)}
                className={`inline-flex items-center gap-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isBlack
                    ? 'text-white hover:text-[#D6B56D]'
                    : 'text-[#242424] hover:text-[#B89552]'
                }`}
              >
                <span>View Details</span>
                <ArrowUpRight
                  className={`w-4 h-4 ${isBlack ? 'text-[#D6B56D]' : 'text-[#B89552]'}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </OrnamentalHoverCard>
  );
}
