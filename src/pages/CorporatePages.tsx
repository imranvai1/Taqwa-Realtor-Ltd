import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMarketplaceData } from '../contexts/MarketplaceDataContext';
import { resolveAssetUrl } from '../utils/assetHelper';
import { submitInquiry } from '../services/firestoreService';
import { buildWhatsAppUrl, filterProperties } from '../utils/propertyLogic';
import { CompanyWordmark } from '../components/brand/TakwaLogo';
import { ArchitecturalCardReveal3D } from '../components/motion/ArchitecturalReveal3D';
import { AnimatedArtworkBackdrop } from '../components/ornaments/AnimatedArtworkBackdrop';
import { ArchitecturalOrnament } from '../components/ornaments/ArchitecturalOrnament';
import { GoldenHoverButton } from '../components/ornaments/GoldenHoverButton';
import { OrnamentalDivider } from '../components/ornaments/OrnamentalDivider';
import { OrnamentalHoverCard } from '../components/ornaments/OrnamentalHoverCard';

export function AboutPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { agents, locations, testimonials, properties, homepageContent } =
    useMarketplaceData();
  const introBlock = homepageContent.find((b) => b.key === 'company-intro');
  const approvedCount = filterProperties(properties, {}, false).length;

  return (
    <div className="relative overflow-hidden bg-white py-12 sm:py-16">
      <AnimatedArtworkBackdrop tone="black" density="subtle" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
        {/* Heritage & Atelier Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B89552]">
              About <CompanyWordmark name="Taqwa Realtor Homes Ltd." />
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#242424] leading-tight">
              {introBlock?.title || 'A Standard of Quiet Architectural Excellence'}
            </h1>
            <p className="text-base leading-relaxed text-[#77736C]">
              {introBlock?.subtitle ||
                'Taqwa Realtor Homes Ltd. operates as an international-caliber real estate company and multi-user property marketplace, uniting private estate brokerage, verified owner listings, and commercial advisory under one transparent platform.'}
            </p>
            <p className="text-base leading-relaxed text-[#77736C]">
              {introBlock?.body ||
                'Every residence, office floor, retail flagship, and land parcel submitted to our marketplace is reviewed by our advisory desk before public release, ensuring authentic photography, clear documentation, and reliable client representation.'}
            </p>

            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-[#EAE6DE]">
              <div>
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#242424] tabular-nums">
                  {approvedCount}
                </div>
                <div className="text-xs text-[#77736C] mt-1">Verified Listings</div>
              </div>
              <div>
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#242424] tabular-nums">
                  12
                </div>
                <div className="text-xs text-[#77736C] mt-1">Property Typologies</div>
              </div>
              <div>
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#242424] tabular-nums">
                  100%
                </div>
                <div className="text-xs text-[#77736C] mt-1">Moderated Quality</div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <GoldenHoverButton variant="primary" onClick={() => onNavigate('/properties')}>
                Explore Curated Portfolio
              </GoldenHoverButton>
              <GoldenHoverButton variant="outline" onClick={() => onNavigate('/contact')}>
                Contact Our Desk
              </GoldenHoverButton>
            </div>
          </div>

          <div className="lg:col-span-6 relative border border-[#EAE6DE] bg-[#F4F1EA] overflow-hidden">
            <img
              src={resolveAssetUrl('./assets/images/architectural_atelier_about_1794701588911.jpg')}
              alt="Taqwa Realtor Homes Ltd. Advisory Office"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-contain block"
            />
            <ArchitecturalOrnament tone="black" active />
          </div>
        </div>

        <OrnamentalDivider variant="imperial" tone="black" />

        {/* Distinguished Enclaves & Locations (Dedicated to About Us) */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B89552]">
              Distinguished Districts
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#242424]">
              Premier Enclaves We Serve
            </h2>
            <p className="text-sm text-[#77736C]">
              Select any district to view verified sale and rental holdings in that location.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {locations
              .filter((loc) => loc.active)
              .map((loc, idx) => (
                <ArchitecturalCardReveal3D key={loc.id} index={idx} className="h-full">
                  <OrnamentalHoverCard
                    surface={idx % 2 === 1 ? 'black' : 'white'}
                    variant={idx % 2 === 1 ? 'crest' : 'classical'}
                    className="overflow-hidden cursor-pointer h-full"
                    onClick={() =>
                      onNavigate(`/properties?location=${encodeURIComponent(loc.name)}`)
                    }
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(`/properties?location=${encodeURIComponent(loc.name)}`);
                      }}
                      className="w-full text-left block cursor-pointer"
                    >
                      <div className={`aspect-[16/10] overflow-hidden ${idx % 2 === 1 ? 'bg-[#12110F]' : 'bg-[#F4F1EA]'}`}>
                        {loc.imageUrl && (
                          <img
                            src={resolveAssetUrl(loc.imageUrl)}
                            alt={loc.name}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-contain block transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        )}
                      </div>
                      <div className="p-5 space-y-1.5">
                        <p
                          className={`text-[11px] uppercase tracking-wider ${
                            idx % 2 === 1 ? 'text-[#D6B56D]' : 'text-[#B89552]'
                          }`}
                        >
                          {loc.region || 'Featured Enclave'}
                        </p>
                        <h3
                          className={`font-serif text-xl font-semibold ${
                            idx % 2 === 1 ? 'text-white' : 'text-[#242424]'
                          }`}
                        >
                          {loc.name}
                        </h3>
                        <p
                          className={`text-xs line-clamp-2 ${
                            idx % 2 === 1 ? 'text-white/70' : 'text-[#77736C]'
                          }`}
                        >
                          {loc.description}
                        </p>
                      </div>
                    </button>
                  </OrnamentalHoverCard>
                </ArchitecturalCardReveal3D>
              ))}
          </div>
        </div>

        <OrnamentalDivider variant="botanical" tone="black" />

        {/* Advisory Leadership */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B89552]">
              Advisory Leadership
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#242424]">
              Company Real Estate Advisors
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {agents
              .filter((a) => a.active)
              .map((agent, idx) => (
                <OrnamentalHoverCard
                  key={agent.id}
                  surface={idx === 1 ? 'black' : 'white'}
                  variant={idx === 0 ? 'classical' : idx === 1 ? 'pillar' : 'medallion'}
                  className="p-6 space-y-4"
                >
                  <div className={`aspect-[16/10] border overflow-hidden ${idx === 1 ? 'bg-[#12110F] border-[#2E2B26]' : 'bg-[#F4F1EA] border-[#EAE6DE]'}`}>
                    {agent.avatarUrl && (
                      <img
                        src={resolveAssetUrl(agent.avatarUrl)}
                        alt={agent.fullName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain block"
                      />
                    )}
                  </div>
                  <div>
                    <h3
                      className={`font-serif text-xl font-semibold ${
                        idx === 1 ? 'text-white' : 'text-[#242424]'
                      }`}
                    >
                      {agent.fullName}
                    </h3>
                    <p
                      className={`text-xs font-medium mt-0.5 ${
                        idx === 1 ? 'text-[#D6B56D]' : 'text-[#B89552]'
                      }`}
                    >
                      {agent.title}
                    </p>
                    <p
                      className={`text-xs mt-2 ${
                        idx === 1 ? 'text-white/70' : 'text-[#77736C]'
                      }`}
                    >
                      {agent.specialization}
                    </p>
                  </div>
                </OrnamentalHoverCard>
              ))}
          </div>
        </div>

        {/* Client Perspectives / Testimonials */}
        {testimonials.length > 0 && (
          <div className="space-y-8 pt-4">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#B89552]">
                Client Perspectives
              </p>
              <h2 className="font-serif text-3xl font-medium text-[#242424]">
                Trusted by Discerning Principals
              </h2>
              <p className="text-xs text-[#77736C]">
                {testimonials.some((t) => t.isDemo)
                  ? 'Entries labeled Demonstration Content are placeholder previews editable from the Super Admin Dashboard.'
                  : 'Verified client reviews managed by Taqwa Realtor Homes Ltd.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, idx) => (
                <OrnamentalHoverCard
                  key={t.id}
                  surface={idx % 2 === 1 ? 'black' : 'ivory'}
                  variant={idx % 2 === 1 ? 'circular' : 'botanical'}
                  className="p-7 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {t.isDemo && (
                      <span
                        className={`text-[11px] uppercase tracking-wider font-medium block ${
                          idx % 2 === 1 ? 'text-[#D6B56D]' : 'text-[#1C1C1C]'
                        }`}
                      >
                        Demonstration Content
                      </span>
                    )}
                    <p
                      className={`font-serif text-lg italic leading-relaxed ${
                        idx % 2 === 1 ? 'text-white' : 'text-[#242424]'
                      }`}
                    >
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <div
                    className={`pt-5 mt-5 border-t ${
                      idx % 2 === 1 ? 'border-[#2E2B26]' : 'border-[#EAE6DE]'
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        idx % 2 === 1 ? 'text-white' : 'text-[#242424]'
                      }`}
                    >
                      {t.authorName}
                    </p>
                    <p
                      className={`text-xs ${
                        idx % 2 === 1 ? 'text-white/65' : 'text-[#77736C]'
                      }`}
                    >
                      {[t.authorRole, t.organization].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </OrnamentalHoverCard>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ServicesPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const pillars = [
    {
      title: 'Property Buying Assistance',
      desc: 'Bespoke buyer mandates, private off-market introductions, architectural inspections, and closing representation.',
      variant: 'crest' as const,
      surface: 'black' as const,
    },
    {
      title: 'Property Selling & Marketplace Representation',
      desc: 'Verified owner onboarding, editorial listing curation, and direct lead routing to qualified principals.',
      variant: 'botanical' as const,
      surface: 'white' as const,
    },
    {
      title: 'Corporate & Executive Rental Solutions',
      desc: 'Turnkey residence and Grade-A office leasing structured for diplomatic staff and enterprise relocations.',
      variant: 'iris' as const,
      surface: 'black' as const,
    },
    {
      title: 'Investment Opportunities & Land Advisory',
      desc: 'Strategic commercial assets, warehouses, and serviced development plots evaluated for long-term appreciation.',
      variant: 'bouquet' as const,
      surface: 'ivory' as const,
    },
    {
      title: 'Property Consultation & Diligence',
      desc: 'Title verification, zoning review, and comparative valuation led by experienced real estate specialists.',
      variant: 'medallion' as const,
      surface: 'black' as const,
    },
    {
      title: 'Real Estate Advisory',
      desc: 'Portfolio-wide structuring and multi-generational asset stewardship tailored to private family offices.',
      variant: 'classical' as const,
      surface: 'white' as const,
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Discover Properties',
      body: 'Filter verified residential villas, penthouses, commercial towers, and land parcels by exact budget, location, and architectural specifications.',
      surface: 'white' as const,
      variant: 'classical' as const,
    },
    {
      step: '02',
      title: 'Connect With Owners or Agents',
      body: 'Submit private inquiries directly to verified property owners or dedicated Taqwa advisors with instant dashboard and WhatsApp routing.',
      surface: 'black' as const,
      variant: 'crest' as const,
    },
    {
      step: '03',
      title: 'Find Your Perfect Property',
      body: 'Schedule private viewings, review title documentation with our advisory desk, and finalize your acquisition or lease with confidence.',
      surface: 'white' as const,
      variant: 'botanical' as const,
    },
  ];

  return (
    <div className="relative overflow-hidden bg-white py-12 sm:py-16">
      <AnimatedArtworkBackdrop tone="black" density="subtle" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B89552] font-medium">
            Our Services
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#242424]">
            Comprehensive Real Estate Advisory
          </h1>
          <p className="text-base text-[#77736C]">
            From individual residence acquisitions to institutional commercial mandates, Taqwa Realtor Homes Ltd. delivers disciplined execution at every stage.
          </p>
        </div>

        <OrnamentalDivider variant="botanical" tone="black" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((p, idx) => {
            const isBlack = p.surface === 'black';
            return (
              <ArchitecturalCardReveal3D key={p.title} index={idx} className="h-full">
                <OrnamentalHoverCard
                  surface={p.surface}
                  variant={p.variant}
                  className="p-8 space-y-3 h-full"
                >
                  <span
                    className={`font-mono text-xs ${
                      isBlack ? 'text-[#D6B56D]' : 'text-[#1C1C1C]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <h2
                    className={`font-serif text-2xl font-semibold ${
                      isBlack ? 'text-white' : 'text-[#242424]'
                    }`}
                  >
                    {p.title}
                  </h2>
                  <p
                    className={`text-sm leading-relaxed ${
                      isBlack ? 'text-white/75' : 'text-[#77736C]'
                    }`}
                  >
                    {p.desc}
                  </p>
                </OrnamentalHoverCard>
              </ArchitecturalCardReveal3D>
            );
          })}
        </div>

        {/* How It Works */}
        <div className="space-y-8 pt-4">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B89552]">
              Seamless Acquisition
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#242424]">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {steps.map((item) => {
              const isBlack = item.surface === 'black';
              return (
                <OrnamentalHoverCard
                  key={item.step}
                  surface={item.surface}
                  variant={item.variant}
                  className="p-8 space-y-4"
                >
                  <span
                    className={`font-serif text-3xl font-medium block ${
                      isBlack ? 'text-[#D6B56D]' : 'text-[#1C1C1C]'
                    }`}
                  >
                    {item.step}.
                  </span>
                  <h3
                    className={`font-serif text-2xl font-semibold ${
                      isBlack ? 'text-white' : 'text-[#242424]'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      isBlack ? 'text-white/75' : 'text-[#77736C]'
                    }`}
                  >
                    {item.body}
                  </p>
                </OrnamentalHoverCard>
              );
            })}
          </div>
        </div>

        {/* Black & Gold Mandate Callout Band */}
        <div className="relative overflow-hidden bg-[#161616] text-white border border-[#2E2B26] p-7 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <AnimatedArtworkBackdrop tone="gold" density="subtle" />
          <div className="relative z-10">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D6B56D] mb-1">
              Private Consultation
            </p>
            <h2 className="font-serif text-2xl text-white">
              Ready to Discuss a Property Mandate?
            </h2>
            <p className="text-sm text-white/70 mt-1">
              Connect with our advisory team or list your property directly on the marketplace.
            </p>
          </div>
          <div className="relative z-10">
            <GoldenHoverButton variant="ivory" onClick={() => onNavigate('/contact')}>
              Schedule Consultation
            </GoldenHoverButton>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { firebaseUser, profile } = useAuth();
  const { siteSettings } = useMarketplaceData();

  const [name, setName] = useState(profile?.fullName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [inquiryType, setInquiryType] = useState<'company' | 'consultation'>('company');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const whatsappUrl = siteSettings.whatsappNumber
    ? buildWhatsAppUrl(
        siteSettings.whatsappNumber,
        'Hello Taqwa Realtor Homes Ltd., I would like to speak with your advisory team.'
      )
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await submitInquiry({
        senderId: firebaseUser?.uid,
        senderName: name,
        senderEmail: email,
        senderPhone: phone || undefined,
        message,
        inquiryType,
      });
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative overflow-hidden bg-white py-12 sm:py-16">
      <AnimatedArtworkBackdrop tone="black" density="subtle" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B89552] font-medium">
              Contact Our Team
            </p>
            <h1 className="font-serif text-4xl font-medium text-[#242424]">
              Private Advisory Desk
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#77736C]">
              Reach <CompanyWordmark name={siteSettings.companyName || 'Taqwa Realtor Homes Ltd.'} /> regarding property acquisitions, landlord onboarding, corporate leasing, or architectural consultations.
            </p>

            {/* Black box -> Golden ornamental design */}
            <OrnamentalHoverCard surface="black" variant="crest" className="p-7 space-y-4 text-sm">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#D6B56D] block">
                  Company
                </span>
                <span className="font-medium text-white">
                  <CompanyWordmark
                    name={siteSettings.companyName || 'Taqwa Realtor Homes Ltd.'}
                    ltdClassName="text-[#D6B56D]"
                  />
                </span>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-[#D6B56D] block">
                  Official Email
                </span>
                <span className="text-white/85">
                  {siteSettings.email || 'Configurable by Owner in Admin → Website Settings'}
                </span>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-[#D6B56D] block">
                  Telephone
                </span>
                <span className="font-mono tabular-nums text-white/85">
                  {siteSettings.phone || 'Configurable by Owner in Admin → Website Settings'}
                </span>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-[#D6B56D] block">
                  Office Address
                </span>
                <span className="text-white/85">
                  {siteSettings.officeAddress || 'Configurable by Owner in Admin → Website Settings'}
                </span>
              </div>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-sm font-medium text-[#161616] border border-[#D6B56D] hover:bg-[#E6CF9B]"
                >
                  <MessageSquare className="w-4 h-4 text-[#161616]" />
                  <span>Message on WhatsApp</span>
                </a>
              )}
            </OrnamentalHoverCard>
          </div>

          {/* White / Ivory form box framed in black architectural ornament */}
          <div className="lg:col-span-7 relative bg-[#F8F6F1] border border-[#EAE6DE] p-7 sm:p-10">
            <ArchitecturalOrnament tone="black" active />
            <h2 className="font-serif text-2xl font-medium text-[#242424] mb-6 relative z-10">
              Send a Direct Inquiry
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-name" className="block text-xs text-[#77736C] mb-1">
                    Full Name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-xs text-[#77736C] mb-1">
                    Email Address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="c-phone" className="block text-xs text-[#77736C] mb-1">
                    Phone Number
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="c-type" className="block text-xs text-[#77736C] mb-1">
                    Inquiry Subject
                  </label>
                  <select
                    id="c-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value as 'company' | 'consultation')}
                    className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm"
                  >
                    <option value="company">General Company Inquiry</option>
                    <option value="consultation">Real Estate Consultation</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="c-msg" className="block text-xs text-[#77736C] mb-1">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-white border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                  {error}
                </p>
              )}
              {sent && (
                <p role="status" className="text-xs text-[#242424] bg-white border border-[#1C1C1C] p-3">
                  Thank you. Your inquiry has been logged in our system and routed to our advisory desk.
                </p>
              )}

              <GoldenHoverButton type="submit" variant="primary" disabled={sending}>
                {sending ? 'Submitting...' : 'Submit Inquiry'}
              </GoldenHoverButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  return (
    <div className="bg-white py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[#B89552] font-medium">
          <CompanyWordmark name="Taqwa Realtor Homes Ltd." />
        </p>
        <h1 className="font-serif text-4xl font-medium text-[#242424]">
          {type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        <OrnamentalDivider variant="classical" tone="black" />
        {type === 'privacy' ? (
          <div className="space-y-4 text-sm leading-relaxed text-[#77736C]">
            <p>
              Taqwa Realtor Homes Ltd. protects personal identification information including email addresses, phone numbers, and inquiry communications using authenticated role-based database rules.
            </p>
            <p>
              Public visitors may browse approved property listings without registration. Registered users retain full control over their submitted property listings and saved favorites.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm leading-relaxed text-[#77736C]">
            <p>
              All property listings submitted by external owners or agents enter a mandatory moderation queue and become publicly visible only after verification and approval by authorized Taqwa Realtor Homes Ltd. administrators.
            </p>
            <p>
              Users may only edit or delete listings they own unless holding verified company administrative authority.
            </p>
            <p>
              Interactive maps and location visualizations on this website are powered in part by Google Maps Platform. By using interactive mapping features, you agree to be bound by{' '}
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noreferrer"
                className="underline text-[#242424] hover:text-[#B89552]"
              >
                Google&rsquo;s Terms of Service
              </a>{' '}
              and the{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noreferrer"
                className="underline text-[#242424] hover:text-[#B89552]"
              >
                Google Privacy Policy
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
