import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Check,
  Expand,
  Heart,
  MapPin,
  Maximize2,
  MessageSquare,
  Phone,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { AgentProfile, Property, SiteSettings } from '../../types/domain';
import { resolveAssetUrl } from '../../utils/assetHelper';
import {
  buildWhatsAppUrl,
  formatCurrency,
  getPropertyHeadStatus,
  resolvePropertyCoordinates,
} from '../../utils/propertyLogic';
import { GoldenHoverButton } from '../ornaments/GoldenHoverButton';
import { ImageLightbox } from '../properties/ImageLightbox';

interface PropertyQuickPostModalProps {
  property: Property | null;
  agents: AgentProfile[];
  siteSettings: SiteSettings;
  isFavorite: boolean;
  onToggleFavorite: (propertyId: string) => void;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export function PropertyQuickPostModal({
  property,
  agents,
  siteSettings,
  isFavorite,
  onToggleFavorite,
  onClose,
  onNavigate,
}: PropertyQuickPostModalProps) {
  const prefersReduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setZoomOpen(false);
  }, [property?.id]);

  useEffect(() => {
    if (!property || zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [property, zoomOpen, onClose]);

  const headStatus = property ? getPropertyHeadStatus(property) : null;
  const images = property
    ? property.imageUrls && property.imageUrls.length > 0
      ? property.imageUrls.map((url) => resolveAssetUrl(url))
      : [resolveAssetUrl('./assets/images/villa_courtyard_estate_1794701586281.jpg')]
    : [];

  const assignedAgent = property?.agentId
    ? agents.find((a) => a.id === property.agentId)
    : agents[0];

  const coords = property ? resolvePropertyCoordinates(property) : null;
  const whatsappTarget = property
    ? assignedAgent?.whatsapp ||
      property.contactPhone ||
      siteSettings.whatsappNumber ||
      ''
    : '';
  const whatsappUrl =
    property && whatsappTarget
      ? buildWhatsAppUrl(
          whatsappTarget,
          `Hello Taqwa Realtor Homes Ltd., I am interested in "${property.title}" (${property.location}).`
        )
      : '';

  return (
    <>
      <AnimatePresence>
        {property && headStatus && coords && (
          <motion.div
            key={property.id}
            role="dialog"
            aria-modal="true"
            aria-label={`Complete post details for ${property.title}`}
            data-testid="map-property-popup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={onClose}
          >
            <motion.div
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 26, scale: 0.95, rotateX: 6 }
              }
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, scale: 1, rotateX: 0 }
              }
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 14, scale: 0.96, rotateX: -3 }
              }
              transition={{ type: 'spring', stiffness: 240, damping: 26, mass: 0.85 }}
              style={{ perspective: 1400, transformOrigin: 'center center' }}
              className="relative w-full max-w-4xl bg-white border border-[#D6B56D] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)] overflow-hidden my-auto max-h-[92vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
            {/* Top-of-Head Status Crown */}
            <header
              className={`px-5 sm:px-7 py-3 flex items-center justify-between gap-3 border-b shrink-0 ${
                headStatus.isClosed
                  ? 'bg-[#12110F] text-[#E6CF9B] border-[#D6B56D]'
                  : headStatus.isFeatured
                  ? 'bg-[#161616] text-[#E6CF9B] border-[#D6B56D]/80'
                  : 'bg-[#F8F6F1] text-[#242424] border-[#EAE6DE]'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em]">
                <span className="text-[#D6B56D]" aria-hidden="true">◆</span>
                <span className="font-semibold">{headStatus.primaryLabel}</span>
                <span className="opacity-45" aria-hidden="true">·</span>
                <span className={headStatus.isClosed || headStatus.isFeatured ? 'text-white/80' : 'text-[#77736C]'}>
                  {headStatus.secondaryLabel}
                </span>
                <span className="opacity-45 hidden sm:inline" aria-hidden="true">·</span>
                <span className="hidden sm:inline text-[#D6B56D]">{headStatus.classification}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close property post popup"
                className={`p-1.5 border transition-colors cursor-pointer ${
                  headStatus.isClosed || headStatus.isFeatured
                    ? 'border-[#2E2B26] text-white hover:border-[#D6B56D] hover:text-[#D6B56D]'
                    : 'border-[#EAE6DE] text-[#242424] hover:border-[#161616]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1">
              {/* Uncropped Responsive Photo Stage + Zoom Action */}
              <div className="bg-[#12110F] border-b border-[#2E2B26]">
                <div className="relative aspect-[16/9] sm:aspect-[16/8] w-full overflow-hidden">
                  <img
                    src={images[activeIdx] || images[0]}
                    alt={`${property.title} — Photograph ${activeIdx + 1}`}
                    referrerPolicy="no-referrer"
                    onClick={() => setZoomOpen(true)}
                    className="w-full h-full object-contain block cursor-zoom-in"
                  />

                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIdx((prev) => (prev - 1 + images.length) % images.length)
                        }
                        aria-label="Previous property photo"
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-[#161616]/90 border border-[#D6B56D]/45 hover:border-[#D6B56D] text-white cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveIdx((prev) => (prev + 1) % images.length)}
                        aria-label="Next property photo"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-[#161616]/90 border border-[#D6B56D]/45 hover:border-[#D6B56D] text-white cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="absolute bottom-3 right-3 px-3.5 py-2 bg-[#161616]/95 border border-[#D6B56D] text-xs font-medium text-[#E6CF9B] hover:bg-[#242424] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Expand className="w-3.5 h-3.5 text-[#D6B56D]" />
                    <span>Responsive Zoom ({images.length})</span>
                  </button>
                </div>

                {images.length > 1 && (
                  <div className="px-4 py-2.5 flex items-center gap-2 overflow-x-auto bg-[#161616] border-t border-[#2E2B26]">
                    {images.map((url, idx) => (
                      <button
                        key={url + idx}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        className={`w-16 aspect-[16/10] bg-[#12110F] border overflow-hidden shrink-0 cursor-pointer transition-all ${
                          idx === activeIdx
                            ? 'border-[#D6B56D] opacity-100'
                            : 'border-white/15 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={url}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain block"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Complete Post Details Grid */}
              <div className="p-5 sm:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#EAE6DE] pb-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#B89552]">
                      <span>{property.listingPurpose === 'sale' ? 'For Sale' : 'For Rent'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#77736C]">{property.propertyType}</span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#242424] leading-snug">
                      {property.title}
                    </h2>
                    <p className="inline-flex items-center gap-1.5 text-sm text-[#77736C]">
                      <MapPin className="w-4 h-4 text-[#B89552] shrink-0" />
                      <span>
                        {property.address}, {property.location}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#77736C]/80 ml-1">
                        ({coords.lat.toFixed(4)}, {coords.lng.toFixed(4)})
                      </span>
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0 space-y-2">
                    <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#242424] tabular-nums">
                      {formatCurrency(property.price, property.currency, property.listingPurpose)}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(property.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#EAE6DE] hover:border-[#D6B56D] cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isFavorite ? 'fill-[#D6B56D] text-[#D6B56D]' : 'text-[#77736C]'
                        }`}
                      />
                      <span>{isFavorite ? 'Saved' : 'Save Listing'}</span>
                    </button>
                  </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-[#F8F6F1] border border-[#EAE6DE]">
                    <span className="text-[10px] uppercase tracking-wider text-[#77736C] block">
                      Bedrooms
                    </span>
                    <span className="font-mono tabular-nums text-base font-medium text-[#242424] inline-flex items-center gap-1.5 mt-0.5">
                      <BedDouble className="w-4 h-4 text-[#B89552]" />
                      {property.bedrooms ?? 0}
                    </span>
                  </div>
                  <div className="p-3 bg-[#F8F6F1] border border-[#EAE6DE]">
                    <span className="text-[10px] uppercase tracking-wider text-[#77736C] block">
                      Bathrooms
                    </span>
                    <span className="font-mono tabular-nums text-base font-medium text-[#242424] inline-flex items-center gap-1.5 mt-0.5">
                      <Bath className="w-4 h-4 text-[#B89552]" />
                      {property.bathrooms ?? 0}
                    </span>
                  </div>
                  <div className="p-3 bg-[#F8F6F1] border border-[#EAE6DE]">
                    <span className="text-[10px] uppercase tracking-wider text-[#77736C] block">
                      Floor Area
                    </span>
                    <span className="font-mono tabular-nums text-base font-medium text-[#242424] inline-flex items-center gap-1.5 mt-0.5">
                      <Maximize2 className="w-4 h-4 text-[#B89552]" />
                      {(property.floorArea ?? 0).toLocaleString()} sq ft
                    </span>
                  </div>
                  <div className="p-3 bg-[#F8F6F1] border border-[#EAE6DE]">
                    <span className="text-[10px] uppercase tracking-wider text-[#77736C] block">
                      Land Area
                    </span>
                    <span className="font-mono tabular-nums text-base font-medium text-[#242424] mt-0.5 block">
                      {(property.landArea ?? 0).toLocaleString()} sq ft
                    </span>
                  </div>
                </div>

                {/* Architectural Overview */}
                <div className="space-y-2">
                  <h3 className="font-serif text-xl font-medium text-[#242424]">
                    Complete Post Overview
                  </h3>
                  <p className="text-sm leading-relaxed text-[#77736C] whitespace-pre-line">
                    {property.description}
                  </p>
                </div>

                {/* Features & Amenities */}
                {property.amenities && property.amenities.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs uppercase tracking-[0.18em] text-[#B89552] font-medium">
                      Curated Amenities
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {property.amenities.map((amenity) => (
                        <div
                          key={amenity}
                          className="flex items-center gap-2 text-xs text-[#242424] bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2"
                        >
                          <Check className="w-3.5 h-3.5 text-[#B89552] shrink-0" />
                          <span>{amenity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Representative & Primary Actions */}
                <div className="bg-[#161616] text-white border border-[#2E2B26] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#D6B56D] block">
                      Listing Representative
                    </span>
                    <p className="font-serif text-lg font-medium text-white">
                      {assignedAgent?.fullName || property.ownerName || 'Taqwa Private Estates Desk'}
                    </p>
                    <p className="text-xs text-white/65">
                      {assignedAgent?.title || 'Verified Advisory Representation'}
                      {property.contactPhone ? ` · ${property.contactPhone}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#D6B56D] text-xs font-medium text-[#E6CF9B] hover:bg-[#242424] transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {property.contactPhone && !whatsappUrl && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#2E2B26] text-xs text-white/80 font-mono">
                        <Phone className="w-3.5 h-3.5 text-[#D6B56D]" />
                        {property.contactPhone}
                      </span>
                    )}
                    <GoldenHoverButton
                      variant="ivory"
                      onClick={() => {
                        onClose();
                        onNavigate(`/properties/${property.slug}`);
                      }}
                    >
                      <span>Open Full Property Page</span>
                      <ArrowUpRight className="w-4 h-4 text-[#161616]" />
                    </GoldenHoverButton>
                  </div>
                </div>
              </div>
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {zoomOpen && property && (
        <ImageLightbox
          images={images}
          activeIndex={activeIdx}
          title={property.title}
          onClose={() => setZoomOpen(false)}
          onSelect={setActiveIdx}
        />
      )}
    </>
  );
}
