import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Landmark,
  LayoutGrid,
  Map as MapIcon,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMarketplaceData } from '../contexts/MarketplaceDataContext';
import type { PropertyFilters } from '../types/domain';
import {
  ALL_PROPERTY_TYPES,
  filterProperties,
  paginateItems,
  sortProperties,
} from '../utils/propertyLogic';
import { LivePropertyMap } from '../components/map/LivePropertyMap';
import {
  ArchitecturalCardReveal3D,
  ArchitecturalTabPanel3D,
} from '../components/motion/ArchitecturalReveal3D';
import { AnimatedArtworkBackdrop } from '../components/ornaments/AnimatedArtworkBackdrop';
import { GoldenHoverButton } from '../components/ornaments/GoldenHoverButton';
import { OrnamentalDivider } from '../components/ornaments/OrnamentalDivider';
import { OrnamentalHoverCard } from '../components/ornaments/OrnamentalHoverCard';
import { PropertyCard } from '../components/properties/PropertyCard';
import { SearchWaveEffectBox } from '../components/search/SearchWaveEffectBox';

interface BuyPageProps {
  queryString: string;
  onNavigate: (path: string) => void;
}

export function BuyPage({ queryString, onNavigate }: BuyPageProps) {
  const { firebaseUser } = useAuth();
  const { properties, locations, favoriteIds, toggleFavorite, loading } =
    useMarketplaceData();

  const initialFilters = useMemo<PropertyFilters>(() => {
    const params = new URLSearchParams(queryString);
    return {
      keyword: params.get('keyword') || '',
      location: params.get('location') || '',
      listingPurpose: 'sale',
      propertyType: params.get('type') || 'all',
      minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : '',
      maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : '',
      bedrooms: params.get('bedrooms') ? Number(params.get('bedrooms')) : '',
      sortBy: 'newest',
    };
  }, [queryString]);

  const [filters, setFilters] = useState<PropertyFilters>(initialFilters);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'map' | 'split'>('grid');

  useEffect(() => {
    setFilters(initialFilters);
    setPage(1);
  }, [initialFilters]);

  const saleProperties = useMemo(() => {
    const matched = filterProperties(
      properties,
      { ...filters, listingPurpose: 'sale' },
      false
    );
    return sortProperties(matched, filters.sortBy || 'newest', filters.keyword || '');
  }, [properties, filters]);

  const paginated = useMemo(
    () => paginateItems(saleProperties, page, 9),
    [saleProperties, page]
  );

  const resetFilters = () => {
    setFilters({
      keyword: '',
      location: '',
      listingPurpose: 'sale',
      propertyType: 'all',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      sortBy: 'newest',
    });
    setPage(1);
    onNavigate('/buy');
  };

  const handleFavorite = async (propertyId: string) => {
    try {
      await toggleFavorite(propertyId);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        onNavigate('/auth');
      }
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Dedicated Black & Gold Acquisition Hero */}
      <section className="relative overflow-hidden bg-[#161616] text-white border-b border-[#2E2B26] py-12 sm:py-16">
        <AnimatedArtworkBackdrop tone="gold" density="hero" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#D6B56D]">
                Private Acquisitions &amp; Sales
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-medium text-white leading-tight">
                Acquire Exceptional Properties
              </h1>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Dedicated portfolio of freehold villas, architectural residences, skyline penthouses, commercial towers, and verified development plots offered for outright purchase.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <GoldenHoverButton
                variant="ivory"
                onClick={() =>
                  onNavigate(firebaseUser ? '/dashboard?tab=add' : '/auth?mode=register')
                }
              >
                <span>Sell Your Property</span>
                <ArrowRight className="w-4 h-4 text-[#161616]" />
              </GoldenHoverButton>
              <button
                type="button"
                onClick={() => onNavigate('/rent')}
                className="px-5 py-3 text-sm font-medium border border-[#D6B56D]/50 text-[#E6CF9B] hover:border-[#D6B56D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Switch to Rentals
              </button>
            </div>
          </div>

          <OrnamentalDivider variant="imperial" tone="gold" />

          {/* Black boxes with Golden ornamental designs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <OrnamentalHoverCard
              surface="black"
              variant="crest"
              className="p-7 cursor-pointer"
              onClick={() => {
                setFilters((f) => ({ ...f, propertyType: 'Villas' }));
                setPage(1);
              }}
            >
              <div className="space-y-3">
                <Landmark className="w-6 h-6 text-[#D6B56D]" />
                <h2 className="font-serif text-xl font-semibold text-white">
                  Freehold Villas &amp; Mansions
                </h2>
                <p className="text-xs leading-relaxed text-white/70">
                  Architectural private estates with landscaped courtyards and verified freehold documentation.
                </p>
              </div>
            </OrnamentalHoverCard>

            <OrnamentalHoverCard
              surface="black"
              variant="pillar"
              className="p-7 cursor-pointer"
              onClick={() => {
                setFilters((f) => ({ ...f, propertyType: 'Commercial Buildings' }));
                setPage(1);
              }}
            >
              <div className="space-y-3">
                <Building2 className="w-6 h-6 text-[#D6B56D]" />
                <h2 className="font-serif text-xl font-semibold text-white">
                  Commercial &amp; Mixed-Use
                </h2>
                <p className="text-xs leading-relaxed text-white/70">
                  Institutional headquarters, corporate floors, and prime retail flagships engineered for long-term yield.
                </p>
              </div>
            </OrnamentalHoverCard>

            <OrnamentalHoverCard
              surface="black"
              variant="medallion"
              className="p-7 cursor-pointer"
              onClick={() => {
                setFilters((f) => ({ ...f, propertyType: 'Residential Plots' }));
                setPage(1);
              }}
            >
              <div className="space-y-3">
                <MapPin className="w-6 h-6 text-[#D6B56D]" />
                <h2 className="font-serif text-xl font-semibold text-white">
                  Prime Land &amp; Parcels
                </h2>
                <p className="text-xs leading-relaxed text-white/70">
                  Title-verified residential and commercial land parcels positioned within growth corridors.
                </p>
              </div>
            </OrnamentalHoverCard>
          </div>
        </div>
      </section>

      {/* For-Sale Filter Toolbar & Results */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <SearchWaveEffectBox className="bg-[#F8F6F1] border border-[#EAE6DE]">
          <div className="p-5 sm:p-6 pb-8 sm:pb-9 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div className="lg:col-span-2">
              <label
                htmlFor="buy-keyword"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Search Sales
              </label>
              <input
                id="buy-keyword"
                type="text"
                value={filters.keyword || ''}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, keyword: e.target.value }));
                  setPage(1);
                }}
                placeholder="Penthouse, Gulshan villa, corner plot..."
                className="w-full bg-white border border-[#EAE6DE] px-3.5 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="buy-location"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Location
              </label>
              <select
                id="buy-location"
                value={filters.location || ''}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, location: e.target.value }));
                  setPage(1);
                }}
                className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424]"
              >
                <option value="">All Enclaves</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="buy-type"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Asset Class
              </label>
              <select
                id="buy-type"
                value={filters.propertyType || 'all'}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, propertyType: e.target.value }));
                  setPage(1);
                }}
                className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424]"
              >
                <option value="all">All Categories</option>
                {ALL_PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="buy-beds"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Min Beds
              </label>
              <select
                id="buy-beds"
                value={filters.bedrooms ?? ''}
                onChange={(e) => {
                  setFilters((f) => ({
                    ...f,
                    bedrooms: e.target.value ? Number(e.target.value) : '',
                  }));
                  setPage(1);
                }}
                className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm font-mono tabular-nums"
              >
                <option value="">Any</option>
                <option value="2">2+ Beds</option>
                <option value="3">3+ Beds</option>
                <option value="4">4+ Beds</option>
                <option value="5">5+ Beds</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="buy-sort"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Sort Order
              </label>
              <select
                id="buy-sort"
                value={filters.sortBy || 'newest'}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sortBy: e.target.value as PropertyFilters['sortBy'],
                  }))
                }
                className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm"
              >
                <option value="newest">Newest Listed</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EAE6DE] text-xs text-[#77736C]">
            <span className="font-mono tabular-nums">
              {saleProperties.length}{' '}
              {saleProperties.length === 1 ? 'property' : 'properties'} available for purchase
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="For-sale display mode"
                className="inline-flex border border-[#EAE6DE] bg-white"
              >
                {(
                  [
                    { id: 'grid', label: 'Grid View', icon: LayoutGrid },
                    { id: 'map', label: 'Live Map', icon: MapIcon },
                    { id: 'split', label: 'Split View', icon: Columns2 },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = viewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setViewMode(mode.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#161616] text-[#E6CF9B]'
                          : 'text-[#242424] hover:bg-[#F8F6F1]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[#242424] hover:text-[#B89552] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
          </div>
        </SearchWaveEffectBox>

        <ArchitecturalTabPanel3D tabKey={`${viewMode}-${page}`}>
          {loading && paginated.items.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[420px] border border-[#EAE6DE] bg-[#F8F6F1] animate-pulse"
                />
              ))}
            </div>
          ) : paginated.items.length === 0 ? (
            <div className="border border-[#EAE6DE] bg-[#F8F6F1] p-12 text-center space-y-4">
              <h2 className="font-serif text-2xl font-medium text-[#242424]">
                No For-Sale Listings Match Your Selection
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#161616] text-white text-sm font-medium cursor-pointer"
              >
                Show All For-Sale Properties
              </button>
            </div>
          ) : viewMode === 'map' ? (
            <LivePropertyMap
              properties={saleProperties}
              onNavigate={onNavigate}
              title="Live For-Sale Property Map"
              subtitle="Every parcel, apartment, flat, and villa offered for outright purchase plotted live. Click any marker image for complete post details."
              showQuickFilters={false}
            />
          ) : viewMode === 'split' ? (
            <div className="space-y-10">
              <LivePropertyMap
                properties={saleProperties}
                onNavigate={onNavigate}
                title="Live For-Sale Areas & Pins"
                subtitle="Explore active purchase districts above, or browse every detailed residence card below."
                showQuickFilters={false}
                heightClassName="h-[420px] sm:h-[460px]"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {paginated.items.map((property, idx) => (
                  <ArchitecturalCardReveal3D key={property.id} index={idx} className="h-full">
                    <PropertyCard
                      property={property}
                      surface={idx === 0 && property.featured ? 'black' : 'white'}
                      variant={
                        idx % 6 === 0
                          ? 'stepped'
                          : idx % 6 === 1
                          ? 'blossom'
                          : idx % 6 === 2
                          ? 'rosette'
                          : idx % 6 === 3
                          ? 'crest'
                          : idx % 6 === 4
                          ? 'pearl-spiral'
                          : 'medallion'
                      }
                      isFavorite={favoriteIds.has(property.id)}
                      onToggleFavorite={handleFavorite}
                      onViewDetails={(slug) => onNavigate(`/properties/${slug}`)}
                    />
                  </ArchitecturalCardReveal3D>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {paginated.items.map((property, idx) => (
                  <ArchitecturalCardReveal3D key={property.id} index={idx} className="h-full">
                    <PropertyCard
                      property={property}
                      surface={idx === 0 && property.featured ? 'black' : 'white'}
                      variant={
                        idx % 6 === 0
                          ? 'stepped'
                          : idx % 6 === 1
                          ? 'blossom'
                          : idx % 6 === 2
                          ? 'rosette'
                          : idx % 6 === 3
                          ? 'crest'
                          : idx % 6 === 4
                          ? 'pearl-spiral'
                          : 'medallion'
                      }
                      isFavorite={favoriteIds.has(property.id)}
                      onToggleFavorite={handleFavorite}
                      onViewDetails={(slug) => onNavigate(`/properties/${slug}`)}
                    />
                  </ArchitecturalCardReveal3D>
                ))}
              </div>

              {paginated.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={paginated.currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-4 py-2 border border-[#EAE6DE] text-sm disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <span className="text-sm font-mono tabular-nums text-[#77736C]">
                    Page {paginated.currentPage} of {paginated.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={paginated.currentPage >= paginated.totalPages}
                    onClick={() => setPage((p) => Math.min(paginated.totalPages, p + 1))}
                    className="inline-flex items-center gap-1 px-4 py-2 border border-[#EAE6DE] text-sm disabled:opacity-40 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </ArchitecturalTabPanel3D>
      </section>
    </div>
  );
}
