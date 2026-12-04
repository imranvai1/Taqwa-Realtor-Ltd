import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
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
import { OrnamentalDivider } from '../components/ornaments/OrnamentalDivider';
import { PropertyCard } from '../components/properties/PropertyCard';
import { SearchWaveEffectBox } from '../components/search/SearchWaveEffectBox';

interface MarketplacePageProps {
  queryString: string;
  onNavigate: (path: string) => void;
}

export function MarketplacePage({ queryString, onNavigate }: MarketplacePageProps) {
  const { properties, locations, favoriteIds, toggleFavorite, loading } =
    useMarketplaceData();

  const initialFromQuery = useMemo(() => {
    const params = new URLSearchParams(queryString);
    return {
      keyword: params.get('keyword') || '',
      location: params.get('location') || '',
      listingPurpose: (params.get('purpose') as 'sale' | 'rent' | 'all') || 'all',
      propertyType: params.get('type') || 'all',
      minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : ('' as const),
      maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : ('' as const),
      bedrooms: params.get('bedrooms') ? Number(params.get('bedrooms')) : ('' as const),
      bathrooms: '' as const,
      minFloorArea: '' as const,
      minLandArea: '' as const,
      marketStatus: (params.get('status') as 'all' | 'available' | 'sold' | 'rented') || 'all',
      sortBy: 'newest' as const,
    };
  }, [queryString]);

  const [filters, setFilters] = useState<PropertyFilters>(initialFromQuery);
  const [page, setPage] = useState(1);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map' | 'split'>('grid');

  useEffect(() => {
    setFilters(initialFromQuery);
    setPage(1);
  }, [initialFromQuery]);

  const filtered = useMemo(() => {
    const matched = filterProperties(properties, filters, false);
    return sortProperties(matched, filters.sortBy || 'newest', filters.keyword || '');
  }, [properties, filters]);

  const paginated = useMemo(() => paginateItems(filtered, page, 9), [filtered, page]);

  const resetFilters = () => {
    setFilters({
      keyword: '',
      location: '',
      listingPurpose: 'all',
      propertyType: 'all',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: '',
      minFloorArea: '',
      minLandArea: '',
      marketStatus: 'all',
      sortBy: 'newest',
    });
    setPage(1);
    onNavigate('/properties');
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
      {/* Warm Ivory Portfolio Header */}
      <section className="relative overflow-hidden bg-[#F8F6F1] border-b border-[#EAE6DE] py-12 sm:py-14">
        <AnimatedArtworkBackdrop tone="black" density="editorial" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#B89552]">
                Complete Verified Portfolio
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#242424]">
                Our Properties
              </h1>
              <p className="text-sm sm:text-base text-[#77736C]">
                Browse all verified apartments, villas, houses, commercial towers, and land parcels approved across both sale and rental divisions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('/buy')}
                className="px-4 py-2.5 text-xs font-medium uppercase tracking-wider bg-[#161616] text-white border border-[#161616] hover:border-[#D6B56D] transition-colors cursor-pointer"
              >
                Dedicated Buy Page
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/rent')}
                className="px-4 py-2.5 text-xs font-medium uppercase tracking-wider bg-white text-[#242424] border border-[#1C1C1C]/30 hover:border-[#1C1C1C] transition-colors cursor-pointer"
              >
                Dedicated Rent Page
              </button>
            </div>
          </div>

          <OrnamentalDivider variant="imperial" tone="black" />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Comprehensive Search & Filter Toolbar */}
        <SearchWaveEffectBox className="bg-[#F8F6F1] border border-[#EAE6DE] mb-10">
          <section
            aria-label="Property Filters"
            className="p-5 sm:p-6 pb-8 sm:pb-9 space-y-4"
          >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="lg:col-span-2">
              <label
                htmlFor="mp-keyword"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Keyword Search
              </label>
              <input
                id="mp-keyword"
                type="text"
                value={filters.keyword || ''}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, keyword: e.target.value }));
                  setPage(1);
                }}
                placeholder="Title, architecture, amenities..."
                className="w-full bg-white border border-[#EAE6DE] px-3.5 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mp-location"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Location
              </label>
              <select
                id="mp-location"
                value={filters.location || ''}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, location: e.target.value }));
                  setPage(1);
                }}
                className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:outline-none"
              >
                <option value="">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="mp-purpose"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Purpose
              </label>
              <select
                id="mp-purpose"
                value={filters.listingPurpose || 'all'}
                onChange={(e) => {
                  setFilters((f) => ({
                    ...f,
                    listingPurpose: e.target.value as 'all' | 'sale' | 'rent',
                  }));
                  setPage(1);
                }}
                className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:outline-none"
              >
                <option value="all">For Sale &amp; Rent</option>
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="mp-type"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Category
              </label>
              <select
                id="mp-type"
                value={filters.propertyType || 'all'}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, propertyType: e.target.value }));
                  setPage(1);
                }}
                className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:outline-none"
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
                htmlFor="mp-sort"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1.5"
              >
                Sort Order
              </label>
              <select
                id="mp-sort"
                value={filters.sortBy || 'newest'}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sortBy: e.target.value as PropertyFilters['sortBy'],
                  }))
                }
                className="w-full bg-white border border-[#EAE6DE] px-3 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:outline-none"
              >
                <option value="newest">Newest Listed</option>
                <option value="relevance">Relevance &amp; Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Toggle Advanced Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EAE6DE]">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#242424] hover:text-[#B89552] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#1C1C1C]" />
              <span>
                {showAdvanced
                  ? 'Hide Specifications Filter'
                  : 'More Specifications (Price, Beds, Area)'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#77736C]">
              <div
                role="group"
                aria-label="Marketplace display mode"
                className="inline-flex border border-[#EAE6DE] bg-white"
              >
                {(
                  [
                    { id: 'grid', label: 'Grid', icon: LayoutGrid },
                    { id: 'map', label: 'Live Map', icon: MapIcon },
                    { id: 'split', label: 'Split', icon: Columns2 },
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

              <span className="font-mono tabular-nums">
                {filtered.length} {filtered.length === 1 ? 'property' : 'properties'} found
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[#242424] hover:text-[#B89552] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {showAdvanced && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4 pt-3 border-t border-[#EAE6DE]">
              <div>
                <label
                  htmlFor="mp-market-status"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1"
                >
                  Availability
                </label>
                <select
                  id="mp-market-status"
                  value={filters.marketStatus || 'all'}
                  onChange={(e) => {
                    setFilters((f) => ({
                      ...f,
                      marketStatus: e.target.value as 'all' | 'available' | 'sold' | 'rented',
                    }));
                    setPage(1);
                  }}
                  className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm text-[#242424]"
                >
                  <option value="all">All Statuses</option>
                  <option value="available">Available</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="mp-minprice"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1"
                >
                  Min Price
                </label>
                <input
                  id="mp-minprice"
                  type="number"
                  min={0}
                  value={filters.minPrice ?? ''}
                  onChange={(e) => {
                    setFilters((f) => ({
                      ...f,
                      minPrice: e.target.value ? Number(e.target.value) : '',
                    }));
                    setPage(1);
                  }}
                  placeholder="0"
                  className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="mp-maxprice"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1"
                >
                  Max Price
                </label>
                <input
                  id="mp-maxprice"
                  type="number"
                  min={0}
                  value={filters.maxPrice ?? ''}
                  onChange={(e) => {
                    setFilters((f) => ({
                      ...f,
                      maxPrice: e.target.value ? Number(e.target.value) : '',
                    }));
                    setPage(1);
                  }}
                  placeholder="No limit"
                  className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="mp-beds"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1"
                >
                  Min Bedrooms
                </label>
                <input
                  id="mp-beds"
                  type="number"
                  min={0}
                  value={filters.bedrooms ?? ''}
                  onChange={(e) => {
                    setFilters((f) => ({
                      ...f,
                      bedrooms: e.target.value ? Number(e.target.value) : '',
                    }));
                    setPage(1);
                  }}
                  placeholder="Any"
                  className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="mp-baths"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1"
                >
                  Min Bathrooms
                </label>
                <input
                  id="mp-baths"
                  type="number"
                  min={0}
                  value={filters.bathrooms ?? ''}
                  onChange={(e) => {
                    setFilters((f) => ({
                      ...f,
                      bathrooms: e.target.value ? Number(e.target.value) : '',
                    }));
                    setPage(1);
                  }}
                  placeholder="Any"
                  className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="mp-floor"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1"
                >
                  Min Floor Area (sq ft)
                </label>
                <input
                  id="mp-floor"
                  type="number"
                  min={0}
                  value={filters.minFloorArea ?? ''}
                  onChange={(e) => {
                    setFilters((f) => ({
                      ...f,
                      minFloorArea: e.target.value ? Number(e.target.value) : '',
                    }));
                    setPage(1);
                  }}
                  placeholder="Any"
                  className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="mp-land"
                  className="block text-[11px] font-medium uppercase tracking-wider text-[#77736C] mb-1"
                >
                  Min Land Area (sq ft)
                </label>
                <input
                  id="mp-land"
                  type="number"
                  min={0}
                  value={filters.minLandArea ?? ''}
                  onChange={(e) => {
                    setFilters((f) => ({
                      ...f,
                      minLandArea: e.target.value ? Number(e.target.value) : '',
                    }));
                    setPage(1);
                  }}
                  placeholder="Any"
                  className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
            </div>
          )}
          </section>
        </SearchWaveEffectBox>

        {/* Results Stage (3D animated Grid / Live Map / Split switcher) */}
        <ArchitecturalTabPanel3D tabKey={`${viewMode}-${page}`}>
          {loading && paginated.items.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-[420px] border border-[#EAE6DE] bg-[#F8F6F1] animate-pulse"
                />
              ))}
            </div>
          ) : paginated.items.length === 0 ? (
            <div className="border border-[#EAE6DE] bg-[#F8F6F1] p-12 text-center space-y-4">
              <h2 className="font-serif text-2xl font-medium text-[#242424]">
                No Matching Properties Found
              </h2>
              <p className="text-sm text-[#77736C] max-w-md mx-auto">
                Adjust your location, price range, or architectural category to explore other verified properties in our portfolio.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 bg-[#161616] text-white text-sm font-medium cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : viewMode === 'map' ? (
            <LivePropertyMap
              properties={filtered}
              onNavigate={onNavigate}
              title="Live Marketplace Enclave Map"
              subtitle="View every filtered residence, flat apartment, commercial floor, and parcel on the map. Click any photo marker to open complete post details."
              showQuickFilters={false}
            />
          ) : viewMode === 'split' ? (
            <div className="space-y-10">
              <LivePropertyMap
                properties={filtered}
                onNavigate={onNavigate}
                title="Live Marketplace Areas & Pins"
                subtitle="Explore geographic distribution above or compare full listing cards below."
                showQuickFilters={false}
                heightClassName="h-[420px] sm:h-[460px]"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {paginated.items.map((property, idx) => (
                  <ArchitecturalCardReveal3D key={property.id} index={idx} className="h-full">
                    <PropertyCard
                      property={property}
                      surface={idx % 4 === 1 ? 'black' : 'white'}
                      variant={
                        idx % 9 === 0
                          ? 'stepped'
                          : idx % 9 === 1
                          ? 'blossom'
                          : idx % 9 === 2
                          ? 'rosette'
                          : idx % 9 === 3
                          ? 'pearl-spiral'
                          : idx % 9 === 4
                          ? 'bouquet'
                          : idx % 9 === 5
                          ? 'crest'
                          : idx % 9 === 6
                          ? 'pillar'
                          : idx % 9 === 7
                          ? 'circular'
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
                      surface={idx % 4 === 1 ? 'black' : 'white'}
                      variant={
                        idx % 9 === 0
                          ? 'stepped'
                          : idx % 9 === 1
                          ? 'blossom'
                          : idx % 9 === 2
                          ? 'rosette'
                          : idx % 9 === 3
                          ? 'pearl-spiral'
                          : idx % 9 === 4
                          ? 'bouquet'
                          : idx % 9 === 5
                          ? 'crest'
                          : idx % 9 === 6
                          ? 'pillar'
                          : idx % 9 === 7
                          ? 'circular'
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
                <div className="mt-12 flex items-center justify-center gap-3">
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
      </div>
    </div>
  );
}
