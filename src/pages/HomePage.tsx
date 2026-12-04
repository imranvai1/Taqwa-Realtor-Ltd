import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Compass,
  Handshake,
  Home,
  KeyRound,
  Landmark,
  Search,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMarketplaceData } from '../contexts/MarketplaceDataContext';
import type { ArchitecturalModelId } from '../types/domain';
import { ALL_PROPERTY_TYPES, filterProperties } from '../utils/propertyLogic';
import { CompanyWordmark } from '../components/brand/TakwaLogo';
import { HeroShowcaseGallery } from '../components/gallery/HeroShowcaseGallery';
import { LivePropertyMap } from '../components/map/LivePropertyMap';
import {
  ArchitecturalCardReveal3D,
  ArchitecturalSection3D,
} from '../components/motion/ArchitecturalReveal3D';
import { AnimatedArtworkBackdrop } from '../components/ornaments/AnimatedArtworkBackdrop';
import { ArchitecturalOrnament } from '../components/ornaments/ArchitecturalOrnament';
import { GoldenFlourish } from '../components/ornaments/GoldenFlourish';
import { GoldenHoverButton } from '../components/ornaments/GoldenHoverButton';
import { OrnamentalDivider } from '../components/ornaments/OrnamentalDivider';
import { OrnamentalHoverCard } from '../components/ornaments/OrnamentalHoverCard';
import { PropertyCard } from '../components/properties/PropertyCard';
import { SearchWaveEffectBox } from '../components/search/SearchWaveEffectBox';
import { ArchitecturalViewport3D } from '../components/three/ArchitecturalViewport3D';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const DESTINATION_PORTALS = [
  {
    title: 'Buy Properties',
    subtitle: 'Freehold villas, architectural penthouses, commercial towers & land parcels.',
    path: '/buy',
    actionLabel: 'Enter Buy Portfolio',
    surface: 'black' as const,
    variant: 'crest' as const,
    icon: Landmark,
  },
  {
    title: 'Rent Properties',
    subtitle: 'Turnkey diplomatic residences, serviced suites & corporate office floors.',
    path: '/rent',
    actionLabel: 'Enter Leasing Portfolio',
    surface: 'white' as const,
    variant: 'blossom' as const,
    icon: KeyRound,
  },
  {
    title: 'Our Properties',
    subtitle: 'Complete moderated marketplace combining residential, commercial & land.',
    path: '/properties',
    actionLabel: 'Browse Full Marketplace',
    surface: 'black' as const,
    variant: 'pillar' as const,
    icon: Building2,
  },
  {
    title: 'Private Services',
    subtitle: 'Buying mandates, strategic selling representation & real estate diligence.',
    path: '/services',
    actionLabel: 'Explore Advisory Services',
    surface: 'ivory' as const,
    variant: 'rosette' as const,
    icon: Compass,
  },
  {
    title: 'About Taqwa',
    subtitle: 'Corporate heritage, distinguished enclaves, advisors & client perspectives.',
    path: '/about',
    actionLabel: 'Read Our Heritage',
    surface: 'black' as const,
    variant: 'pearl-spiral' as const,
    icon: Home,
  },
  {
    title: 'Contact Advisory',
    subtitle: 'Arrange a private viewing, mandate briefing, or landlord consultation.',
    path: '/contact',
    actionLabel: 'Reach Advisory Desk',
    surface: 'white' as const,
    variant: 'stepped' as const,
    icon: Handshake,
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const { firebaseUser } = useAuth();
  const {
    properties,
    banners,
    homepageContent,
    siteSettings,
    favoriteIds,
    toggleFavorite,
  } = useMarketplaceData();

  const [searchLocation, setSearchLocation] = useState('');
  const [searchPurpose, setSearchPurpose] = useState<'all' | 'sale' | 'rent'>('all');
  const [searchType, setSearchType] = useState('all');
  const [searchMinPrice, setSearchMinPrice] = useState('');
  const [searchMaxPrice, setSearchMaxPrice] = useState('');
  const [searchBeds, setSearchBeds] = useState('');

  const [showcaseModel, setShowcaseModel] = useState<ArchitecturalModelId>('villa');

  const heroBlock = homepageContent.find((b) => b.key === 'hero');

  const approvedProperties = filterProperties(properties, {}, false);
  const featuredList = approvedProperties.filter((p) => p.featured).slice(0, 3);
  const displayedFeatured =
    featuredList.length > 0 ? featuredList : approvedProperties.slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchLocation.trim()) params.set('location', searchLocation.trim());
    if (searchType !== 'all') params.set('type', searchType);
    if (searchMinPrice) params.set('minPrice', searchMinPrice);
    if (searchMaxPrice) params.set('maxPrice', searchMaxPrice);
    if (searchBeds) params.set('bedrooms', searchBeds);

    const baseRoute =
      searchPurpose === 'sale'
        ? '/buy'
        : searchPurpose === 'rent'
        ? '/rent'
        : '/properties';
    const qs = params.toString();
    onNavigate(qs ? `${baseRoute}?${qs}` : baseRoute);
  };

  const handleFavoriteClick = async (propertyId: string) => {
    try {
      await toggleFavorite(propertyId);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        onNavigate('/auth');
      }
    }
  };

  return (
    <div className="bg-white text-[#242424]">
      {/* SECTION 1: HERO WITH PHOTOREALISTIC 3D ARCHITECTURAL BUILDING STAGE */}
      <section className="relative bg-[#F8F6F1] border-b border-[#EAE6DE] overflow-hidden">
        <AnimatedArtworkBackdrop tone="black" density="hero" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-10 sm:pb-14 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6 py-2">
              <div className="w-52">
                <GoldenFlourish pattern="classical-arch-crown" tone="black" active />
              </div>

              <div className="space-y-4">
                <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#B89552]">
                  <CompanyWordmark name={siteSettings.companyName || 'Taqwa Realtor Homes Ltd.'} />
                </p>
                <h1
                  className="font-serif text-[clamp(2.35rem,4vw,3.65rem)] font-medium leading-[1.08] text-[#242424]"
                  style={{ textWrap: 'balance' }}
                >
                  {heroBlock?.title || 'Find a Place Where Life Feels Extraordinary.'}
                </h1>
                <p className="text-base sm:text-lg leading-relaxed text-[#77736C] max-w-xl">
                  {heroBlock?.subtitle ||
                    'Discover exceptional properties, thoughtfully selected for the way you want to live.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <GoldenHoverButton
                  variant="primary"
                  onClick={() => onNavigate('/properties')}
                >
                  <span>Explore Our Properties</span>
                  <ArrowRight className="w-4 h-4 text-[#D6B56D]" />
                </GoldenHoverButton>
                <GoldenHoverButton
                  variant="outline"
                  onClick={() =>
                    onNavigate(firebaseUser ? '/dashboard?tab=add' : '/auth?mode=register')
                  }
                >
                  List Your Property
                </GoldenHoverButton>
              </div>
            </div>

            {/* Continuously Randomizing Curated Showcase Gallery (Uncropped 16:9 Studio Frame, Active View Preserved) */}
            <div className="lg:col-span-7 relative border border-[#1C1C1C]/20 bg-[#161616]">
              <HeroShowcaseGallery banners={banners} properties={approvedProperties} />
              <ArchitecturalOrnament tone="gold" preset="gallery" active />
            </div>
          </div>

          {/* Search Panel Routing Directly to Buy / Rent / All Properties */}
          <SearchWaveEffectBox className="mt-10 bg-white border border-[#EAE6DE] shadow-[0_14px_38px_-22px_rgba(22,22,22,0.18)]">
            <form
              onSubmit={handleHeroSearch}
              aria-label="Property Search Panel"
              className="p-5 sm:p-6 pb-8 sm:pb-9"
            >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
              <div className="sm:col-span-2 lg:col-span-3">
                <label
                  htmlFor="hero-search-location"
                  className="block text-[11px] font-medium tracking-wider uppercase text-[#77736C] mb-1.5"
                >
                  Location
                </label>
                <input
                  id="hero-search-location"
                  type="text"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  placeholder="Gulshan, Banani, Baridhara..."
                  className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="hero-search-purpose"
                  className="block text-[11px] font-medium tracking-wider uppercase text-[#77736C] mb-1.5"
                >
                  Destination
                </label>
                <select
                  id="hero-search-purpose"
                  value={searchPurpose}
                  onChange={(e) => setSearchPurpose(e.target.value as 'all' | 'sale' | 'rent')}
                  className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:bg-white focus:outline-none"
                >
                  <option value="all">Our Properties (All)</option>
                  <option value="sale">Buy</option>
                  <option value="rent">Rent</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="hero-search-type"
                  className="block text-[11px] font-medium tracking-wider uppercase text-[#77736C] mb-1.5"
                >
                  Property Type
                </label>
                <select
                  id="hero-search-type"
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                  className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:bg-white focus:outline-none"
                >
                  <option value="all">All Types</option>
                  {ALL_PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-1">
                <label
                  htmlFor="hero-search-minprice"
                  className="block text-[11px] font-medium tracking-wider uppercase text-[#77736C] mb-1.5"
                >
                  Min Price
                </label>
                <input
                  id="hero-search-minprice"
                  type="number"
                  min={0}
                  value={searchMinPrice}
                  onChange={(e) => setSearchMinPrice(e.target.value)}
                  placeholder="Any"
                  className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm font-mono tabular-nums text-[#242424] focus:border-[#1C1C1C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="lg:col-span-1">
                <label
                  htmlFor="hero-search-maxprice"
                  className="block text-[11px] font-medium tracking-wider uppercase text-[#77736C] mb-1.5"
                >
                  Max Price
                </label>
                <input
                  id="hero-search-maxprice"
                  type="number"
                  min={0}
                  value={searchMaxPrice}
                  onChange={(e) => setSearchMaxPrice(e.target.value)}
                  placeholder="Any"
                  className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm font-mono tabular-nums text-[#242424] focus:border-[#1C1C1C] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="lg:col-span-1">
                <label
                  htmlFor="hero-search-beds"
                  className="block text-[11px] font-medium tracking-wider uppercase text-[#77736C] mb-1.5"
                >
                  Beds
                </label>
                <select
                  id="hero-search-beds"
                  value={searchBeds}
                  onChange={(e) => setSearchBeds(e.target.value)}
                  className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-2.5 py-2.5 text-sm font-mono tabular-nums text-[#242424] focus:border-[#1C1C1C] focus:bg-white focus:outline-none"
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-2">
                <button
                  type="submit"
                  aria-label="Search matching properties"
                  className="w-full px-5 py-2.5 bg-[#161616] text-white text-sm font-medium hover:bg-[#242424] border border-[#161616] hover:border-[#D6B56D] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4 text-[#D6B56D]" />
                  <span>Search</span>
                </button>
              </div>
              </div>
            </form>
          </SearchWaveEffectBox>
        </div>
      </section>

      {/* SECTION 2: DEDICATED PAGES DIRECTORY (BLACK CARDS -> GOLD ORNAMENTS | WHITE CARDS -> BLACK ORNAMENTS) */}
      <section className="relative overflow-hidden py-14 sm:py-20 bg-white border-b border-[#EAE6DE]">
        <AnimatedArtworkBackdrop tone="black" density="subtle" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B89552]">
              Dedicated Destinations
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#242424]">
              Navigate <CompanyWordmark name="Taqwa Realtor Homes Ltd." />
            </h2>
            <p className="text-sm sm:text-base text-[#77736C]">
              Every portfolio, advisory practice, and client desk has its own dedicated page. Hover any card to unveil its signature ornamental scrollwork.
            </p>
            <OrnamentalDivider variant="lotus" tone="black" className="pt-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {DESTINATION_PORTALS.map((portal, portalIdx) => {
              const Icon = portal.icon;
              const isBlack = portal.surface === 'black';
              return (
                <ArchitecturalCardReveal3D key={portal.path} index={portalIdx} className="h-full">
                  <OrnamentalHoverCard
                    surface={portal.surface}
                    variant={portal.variant}
                    className="p-8 cursor-pointer h-full"
                    onClick={() => onNavigate(portal.path)}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(portal.path);
                      }}
                      className="w-full h-full text-left flex flex-col justify-between gap-8 cursor-pointer"
                    >
                      <div className="space-y-4">
                        <Icon
                          className={`w-6 h-6 ${
                            isBlack ? 'text-[#D6B56D]' : 'text-[#1C1C1C]'
                          }`}
                        />
                        <div>
                          <h3
                            className={`font-serif text-2xl font-semibold ${
                              isBlack ? 'text-white' : 'text-[#242424]'
                            }`}
                          >
                            {portal.title}
                          </h3>
                          <p
                            className={`text-sm leading-relaxed mt-2 ${
                              isBlack ? 'text-white/75' : 'text-[#77736C]'
                            }`}
                          >
                            {portal.subtitle}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider ${
                          isBlack ? 'text-[#E6CF9B]' : 'text-[#1C1C1C]'
                        }`}
                      >
                        <span>{portal.actionLabel}</span>
                        <ArrowRight
                          className={`w-3.5 h-3.5 ${
                            isBlack ? 'text-[#D6B56D]' : 'text-[#1C1C1C]'
                          }`}
                        />
                      </div>
                    </button>
                  </OrnamentalHoverCard>
                </ArchitecturalCardReveal3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE 3D ARCHITECTURAL BUILDING SHOWCASE (PHOTOREALISTIC CGI REFERENCES) */}
      <section className="relative overflow-hidden py-14 sm:py-20 bg-[#F8F6F1] border-b border-[#EAE6DE]">
        <AnimatedArtworkBackdrop tone="black" density="editorial" />
        <ArchitecturalSection3D className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B89552]">
                Architectural Reference Study
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#242424]">
                3D Building Visualizations
              </h2>
              <p className="text-sm sm:text-base text-[#77736C]">
                Switch between four photorealistic architectural building designs and explore facade perspectives with responsive parallax depth.
              </p>
            </div>
            <GoldenHoverButton variant="outline" onClick={() => onNavigate('/buy')}>
              View Sale Acquisitions
            </GoldenHoverButton>
          </div>

          <div className="relative border border-[#2E2B26] bg-[#161616]">
            <ArchitecturalViewport3D
              modelId={showcaseModel}
              onModelChange={setShowcaseModel}
              showModelSwitcher
            />
            <ArchitecturalOrnament tone="gold" preset="botanical" active />
          </div>
        </ArchitecturalSection3D>
      </section>

      {/* SECTION 4: LIVE INTERACTIVE PROPERTY MAP & DISTRICT AVAILABILITY RADAR */}
      <section className="py-20 bg-white border-b border-[#EAE6DE]">
        <ArchitecturalSection3D className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LivePropertyMap
            properties={approvedProperties}
            onNavigate={onNavigate}
          />
        </ArchitecturalSection3D>
      </section>

      {/* SECTION 5: CURATED SIGNATURE TRIO */}
      <section className="py-20 bg-[#F8F6F1]">
        <ArchitecturalSection3D className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B89552]">
                Selected Estates
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#242424]">
                Signature Preview
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/properties')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#242424] hover:text-[#B89552] border-b border-[#1C1C1C] pb-1 cursor-pointer self-start sm:self-auto"
            >
              <span>Browse All Properties ({approvedProperties.length})</span>
              <ArrowRight className="w-4 h-4 text-[#1C1C1C]" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {displayedFeatured.map((property, index) => (
              <ArchitecturalCardReveal3D key={property.id} index={index} className="h-full">
                <PropertyCard
                  property={property}
                  surface={index === 1 ? 'black' : 'white'}
                  variant={index === 0 ? 'bouquet' : index === 1 ? 'blossom' : 'rosette'}
                  isFavorite={favoriteIds.has(property.id)}
                  onToggleFavorite={handleFavoriteClick}
                  onViewDetails={(slug) => onNavigate(`/properties/${slug}`)}
                />
              </ArchitecturalCardReveal3D>
            ))}
          </div>
        </ArchitecturalSection3D>
      </section>
    </div>
  );
}
