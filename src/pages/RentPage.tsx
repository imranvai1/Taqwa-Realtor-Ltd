import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Compass,
  KeyRound,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  ShieldCheck,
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

interface RentPageProps {
  queryString: string;
  onNavigate: (path: string) => void;
}

export function RentPage({ queryString, onNavigate }: RentPageProps) {
  const { firebaseUser } = useAuth();
  const { properties, locations, favoriteIds, toggleFavorite, loading } =
    useMarketplaceData();

  const initialFilters = useMemo<PropertyFilters>(() => {
    const params = new URLSearchParams(queryString);
    return {
      keyword: params.get('keyword') || '',
      location: params.get('location') || '',
      listingPurpose: 'rent',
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

  const rentalProperties = useMemo(() => {
    const matched = filterProperties(
      properties,
      { ...filters, listingPurpose: 'rent' },
      false
    );
    return sortProperties(matched, filters.sortBy || 'newest', filters.keyword || '');
  }, [properties, filters]);

  const paginated = useMemo(
    () => paginateItems(rentalProperties, page, 9),
    [rentalProperties, page]
  );

  const resetFilters = () => {
    setFilters({
      keyword: '',
      location: '',
      listingPurpose: 'rent',
      propertyType: 'all',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      sortBy: 'newest',
    });
    setPage(1);
    onNavigate('/rent');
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
      {/* Warm Ivory & Obsidian Leasing Hero */}
      <section className="relative overflow-hidden bg-[#F8F6F1] border-b border-[#EAE6DE] py-12 sm:py-16">
        <AnimatedArtworkBackdrop tone="black" density="hero" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#B89552]">
                Executive &amp; Diplomatic Leasing
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#242424] leading-tight">
                Curated Luxury Rentals
              </h1>
              <p className="text-sm sm:text-base text-[#77736C] leading-relaxed">
                Explore turnkey furnished residences, diplomatic villas, and Grade-A corporate offices leased with transparent terms and dedicated advisory support.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <GoldenHoverButton
                variant="primary"
                onClick={() =>
                  onNavigate(firebaseUser ? '/dashboard?tab=add' : '/auth?mode=register')
                }
              >
                <span>Lease Your Property</span>
                <ArrowRight className="w-4 h-4 text-[#D6B56D]" />
              </GoldenHoverButton>
              <GoldenHoverButton variant="outline" onClick={() => onNavigate('/buy')}>
                View Properties for Sale
              </GoldenHoverButton>
            </div>
          </div>

          <OrnamentalDivider variant="botanical" tone="black" />

          {/* Contrasting Leasing Pillars: White (Black Ornaments) + Black (Gold Ornaments) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <OrnamentalHoverCard
              surface="white"
              variant="botanical"
              className="p-7 cursor-pointer"
              onClick={() => {
                setFilters((f) => ({ ...f, propertyType: 'Apartments' }));
                setPage(1);
              }}
            >
              <div className="space-y-3">
                <KeyRound className="w-6 h-6 text-[#1C1C1C]" />
                <h2 className="font-serif text-xl font-semibold text-[#242424]">
                  Skyline Apartments &amp; Suites
                </h2>
                <p className="text-xs leading-relaxed text-[#77736C]">
                  Full-floor and duplex residences with private elevator access and 24-hour concierge security.
                </p>
              </div>
            </OrnamentalHoverCard>

            <OrnamentalHoverCard
              surface="black"
              variant="circular"
              className="p-7 cursor-pointer"
              onClick={() => {
                setFilters((f) => ({ ...f, propertyType: 'Office Spaces' }));
                setPage(1);
              }}
            >
              <div className="space-y-3">
                <Compass className="w-6 h-6 text-[#D6B56D]" />
                <h2 className="font-serif text-xl font-semibold text-white">
                  Executive Corporate Floors
                </h2>
                <p className="text-xs leading-relaxed text-white/70">
                  Architectural office suites and boutique retail spaces in central commercial enclaves.
                </p>
              </div>
            </OrnamentalHoverCard>

            <OrnamentalHoverCard
              surface="white"
              variant="pillar"
              className="p-7 cursor-pointer"
              onClick={() => {
                setFilters((f) => ({ ...f, propertyType: 'Villas' }));
                setPage(1);
              }}
            >
              <div className="space-y-3">
                <ShieldCheck className="w-6 h-6 text-[#1C1C1C]" />
                <h2 className="font-serif text-xl font-semibold text-[#242424]">
                  Diplomatic Compound Villas
                </h2>
                <p className="text-xs leading-relaxed text-[#77736C]">
                  Quiet, high-privacy ambassadorial residences vetted for security, backup power, and staff quarters.
                </p>
              </div>
            </OrnamentalHoverCard>
          </div>
        </div>
      </section>

      {/* For-Rent Filter Toolbar & Results */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <SearchWaveEffectBox className="bg-white border border-[#EAE6DE]">
          <div className="p-5 sm:p-6 pb-8 sm:pb-9 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div className="lg:col-span-2">
              <label
                htmlFor="rent-keyword"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Search Rentals
              </label>
              <input
                id="rent-keyword"
                type="text"
                value={filters.keyword || ''}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, keyword: e.target.value }));
                  setPage(1);
                }}
                placeholder="Furnished suite, Banani office, garden villa..."
                className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="rent-location"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Location
              </label>
              <select
                id="rent-location"
                value={filters.location || ''}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, location: e.target.value }));
                  setPage(1);
                }}
                className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424]"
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
                htmlFor="rent-type"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Rental Type
              </label>
              <select
                id="rent-type"
                value={filters.propertyType || 'all'}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, propertyType: e.target.value }));
                  setPage(1);
                }}
                className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424]"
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
                htmlFor="rent-beds"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Min Beds
              </label>
              <select
                id="rent-beds"
                value={filters.bedrooms ?? ''}
                onChange={(e) => {
                  setFilters((f) => ({
                    ...f,
                    bedrooms: e.target.value ? Number(e.target.value) : '',
                  }));
                  setPage(1);
                }}
                className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm font-mono tabular-nums"
              >
                <option value="">Any</option>
                <option value="1">1+ Bed</option>
                <option value="2">2+ Beds</option>
                <option value="3">3+ Beds</option>
                <option value="4">4+ Beds</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="rent-sort"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Sort Order
              </label>
              <select
                id="rent-sort"
                value={filters.sortBy || 'newest'}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sortBy: e.target.value as PropertyFilters['sortBy'],
                  }))
                }
                className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2.5 text-sm"
              >
                <option value="newest">Newest Listed</option>
                <option value="price_asc">Monthly Rent: Low to High</option>
                <option value="price_desc">Monthly Rent: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EAE6DE] text-xs text-[#77736C]">
            <span className="font-mono tabular-nums">
              {rentalProperties.length}{' '}
              {rentalProperties.length === 1 ? 'property' : 'properties'} available to rent
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Rental display mode"
                className="inline-flex border border-[#EAE6DE] bg-[#F8F6F1]"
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
                          : 'text-[#242424] hover:bg-white'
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
                No Rental Listings Match Your Selection
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#161616] text-white text-sm font-medium cursor-pointer"
              >
                Show All Rental Properties
              </button>
            </div>
          ) : viewMode === 'map' ? (
            <LivePropertyMap
              properties={rentalProperties}
              onNavigate={onNavigate}
              title="Live Rental Property Map"
              subtitle="Explore diplomatic compounds, furnished flats, apartments, and executive suites available to lease now."
              showQuickFilters={false}
            />
          ) : viewMode === 'split' ? (
            <div className="space-y-10">
              <LivePropertyMap
                properties={rentalProperties}
                onNavigate={onNavigate}
                title="Live Rental Enclaves & Pins"
                subtitle="Select any district or photo marker above, or compare complete cards below."
                showQuickFilters={false}
                heightClassName="h-[420px] sm:h-[460px]"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {paginated.items.map((property, idx) => (
                  <ArchitecturalCardReveal3D key={property.id} index={idx} className="h-full">
                    <PropertyCard
                      property={property}
                      surface={idx % 3 === 1 ? 'black' : 'white'}
                      variant={
                        idx % 6 === 0
                          ? 'blossom'
                          : idx % 6 === 1
                          ? 'pearl-spiral'
                          : idx % 6 === 2
                          ? 'rosette'
                          : idx % 6 === 3
                          ? 'botanical'
                          : idx % 6 === 4
                          ? 'stepped'
                          : 'circular'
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
                      surface={idx % 3 === 1 ? 'black' : 'white'}
                      variant={
                        idx % 6 === 0
                          ? 'blossom'
                          : idx % 6 === 1
                          ? 'pearl-spiral'
                          : idx % 6 === 2
                          ? 'rosette'
                          : idx % 6 === 3
                          ? 'botanical'
                          : idx % 6 === 4
                          ? 'stepped'
                          : 'circular'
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
