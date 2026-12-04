import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass, Eye, Layers, MapPin, Sparkles } from 'lucide-react';
import { useMarketplaceData } from '../../contexts/MarketplaceDataContext';
import type { Property } from '../../types/domain';
import { resolveAssetUrl } from '../../utils/assetHelper';
import {
  formatCompactPrice,
  formatCurrency,
  getPropertyHeadStatus,
  resolvePropertyCoordinates,
  summarizeMapAreas,
  type MapAreaSummary,
} from '../../utils/propertyLogic';
import { ArchitecturalOrnament } from '../ornaments/ArchitecturalOrnament';
import { GoldenFlourish } from '../ornaments/GoldenFlourish';
import { PropertyQuickPostModal } from './PropertyQuickPostModal';

export type LiveMapQuickFilter = 'all' | 'sale' | 'rent' | 'apartments_flats' | 'closed';

interface LivePropertyMapProps {
  properties: Property[];
  onNavigate: (path: string) => void;
  title?: string;
  subtitle?: string;
  defaultQuickFilter?: LiveMapQuickFilter;
  showQuickFilters?: boolean;
  heightClassName?: string;
}

interface ProjectedProperty {
  property: Property;
  coords: { lat: number; lng: number };
  headStatus: ReturnType<typeof getPropertyHeadStatus>;
}

const DEFAULT_CENTER = { lat: 23.79, lng: 90.414 };

function getGoogleMapsKey(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return env?.VITE_GOOGLE_MAPS_API_KEY || '';
}

type MapAtmosphere = 'obsidian' | 'champagne';

function MapViewportController({
  projected,
  focusedCoords,
}: {
  projected: ProjectedProperty[];
  focusedCoords: { lat: number; lng: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    if (focusedCoords) {
      map.panTo(focusedCoords);
      map.setZoom(15);
      return;
    }

    if (projected.length === 1) {
      map.panTo(projected[0].coords);
      map.setZoom(14);
      return;
    }

    const gm = (window as unknown as {
      google?: {
        maps?: {
          LatLngBounds: new () => {
            extend: (coords: { lat: number; lng: number }) => void;
          };
        };
      };
    }).google;

    if (projected.length > 1 && gm?.maps?.LatLngBounds) {
      const bounds = new gm.maps.LatLngBounds();
      projected.forEach((p) => bounds.extend(p.coords));
      const typedMap = map as unknown as {
        fitBounds: (
          b: unknown,
          padding?: { top: number; right: number; bottom: number; left: number }
        ) => void;
        getZoom?: () => number | undefined;
        setZoom: (z: number) => void;
      };
      typedMap.fitBounds(bounds, { top: 48, right: 56, bottom: 20, left: 56 });
      const gmEvent = (window as unknown as {
        google?: {
          maps?: {
            event?: {
              addListenerOnce: (target: unknown, name: string, cb: () => void) => void;
            };
          };
        };
      }).google?.maps?.event;
      if (gmEvent?.addListenerOnce) {
        gmEvent.addListenerOnce(map, 'idle', () => {
          const z = typedMap.getZoom?.();
          if (typeof z === 'number' && z > 15) {
            typedMap.setZoom(15);
          }
        });
      }
    } else {
      map.panTo(DEFAULT_CENTER);
      map.setZoom(13);
    }
  }, [map, projected, focusedCoords]);

  return null;
}

function PropertyPinCard({
  item,
  isSelected,
  onSelect,
}: {
  item: ProjectedProperty;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { property, headStatus } = item;
  const coverImage = resolveAssetUrl(property.imageUrls?.[0]);
  const compactPrice = formatCompactPrice(
    property.price,
    property.currency,
    property.listingPurpose
  );

  const badgeText =
    headStatus.key === 'sold'
      ? 'SOLD'
      : headStatus.key === 'rented'
      ? 'RENTED'
      : property.listingPurpose === 'sale'
      ? 'SALE'
      : 'RENT';

  const isClosed = headStatus.isClosed;
  const isSale = property.listingPurpose === 'sale' && !isClosed;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      data-testid={`map-pin-${property.id}`}
      aria-label={`${property.title} — ${badgeText} in ${property.location} (${compactPrice})`}
      className={`group relative flex flex-col items-center cursor-pointer focus:outline-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isSelected
          ? 'scale-110 -translate-y-1.5 z-50'
          : 'hover:scale-110 hover:-translate-y-1 z-10 hover:z-50'
      }`}
    >
      {/* Floating Full Title Lip Shown Smoothly on Hover or Active Selection */}
      <div
        className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-0.5 text-[10px] font-serif whitespace-nowrap max-w-[200px] truncate border shadow-md transition-all duration-200 ${
          isSelected
            ? 'opacity-100 translate-y-0 bg-[#141311] text-[#E6CF9B] border-[#D6B56D]'
            : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 bg-[#141311]/95 text-white border-[#D6B56D]/80'
        }`}
      >
        {property.title}
      </div>

      {/* Compact Horizontal Architectural Jewel Pin: Photo Left + Status/Price Right */}
      <div
        className={`flex items-stretch w-[126px] sm:w-[134px] h-[44px] border overflow-hidden transition-all duration-300 ${
          isSelected
            ? 'border-[#E6CF9B] ring-2 ring-[#D6B56D]/60 bg-[#141311] shadow-[0_18px_36px_-10px_rgba(0,0,0,0.75)]'
            : isClosed
            ? 'border-[#D6B56D]/90 bg-[#141311] shadow-[0_10px_22px_-8px_rgba(0,0,0,0.62)]'
            : isSale
            ? 'border-[#D6B56D] bg-[#161616] shadow-[0_10px_22px_-8px_rgba(0,0,0,0.62)]'
            : 'border-[#1C1C1C] bg-white shadow-[0_10px_22px_-8px_rgba(20,20,20,0.45)]'
        }`}
      >
        {/* Crisp Uncropped Property Photo Thumbnail */}
        <div
          className={`relative w-[42px] sm:w-[44px] h-full shrink-0 overflow-hidden border-r ${
            isSale || isClosed
              ? 'bg-[#11100E] border-[#D6B56D]/35'
              : 'bg-[#F4F1EA] border-[#EAE6DE]'
          }`}
        >
          <img
            src={coverImage}
            alt={property.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain block"
          />
          {headStatus.isFeatured && !isClosed && (
            <span
              aria-label="Featured property"
              className="absolute bottom-0 left-0 right-0 bg-[#141311]/88 text-center text-[5.5px] uppercase tracking-wider text-[#E6CF9B] py-0.5 leading-none"
            >
              Featured
            </span>
          )}
        </div>

        {/* Status Crown & Price Readout */}
        <div
          className={`flex-1 min-w-0 px-1.5 py-1 flex flex-col justify-between text-left ${
            isSale || isClosed ? 'bg-[#161616] text-white' : 'bg-white text-[#242424]'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span
              className={`text-[8px] font-semibold uppercase tracking-[0.14em] leading-none ${
                isClosed
                  ? 'text-[#E6CF9B]'
                  : isSale
                  ? 'text-[#D6B56D]'
                  : 'text-[#161616]'
              }`}
            >
              {badgeText}
            </span>
          </div>
          <p className="text-[10px] font-mono tabular-nums font-semibold truncate leading-tight">
            {compactPrice}
          </p>
          <p
            className={`text-[7.5px] truncate leading-none ${
              isSale || isClosed ? 'text-white/65' : 'text-[#77736C]'
            }`}
          >
            {property.location}
          </p>
        </div>
      </div>

      {/* Gold / Obsidian Compass Pointer Stem */}
      <div
        className={`w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent ${
          isSale || isClosed ? 'border-t-[#D6B56D]' : 'border-t-[#1C1C1C]'
        }`}
      />
      <span
        className={`w-2 h-2 rounded-full -mt-0.5 border border-white shadow-sm ${
          isSale || isClosed ? 'bg-[#D6B56D]' : 'bg-[#161616]'
        }`}
      />
    </button>
  );
}

function InteractiveGoogleMapCanvas({
  projected,
  focusedCoords,
  selectedId,
  onSelectProperty,
  heightClassName,
  mood,
}: {
  projected: ProjectedProperty[];
  focusedCoords: { lat: number; lng: number } | null;
  selectedId: string | null;
  onSelectProperty: (prop: Property) => void;
  heightClassName: string;
  mood: MapAtmosphere;
}) {
  const apiStatus = useApiLoadingStatus();

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <ArchitecturalEnclaveMapFallback
        projected={projected}
        focusedCoords={focusedCoords}
        selectedId={selectedId}
        onSelectProperty={onSelectProperty}
        heightClassName={heightClassName}
        mood={mood}
        modeLabel="Taqwa Live Enclave Street Atlas"
      />
    );
  }

  return (
    <div
      className={`${
        mood === 'obsidian' ? 'takwa-gmap-obsidian bg-[#181714]' : 'takwa-gmap-champagne bg-[#EAE4D7]'
      } relative w-full ${heightClassName} border-2 border-[#D6B56D]/60 shadow-[0_24px_60px_-24px_rgba(20,20,20,0.42)] overflow-hidden`}
    >
      {/* Smooth Architectural Top Accent Rule & Corner Ornaments */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#161616] via-[#D6B56D] to-[#161616] z-20"
      />
      <ArchitecturalOrnament
        tone={mood === 'obsidian' ? 'gold' : 'black'}
        preset="minimal"
        active
        className="z-20 opacity-65"
      />

      {apiStatus !== APILoadingStatus.LOADED && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#181714]/92 text-xs uppercase tracking-[0.2em] text-[#E6CF9B]">
          Loading Interactive Google Map...
        </div>
      )}

      <GoogleMap
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={13}
        mapId="DEMO_MAP_ID"
        colorScheme={mood === 'obsidian' ? 'DARK' : 'LIGHT'}
        clickableIcons={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        gestureHandling="greedy"
        disableDefaultUI={false}
        style={{ width: '100%', height: '100%' }}
      >
        <MapViewportController projected={projected} focusedCoords={focusedCoords} />
        {projected.map((item) => (
          <AdvancedMarker
            key={item.property.id}
            position={item.coords}
            zIndex={selectedId === item.property.id ? 60 : 10}
            onClick={() => onSelectProperty(item.property)}
            title={`${item.property.title} (${item.headStatus.primaryLabel})`}
          >
            <PropertyPinCard
              item={item}
              isSelected={selectedId === item.property.id}
              onSelect={() => onSelectProperty(item.property)}
            />
          </AdvancedMarker>
        ))}
      </GoogleMap>
    </div>
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildLeafletPinHtml(item: ProjectedProperty, isSelected: boolean): string {
  const { property, headStatus } = item;
  const coverImage = resolveAssetUrl(property.imageUrls?.[0]);
  const compactPrice = formatCompactPrice(
    property.price,
    property.currency,
    property.listingPurpose
  );
  const badgeText =
    headStatus.key === 'sold'
      ? 'SOLD'
      : headStatus.key === 'rented'
      ? 'RENTED'
      : property.listingPurpose === 'sale'
      ? 'SALE'
      : 'RENT';

  const isClosed = headStatus.isClosed;
  const isSale = property.listingPurpose === 'sale' && !isClosed;
  const darkTheme = isSale || isClosed;

  const boxBorder = isSelected
    ? 'border: 2px solid #E6CF9B; box-shadow: 0 18px 34px -10px rgba(0,0,0,0.78); transform: scale(1.08);'
    : darkTheme
    ? 'border: 1px solid #D6B56D; box-shadow: 0 10px 22px -8px rgba(0,0,0,0.65);'
    : 'border: 1px solid #1C1C1C; box-shadow: 0 10px 22px -8px rgba(20,20,20,0.45);';

  const bgColor = darkTheme ? '#161616' : '#FFFFFF';
  const textColor = darkTheme ? '#FFFFFF' : '#242424';
  const subColor = darkTheme ? 'rgba(255,255,255,0.68)' : '#77736C';
  const badgeColor = isClosed ? '#E6CF9B' : isSale ? '#D6B56D' : '#161616';
  const stemColor = darkTheme ? '#D6B56D' : '#1C1C1C';

  return `
    <div data-testid="map-pin-${escapeHtml(property.id)}" style="display:flex;flex-direction:column;align-items:center;cursor:pointer;user-select:none;" title="${escapeHtml(property.title)}">
      <div style="display:flex;align-items:stretch;width:132px;height:44px;overflow:hidden;background:${bgColor};${boxBorder};transition:transform 0.2s ease;">
        <div style="position:relative;width:44px;height:100%;flex-shrink:0;overflow:hidden;background:${darkTheme ? '#11100E' : '#F4F1EA'};border-right:1px solid ${darkTheme ? 'rgba(214,181,109,0.35)' : '#EAE6DE'};">
          <img src="${escapeHtml(coverImage)}" alt="${escapeHtml(property.title)}" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:contain;display:block;" />
          ${
            headStatus.isFeatured && !isClosed
              ? '<span style="position:absolute;bottom:0;left:0;right:0;background:rgba(20,19,17,0.88);text-align:center;font-size:6px;text-transform:uppercase;letter-spacing:0.08em;color:#E6CF9B;padding:1px 0;line-height:1;">Featured</span>'
              : ''
          }
        </div>
        <div style="flex:1;min-width:0;padding:4px 6px;display:flex;flex-direction:column;justify-content:space-between;text-align:left;color:${textColor};">
          <span style="font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:0.14em;line-height:1;color:${badgeColor};">${badgeText}</span>
          <span style="font-size:10px;font-family:var(--font-mono,monospace);font-weight:600;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(compactPrice)}</span>
          <span style="font-size:7.5px;line-height:1;color:${subColor};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(property.location)}</span>
        </div>
      </div>
      <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${stemColor};"></div>
      <span style="width:7px;height:7px;border-radius:9999px;margin-top:-2px;border:1px solid #FFFFFF;background:${stemColor};"></span>
    </div>
  `;
}

function ArchitecturalEnclaveMapFallback({
  projected,
  focusedCoords,
  selectedId,
  onSelectProperty,
  heightClassName,
  mood = 'obsidian',
  modeLabel = 'Taqwa Interactive Enclave Map',
}: {
  projected: ProjectedProperty[];
  focusedCoords?: { lat: number; lng: number } | null;
  selectedId: string | null;
  onSelectProperty: (prop: Property) => void;
  heightClassName: string;
  mood?: MapAtmosphere;
  modeLabel?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectProperty);
  onSelectRef.current = onSelectProperty;

  const isDark = mood === 'obsidian';

  // Initialize Leaflet geographic street map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng],
      zoom: 13,
      zoomControl: false,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Switch Obsidian Dark / Champagne Ivory OpenStreetMap basemap smoothly (with ArcGIS fallback)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }

    let switchedToFallback = false;
    const primaryUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    const fallbackUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';

    const layer = L.tileLayer(primaryUrl, {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    });

    layer.on('tileerror', () => {
      if (switchedToFallback) return;
      switchedToFallback = true;
      layer.setUrl(fallbackUrl);
    });

    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [isDark]);

  // Synchronize interactive property markers & viewport focus
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    projected.forEach((item) => {
      const isSelected = selectedId === item.property.id;
      const icon = L.divIcon({
        className: 'takwa-leaflet-pin-wrapper',
        html: buildLeafletPinHtml(item, isSelected),
        iconSize: [132, 54],
        iconAnchor: [66, 54],
      });

      const marker = L.marker([item.coords.lat, item.coords.lng], {
        icon,
        zIndexOffset: isSelected ? 900 : 100,
        title: `${item.property.title} — ${item.property.location}`,
      });

      marker.on('click', () => {
        onSelectRef.current(item.property);
      });

      marker.addTo(markersLayer);
    });

    if (focusedCoords) {
      map.flyTo([focusedCoords.lat, focusedCoords.lng], 15, { duration: 0.55 });
    } else if (projected.length === 1) {
      map.flyTo([projected[0].coords.lat, projected[0].coords.lng], 14, { duration: 0.45 });
    } else if (projected.length > 1) {
      const bounds = L.latLngBounds(projected.map((p) => [p.coords.lat, p.coords.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [54, 54], maxZoom: 15 });
    } else {
      map.setView([DEFAULT_CENTER.lat, DEFAULT_CENTER.lng], 13);
    }
  }, [projected, selectedId, focusedCoords]);

  return (
    <div
      data-testid="interactive-enclave-map"
      className={`${
        isDark ? 'takwa-leaflet-obsidian bg-[#171512]' : 'takwa-leaflet-champagne bg-[#EFE9DC]'
      } relative w-full ${heightClassName} border-2 border-[#D6B56D]/60 shadow-[0_24px_60px_-24px_rgba(20,20,20,0.38)] overflow-hidden select-none`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#161616] via-[#D6B56D] to-[#161616] z-[450]"
      />
      <ArchitecturalOrnament
        tone={isDark ? 'gold' : 'black'}
        preset="minimal"
        active
        className="z-[450] opacity-65 pointer-events-none"
      />

      <div className="absolute top-3 left-3 z-[450] bg-[#161616]/95 border border-[#D6B56D]/60 px-3 py-1.5 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#E6CF9B] pointer-events-none">
        <Compass className="w-3.5 h-3.5 text-[#D6B56D]" />
        <span>{modeLabel}</span>
      </div>

      <div ref={containerRef} className="w-full h-full z-10" />
    </div>
  );
}

export function LivePropertyMap({
  properties,
  onNavigate,
  title = 'Live Portfolio Area Map',
  subtitle = 'Explore active enclaves where apartments, flats, residences, and commercial estates are live now. Click any property image marker to view its full post details.',
  defaultQuickFilter = 'all',
  showQuickFilters = true,
  heightClassName = 'h-[340px] sm:h-[460px] lg:h-[540px]',
}: LivePropertyMapProps) {
  const { agents, siteSettings, favoriteIds, toggleFavorite } = useMarketplaceData();
  const [selectedArea, setSelectedArea] = useState<string>('ALL');
  const [quickFilter, setQuickFilter] = useState<LiveMapQuickFilter>(defaultQuickFilter);
  const [focusedProperty, setFocusedProperty] = useState<Property | null>(null);
  const [popupProperty, setPopupProperty] = useState<Property | null>(null);
  const [mapMood, setMapMood] = useState<MapAtmosphere>('obsidian');

  const areaSummaries: MapAreaSummary[] = useMemo(
    () => summarizeMapAreas(properties),
    [properties]
  );

  const visibleProperties = useMemo(() => {
    return properties.filter((prop) => {
      if (selectedArea !== 'ALL' && prop.location !== selectedArea) return false;
      const status = prop.marketStatus || 'available';
      if (quickFilter === 'sale') return prop.listingPurpose === 'sale' && status === 'available';
      if (quickFilter === 'rent') return prop.listingPurpose === 'rent' && status === 'available';
      if (quickFilter === 'apartments_flats') {
        return (
          prop.propertyType === 'Apartments' ||
          prop.propertyType === 'Flats' ||
          prop.propertyType === 'Duplexes'
        );
      }
      if (quickFilter === 'closed') return status === 'sold' || status === 'rented';
      return true;
    });
  }, [properties, selectedArea, quickFilter]);

  const projected: ProjectedProperty[] = useMemo(
    () =>
      visibleProperties.map((property, index) => ({
        property,
        coords: resolvePropertyCoordinates(property, index),
        headStatus: getPropertyHeadStatus(property),
      })),
    [visibleProperties]
  );

  const focusedCoords = useMemo(
    () => (focusedProperty ? resolvePropertyCoordinates(focusedProperty) : null),
    [focusedProperty]
  );

  const apiKey = getGoogleMapsKey();

  const handleSelectProperty = (prop: Property) => {
    setFocusedProperty(prop);
    setPopupProperty(prop);
  };

  const handleToggleFav = async (propertyId: string) => {
    try {
      await toggleFavorite(propertyId);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_REQUIRED') {
        setPopupProperty(null);
        onNavigate('/auth');
      }
    }
  };

  const quickTabs: Array<{ id: LiveMapQuickFilter; label: string }> = [
    { id: 'all', label: `All Live (${properties.length})` },
    {
      id: 'sale',
      label: `For Sale (${
        properties.filter((p) => p.listingPurpose === 'sale' && (p.marketStatus || 'available') === 'available').length
      })`,
    },
    {
      id: 'rent',
      label: `For Rent (${
        properties.filter((p) => p.listingPurpose === 'rent' && (p.marketStatus || 'available') === 'available').length
      })`,
    },
    {
      id: 'apartments_flats',
      label: `Flats & Apartments (${
        properties.filter(
          (p) =>
            p.propertyType === 'Apartments' ||
            p.propertyType === 'Flats' ||
            p.propertyType === 'Duplexes'
        ).length
      })`,
    },
    {
      id: 'closed',
      label: `Sold / Leased (${
        properties.filter(
          (p) => p.marketStatus === 'sold' || p.marketStatus === 'rented'
        ).length
      })`,
    },
  ];

  return (
    <div data-testid="live-property-map-section" className="space-y-5 sm:space-y-6">
      {/* Header & Legend + Smooth Map Palette Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase text-[#B89552]">
            <span className="w-2 h-2 rounded-full bg-[#D6B56D] animate-pulse" aria-hidden="true" />
            <span>Live Enclave Availability Radar</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium text-[#242424]">
            {title}
          </h2>
          <p className="text-sm text-[#77736C]">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 sm:px-4 py-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[#242424]">
            <span className="w-2.5 h-2.5 bg-[#161616] border border-[#D6B56D] inline-block" />
            For Sale
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#242424]">
            <span className="w-2.5 h-2.5 bg-white border border-[#161616] inline-block" />
            For Rent
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#B89552]">
            <Sparkles className="w-3 h-3 text-[#D6B56D]" />
            Click Pin for Post
          </span>
          <div
            role="group"
            aria-label="Map color tone"
            className="inline-flex items-center border border-[#D6B56D]/50 bg-white overflow-hidden ml-auto sm:ml-1"
          >
            <button
              type="button"
              onClick={() => setMapMood('obsidian')}
              className={`px-2 py-1 text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                mapMood === 'obsidian'
                  ? 'bg-[#161616] text-[#E6CF9B]'
                  : 'text-[#77736C] hover:text-[#242424]'
              }`}
            >
              Obsidian
            </button>
            <button
              type="button"
              onClick={() => setMapMood('champagne')}
              className={`px-2 py-1 text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                mapMood === 'champagne'
                  ? 'bg-[#161616] text-[#E6CF9B]'
                  : 'text-[#77736C] hover:text-[#242424]'
              }`}
            >
              Ivory
            </button>
          </div>
        </div>
      </div>

      {/* Live Area Enclave Strip */}
      <div
        aria-label="Live property areas"
        className="flex items-stretch gap-2.5 sm:gap-3 overflow-x-auto pb-1"
      >
        <button
          type="button"
          onClick={() => {
            setSelectedArea('ALL');
            setFocusedProperty(null);
          }}
          className={`px-3.5 sm:px-4 py-2.5 sm:py-3 text-left border shrink-0 min-w-[148px] sm:min-w-[164px] transition-colors cursor-pointer ${
            selectedArea === 'ALL'
              ? 'bg-[#161616] text-white border-[#D6B56D]'
              : 'bg-white text-[#242424] border-[#EAE6DE] hover:border-[#161616]'
          }`}
        >
          <span
            className={`text-[10px] uppercase tracking-[0.18em] block ${
              selectedArea === 'ALL' ? 'text-[#D6B56D]' : 'text-[#B89552]'
            }`}
          >
            All Districts
          </span>
          <span className="font-serif text-base sm:text-lg font-medium block">
            {areaSummaries.length} Live Enclaves
          </span>
          <span
            className={`text-[11px] font-mono tabular-nums ${
              selectedArea === 'ALL' ? 'text-white/75' : 'text-[#77736C]'
            }`}
          >
            {properties.length} Active Holdings
          </span>
        </button>

        {areaSummaries.map((area) => {
          const isActive = selectedArea === area.areaName;
          return (
            <button
              key={area.areaName}
              type="button"
              onClick={() => {
                setSelectedArea(area.areaName);
                setFocusedProperty(null);
              }}
              data-testid={`map-area-chip-${area.areaName}`}
              className={`px-3.5 sm:px-4 py-2.5 sm:py-3 text-left border shrink-0 min-w-[175px] sm:min-w-[205px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#161616] text-white border-[#D6B56D]'
                  : 'bg-[#F8F6F1] text-[#242424] border-[#EAE6DE] hover:border-[#161616]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-sm sm:text-base font-semibold truncate">
                  {area.areaName}
                </span>
                <MapPin
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-[#D6B56D]' : 'text-[#B89552]'
                  }`}
                />
              </div>
              <div
                className={`mt-1 text-[10px] sm:text-[11px] font-mono tabular-nums flex flex-wrap items-center gap-x-2 ${
                  isActive ? 'text-[#E6CF9B]' : 'text-[#77736C]'
                }`}
              >
                {area.availableSaleCount > 0 && <span>{area.availableSaleCount} Sale</span>}
                {area.availableRentCount > 0 && <span>{area.availableRentCount} Rent</span>}
                {area.flatAndApartmentCount > 0 && (
                  <span>{area.flatAndApartmentCount} Flat/Apt</span>
                )}
                {area.closedCount > 0 && <span>{area.closedCount} Sold</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Purpose / Asset Type Filter Tabs */}
      {showQuickFilters && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EAE6DE] pb-3">
          {quickTabs.map((item) => {
            const active = quickFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setQuickFilter(item.id);
                  setFocusedProperty(null);
                }}
                className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-xs font-medium tracking-wider uppercase border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#161616] text-[#E6CF9B] border-[#D6B56D]'
                    : 'bg-white text-[#242424] border-[#EAE6DE] hover:border-[#161616]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Split: Warm-Toned Map Canvas (Left 8 cols) + Synchronized Directory (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        <div className="lg:col-span-8 min-w-0">
          {apiKey ? (
            <APIProvider
              apiKey={apiKey}
              libraries={['marker']}
              language="en"
              region="BD"
            >
              <InteractiveGoogleMapCanvas
                projected={projected}
                focusedCoords={focusedCoords}
                selectedId={focusedProperty?.id || null}
                onSelectProperty={handleSelectProperty}
                heightClassName={heightClassName}
                mood={mapMood}
              />
            </APIProvider>
          ) : (
            <ArchitecturalEnclaveMapFallback
              projected={projected}
              focusedCoords={focusedCoords}
              selectedId={focusedProperty?.id || null}
              onSelectProperty={handleSelectProperty}
              heightClassName={heightClassName}
              mood={mapMood}
            />
          )}
        </div>

        {/* Live Area Directory Panel */}
        <aside className="relative overflow-hidden lg:col-span-4 bg-[#161616] text-white border border-[#2E2B26] flex flex-col max-h-[380px] lg:max-h-[540px]">
          <div className="pointer-events-none absolute bottom-1 right-1 w-8 h-8 scale-x-[-1] scale-y-[-1] opacity-55 z-20">
            <GoldenFlourish pattern="ref-stepped-lotus" tone="gold" active />
          </div>
          <div className="pointer-events-none absolute bottom-1 left-1 w-8 h-8 -scale-y-100 opacity-55 z-20">
            <GoldenFlourish pattern="ref-minimal-lotus-scroll" tone="gold" active />
          </div>
          <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#2E2B26] flex items-center justify-between gap-2 shrink-0">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D6B56D] block">
                {selectedArea === 'ALL' ? 'All Live Enclaves' : selectedArea}
              </span>
              <h3 className="font-serif text-base sm:text-lg font-medium text-white">
                Pinned Properties ({projected.length})
              </h3>
            </div>
            <Layers className="w-4 h-4 text-[#D6B56D]" />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#2E2B26]">
            {projected.length === 0 ? (
              <div className="p-8 text-center text-xs text-white/65 space-y-3">
                <p>No listings match this enclave or filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedArea('ALL');
                    setQuickFilter('all');
                  }}
                  className="px-4 py-2 border border-[#D6B56D] text-[#E6CF9B] text-xs cursor-pointer"
                >
                  Show All Map Listings
                </button>
              </div>
            ) : (
              projected.map(({ property, headStatus }) => {
                const img = resolveAssetUrl(property.imageUrls?.[0]);
                const isSelected = focusedProperty?.id === property.id;
                return (
                  <div
                    key={property.id}
                    className={`p-3.5 sm:p-4 flex gap-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#24211C]' : 'hover:bg-[#1E1C19]'
                    }`}
                    onClick={() => handleSelectProperty(property)}
                  >
                    <div className="w-20 sm:w-24 aspect-[16/10] bg-[#12110F] border border-[#2E2B26] shrink-0 overflow-hidden">
                      <img
                        src={img}
                        alt={property.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain block"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em]">
                        <span className="text-[#D6B56D] font-semibold">
                          {headStatus.primaryLabel}
                        </span>
                        <span className="text-white/60 truncate">{property.propertyType}</span>
                      </div>
                      <h4 className="font-serif text-sm font-medium text-white truncate">
                        {property.title}
                      </h4>
                      <p className="text-[11px] text-white/65 truncate">{property.location}</p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-mono tabular-nums text-[#E6CF9B]">
                          {formatCurrency(
                            property.price,
                            property.currency,
                            property.listingPurpose
                          )}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/80 hover:text-[#D6B56D]">
                          <Eye className="w-3 h-3 text-[#D6B56D]" />
                          View Post
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>

      {/* Popup Complete Post Details Modal triggered by clicking any map pin or card */}
      <PropertyQuickPostModal
        property={popupProperty}
        agents={agents}
        siteSettings={siteSettings}
        isFavorite={popupProperty ? favoriteIds.has(popupProperty.id) : false}
        onToggleFavorite={handleToggleFav}
        onClose={() => setPopupProperty(null)}
        onNavigate={onNavigate}
      />
    </div>
  );
}
