import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Check,
  Expand,
  Heart,
  MapPin,
  Maximize2,
  MessageSquare,
  Share2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMarketplaceData } from '../contexts/MarketplaceDataContext';
import { submitInquiry } from '../services/firestoreService';
import { resolveAssetUrl } from '../utils/assetHelper';
import { buildWhatsAppUrl, filterProperties, formatCurrency, getPropertyHeadStatus } from '../utils/propertyLogic';
import { applyPageSeo } from '../utils/seo';
import { LivePropertyMap } from '../components/map/LivePropertyMap';
import { ArchitecturalSection3D } from '../components/motion/ArchitecturalReveal3D';
import { GoldenHoverButton } from '../components/ornaments/GoldenHoverButton';
import { OrnamentalDivider } from '../components/ornaments/OrnamentalDivider';
import { ImageLightbox } from '../components/properties/ImageLightbox';
import { PropertyCard } from '../components/properties/PropertyCard';

interface PropertyDetailsPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function PropertyDetailsPage({ slug, onNavigate }: PropertyDetailsPageProps) {
  const { firebaseUser, profile } = useAuth();
  const { properties, agents, siteSettings, favoriteIds, toggleFavorite } =
    useMarketplaceData();

  const property = properties.find((p) => p.slug === slug || p.id === slug);
  const assignedAgent = property?.agentId
    ? agents.find((a) => a.id === property.agentId)
    : agents[0];

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const [senderName, setSenderName] = useState(profile?.fullName || '');
  const [senderEmail, setSenderEmail] = useState(profile?.email || '');
  const [senderPhone, setSenderPhone] = useState(profile?.phone || '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryError, setInquiryError] = useState('');

  useEffect(() => {
    if (profile) {
      if (!senderName) setSenderName(profile.fullName);
      if (!senderEmail) setSenderEmail(profile.email);
      if (!senderPhone && profile.phone) setSenderPhone(profile.phone);
    }
  }, [profile]);

  useEffect(() => {
    setActiveImgIdx(0);
    setInquirySent(false);
    if (property) {
      applyPageSeo({
        title: `${property.title} – Taqwa Realtor Homes Ltd.`,
        description: property.description.slice(0, 155),
        canonicalPath: `/properties/${property.slug}`,
        ogType: 'article',
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'RealEstateListing',
          name: property.title,
          description: property.description,
          url: window.location.href,
          offers: {
            '@type': 'Offer',
            price: property.price,
            priceCurrency: property.currency,
          },
        },
      });
    }
  }, [property?.id]);

  if (!property || property.approvalStatus !== 'approved') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#242424]">Property Not Available</h1>
        <p className="text-sm text-[#77736C]">
          This listing may have been removed or is awaiting administrative approval.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/properties')}
          className="px-6 py-2.5 bg-[#242424] text-white text-sm font-medium cursor-pointer"
        >
          Return to Marketplace
        </button>
      </div>
    );
  }

  const images =
    property.imageUrls && property.imageUrls.length > 0
      ? property.imageUrls.map((url) => resolveAssetUrl(url))
      : [resolveAssetUrl('./assets/images/villa_courtyard_estate_1794701586281.jpg')];

  const similarProperties = filterProperties(properties, {}, false)
    .filter((p) => p.id !== property.id && p.propertyType === property.propertyType)
    .slice(0, 3);

  const whatsappTarget =
    assignedAgent?.whatsapp ||
    property.contactPhone ||
    siteSettings.whatsappNumber ||
    '';

  const whatsappUrl = whatsappTarget
    ? buildWhatsAppUrl(
        whatsappTarget,
        `Hello Taqwa Realtor Homes Ltd., I am inquiring about "${property.title}" (${window.location.href}).`
      )
    : '';

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      setCopiedShare(true);
    }
  };

  const handleToggleFavorite = async () => {
    try {
      await toggleFavorite(property.id);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        onNavigate('/auth');
      }
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError('');
    if (senderName.trim().length < 2 || !senderEmail.includes('@') || message.trim().length < 5) {
      setInquiryError('Please provide your name, a valid email address, and a brief message.');
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({
        propertyId: property.id,
        propertyTitle: property.title,
        propertyOwnerId: property.ownerId,
        agentId: property.agentId,
        senderId: firebaseUser?.uid,
        senderName: senderName.trim(),
        senderEmail: senderEmail.trim(),
        senderPhone: senderPhone.trim() || undefined,
        message: message.trim(),
        inquiryType: 'property',
      });
      setInquirySent(true);
      setMessage('');
    } catch (err) {
      setInquiryError(
        err instanceof Error ? err.message : 'Unable to send inquiry right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mapLat = property.latitude ?? 23.7925;
  const mapLng = property.longitude ?? 90.4078;

  return (
    <div className="bg-white py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Back */}
        <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-4 mb-6 text-xs text-[#77736C]">
          <button
            type="button"
            onClick={() => onNavigate('/properties')}
            className="inline-flex items-center gap-1.5 text-[#242424] hover:text-[#B89552] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Marketplace</span>
          </button>
          <div className="hidden sm:flex items-center gap-2">
            <span>Home</span>
            <span>/</span>
            <span>{property.propertyType}</span>
            <span>/</span>
            <span className="text-[#242424] font-medium truncate max-w-[240px]">
              {property.title}
            </span>
          </div>
        </nav>

        {/* Top-of-Head Luxury Status Plaque Banner */}
        {(() => {
          const headStatus = getPropertyHeadStatus(property);
          const isClosed = headStatus.isClosed;
          const isFeatured = headStatus.isFeatured;
          return (
            <div
              data-testid="detail-head-status"
              className={`mb-4 px-5 sm:px-6 py-3.5 border flex flex-wrap items-center justify-between gap-3 ${
                isClosed
                  ? 'bg-[#141311] border-[#D6B56D] text-[#E6CF9B]'
                  : isFeatured
                  ? 'bg-[#F8F6F1] border-[#D6B56D] text-[#242424]'
                  : 'bg-white border-[#EAE6DE] text-[#242424]'
              }`}
            >
              <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em]">
                <span className="text-[#D6B56D]" aria-hidden="true">◆</span>
                <span className="font-semibold">{headStatus.primaryLabel}</span>
                <span className="opacity-45" aria-hidden="true">·</span>
                <span className={isClosed ? 'text-white/85' : 'text-[#77736C]'}>
                  {headStatus.secondaryLabel}
                </span>
              </div>
              <span
                className={`text-[11px] uppercase tracking-[0.18em] font-medium ${
                  isClosed ? 'text-[#D6B56D]' : 'text-[#B89552]'
                }`}
              >
                {headStatus.classification} · Taqwa Verified
              </span>
            </div>
          );
        })()}

        {/* Responsive Uncropped Property Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-10">
          <div className="lg:col-span-8 relative aspect-[16/10] bg-[#141311] border border-[#EAE6DE] overflow-hidden">
            <img
              src={images[activeImgIdx] || images[0]}
              alt={`${property.title} — Primary View`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain block cursor-pointer"
              onClick={() => setLightboxOpen(true)}
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open responsive zoom gallery"
              className="px-3.5 py-2 bg-white/95 border border-[#EAE6DE] text-xs font-medium text-[#242424] inline-flex items-center gap-1.5 hover:border-[#D6B56D] cursor-pointer absolute bottom-3 right-3"
            >
              <Expand className="w-3.5 h-3.5 text-[#B89552]" />
              <span>Responsive Zoom ({images.length})</span>
            </button>
          </div>

          <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
            {images.slice(0, 3).map((url, idx) => (
              <button
                key={url + idx}
                type="button"
                onClick={() => setActiveImgIdx(idx)}
                className={`relative aspect-[16/10] bg-[#141311] overflow-hidden border transition-all cursor-pointer ${
                  idx === activeImgIdx
                    ? 'border-[#D6B56D]'
                    : 'border-[#EAE6DE] opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={url}
                  alt={`${property.title} thumbnail ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain block"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Main Detail Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-8">
            <div className="border-b border-[#EAE6DE] pb-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#B89552]">
                  <span>{property.listingPurpose === 'sale' ? 'For Sale' : 'For Rent'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#77736C]">{property.propertyType}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#EAE6DE] hover:border-[#D6B56D] cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        favoriteIds.has(property.id)
                          ? 'fill-[#D6B56D] text-[#D6B56D]'
                          : 'text-[#77736C]'
                      }`}
                    />
                    <span>{favoriteIds.has(property.id) ? 'Saved' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#EAE6DE] hover:border-[#D6B56D] cursor-pointer"
                  >
                    {copiedShare ? (
                      <Check className="w-3.5 h-3.5 text-[#B89552]" />
                    ) : (
                      <Share2 className="w-3.5 h-3.5 text-[#77736C]" />
                    )}
                    <span>{copiedShare ? 'Link Copied' : 'Share'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#242424]">
                  {property.title}
                </h1>
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#242424] tabular-nums whitespace-nowrap">
                  {formatCurrency(property.price, property.currency, property.listingPurpose)}
                </div>
              </div>

              <p className="inline-flex items-center gap-2 text-sm text-[#77736C]">
                <MapPin className="w-4 h-4 text-[#B89552] shrink-0" />
                <span>
                  {property.address}, {property.location}
                </span>
              </p>

              {/* Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                <div className="p-3.5 bg-[#F8F6F1] border border-[#EAE6DE]">
                  <span className="text-[11px] uppercase tracking-wider text-[#77736C] block">
                    Bedrooms
                  </span>
                  <span className="font-mono tabular-nums text-lg font-medium text-[#242424] inline-flex items-center gap-1.5 mt-1">
                    <BedDouble className="w-4 h-4 text-[#B89552]" />
                    {property.bedrooms ?? 0}
                  </span>
                </div>
                <div className="p-3.5 bg-[#F8F6F1] border border-[#EAE6DE]">
                  <span className="text-[11px] uppercase tracking-wider text-[#77736C] block">
                    Bathrooms
                  </span>
                  <span className="font-mono tabular-nums text-lg font-medium text-[#242424] inline-flex items-center gap-1.5 mt-1">
                    <Bath className="w-4 h-4 text-[#B89552]" />
                    {property.bathrooms ?? 0}
                  </span>
                </div>
                <div className="p-3.5 bg-[#F8F6F1] border border-[#EAE6DE]">
                  <span className="text-[11px] uppercase tracking-wider text-[#77736C] block">
                    Floor Area
                  </span>
                  <span className="font-mono tabular-nums text-lg font-medium text-[#242424] inline-flex items-center gap-1.5 mt-1">
                    <Maximize2 className="w-4 h-4 text-[#B89552]" />
                    {(property.floorArea ?? 0).toLocaleString()} sq ft
                  </span>
                </div>
                <div className="p-3.5 bg-[#F8F6F1] border border-[#EAE6DE]">
                  <span className="text-[11px] uppercase tracking-wider text-[#77736C] block">
                    Land Area
                  </span>
                  <span className="font-mono tabular-nums text-lg font-medium text-[#242424] mt-1 block">
                    {(property.landArea ?? 0).toLocaleString()} sq ft
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <h2 className="font-serif text-2xl font-medium text-[#242424]">
                Architectural Overview
              </h2>
              <p className="text-base leading-relaxed text-[#77736C] whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-[#EAE6DE]">
                <h2 className="font-serif text-2xl font-medium text-[#242424]">
                  Features &amp; Amenities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {property.amenities.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-[#242424] py-2 border-b border-[#EAE6DE]/70"
                    >
                      <Check className="w-4 h-4 text-[#B89552] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Live Enclave Map Frame */}
            <ArchitecturalSection3D className="space-y-4 pt-6 border-t border-[#EAE6DE]">
              <LivePropertyMap
                properties={[
                  property,
                  ...filterProperties(properties, {}, false).filter(
                    (p) => p.id !== property.id && p.location === property.location
                  ),
                ]}
                onNavigate={onNavigate}
                title={`Enclave Map · ${property.location}`}
                subtitle={`Exact coordinates (${mapLat.toFixed(4)}, ${mapLng.toFixed(4)}) and nearby approved listings in ${property.location}. Click any marker image to inspect.`}
                showQuickFilters={false}
                heightClassName="h-[380px] sm:h-[420px]"
              />
            </ArchitecturalSection3D>
          </div>

          {/* Right Inquiry & Representative Column */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#F8F6F1] border border-[#EAE6DE] p-6 space-y-5 sticky top-24">
              <div className="space-y-1 border-b border-[#EAE6DE] pb-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#B89552] font-medium">
                  Property Representative
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#242424]">
                  {assignedAgent?.fullName || property.ownerName || 'Taqwa Private Advisory'}
                </h3>
                <p className="text-xs text-[#77736C]">
                  {assignedAgent?.title || 'Verified Owner & Brokerage Desk'}
                </p>
                {property.contactPhone && (
                  <p className="text-xs font-mono tabular-nums text-[#242424] pt-1">
                    {property.contactPhone}
                  </p>
                )}
              </div>

              {property.marketStatus === 'sold' || property.marketStatus === 'rented' ? (
                <div className="bg-[#141311] text-[#E6CF9B] border border-[#D6B56D]/60 p-3.5 text-xs leading-relaxed">
                  This property has been{' '}
                  <strong>{property.marketStatus === 'sold' ? 'SOLD' : 'LEASED'}</strong>. Submit an inquiry below to request comparable off-market residences.
                </div>
              ) : null}

              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <h4 className="font-serif text-lg font-medium text-[#242424]">
                  {property.marketStatus === 'sold' || property.marketStatus === 'rented'
                    ? 'Inquire for Comparable Properties'
                    : 'Request Private Viewing'}
                </h4>

                <div>
                  <label htmlFor="inq-name" className="block text-xs text-[#77736C] mb-1">
                    Full Name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm focus:border-[#D6B56D] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-email" className="block text-xs text-[#77736C] mb-1">
                    Email Address
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm focus:border-[#D6B56D] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-phone" className="block text-xs text-[#77736C] mb-1">
                    Phone Number
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm focus:border-[#D6B56D] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-msg" className="block text-xs text-[#77736C] mb-1">
                    Message
                  </label>
                  <textarea
                    id="inq-msg"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={`I would like to arrange a consultation for ${property.title}.`}
                    className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm focus:border-[#D6B56D] focus:outline-none"
                  />
                </div>

                {inquiryError && (
                  <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">
                    {inquiryError}
                  </p>
                )}

                {inquirySent && (
                  <p role="status" className="text-xs text-[#242424] bg-white border border-[#D6B56D] p-3">
                    Your inquiry has been recorded in our database. An advisor or owner will respond shortly.
                  </p>
                )}

                <GoldenHoverButton
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting ? 'Sending Inquiry...' : 'Send Inquiry'}
                </GoldenHoverButton>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium bg-white border border-[#D6B56D] text-[#242424] hover:bg-[#E6CF9B]/20 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-[#B89552]" />
                    <span>WhatsApp Inquiry</span>
                  </a>
                )}
              </form>
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#EAE6DE]">
            <OrnamentalDivider variant="classical" className="mb-8" />
            <h2 className="font-serif text-3xl font-medium text-[#242424] mb-8">
              Similar Properties
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {similarProperties.map((item) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  isFavorite={favoriteIds.has(item.id)}
                  onToggleFavorite={handleToggleFavorite}
                  onViewDetails={(s) => onNavigate(`/properties/${s}`)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {lightboxOpen && (
        <ImageLightbox
          images={images}
          activeIndex={activeImgIdx}
          title={property.title}
          onClose={() => setLightboxOpen(false)}
          onSelect={setActiveImgIdx}
        />
      )}
    </div>
  );
}
