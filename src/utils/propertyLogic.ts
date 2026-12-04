import type {
  ListingPurpose,
  MarketStatus,
  Property,
  PropertyFilters,
  PropertyType,
  UserRole,
} from '../types/domain';

export const BOOTSTRAPPED_OWNER_EMAIL = 'imransft.ml@gmail.com';

export interface PropertyHeadStatus {
  key: 'sold' | 'rented' | 'featured' | 'sale' | 'rent';
  primaryLabel: string;
  secondaryLabel: string;
  classification: string;
  isFeatured: boolean;
  isClosed: boolean;
}

export function getPropertyHeadStatus(property: Pick<Property, 'marketStatus' | 'listingPurpose' | 'featured' | 'propertyType'>): PropertyHeadStatus {
  const status: MarketStatus = property.marketStatus || 'available';
  if (status === 'sold') {
    return {
      key: 'sold',
      primaryLabel: 'SOLD',
      secondaryLabel: property.featured ? 'Signature Acquisition' : 'Private Sale Completed',
      classification: property.propertyType,
      isFeatured: Boolean(property.featured),
      isClosed: true,
    };
  }
  if (status === 'rented') {
    return {
      key: 'rented',
      primaryLabel: 'RENTED',
      secondaryLabel: property.featured ? 'Signature Lease' : 'Executive Lease Secured',
      classification: property.propertyType,
      isFeatured: Boolean(property.featured),
      isClosed: true,
    };
  }
  if (property.featured) {
    return {
      key: 'featured',
      primaryLabel: 'FEATURED',
      secondaryLabel: property.listingPurpose === 'sale' ? 'For Sale' : 'For Rent',
      classification: property.propertyType,
      isFeatured: true,
      isClosed: false,
    };
  }
  return {
    key: property.listingPurpose,
    primaryLabel: property.listingPurpose === 'sale' ? 'FOR SALE' : 'FOR RENT',
    secondaryLabel: 'Verified Portfolio',
    classification: property.propertyType,
    isFeatured: false,
    isClosed: false,
  };
}

export const RESIDENTIAL_TYPES: PropertyType[] = [
  'Apartments',
  'Flats',
  'Houses',
  'Villas',
  'Duplexes',
];

export const COMMERCIAL_TYPES: PropertyType[] = [
  'Office Spaces',
  'Shops',
  'Commercial Buildings',
  'Warehouses',
];

export const LAND_TYPES: PropertyType[] = [
  'Residential Plots',
  'Commercial Land',
  'Agricultural Land',
];

export const ALL_PROPERTY_TYPES: PropertyType[] = [
  ...RESIDENTIAL_TYPES,
  ...COMMERCIAL_TYPES,
  ...LAND_TYPES,
];

export function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || 'luxury-property';
}

export function createUniqueSlug(title: string, idSuffix?: string): string {
  const base = generateSlug(title).slice(0, 140);
  const suffix = (idSuffix || Date.now().toString(36)).toLowerCase().replace(/[^a-z0-9]/g, '');
  return `${base}-${suffix}`;
}

export function formatCurrency(
  amount: number,
  currency = 'USD',
  purpose?: ListingPurpose
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const code = (currency || 'USD').toUpperCase();
  let formatted: string;
  try {
    formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  } catch {
    formatted = `${code} ${safeAmount.toLocaleString('en-US')}`;
  }
  return purpose === 'rent' ? `${formatted} / mo` : formatted;
}

export function filterProperties(
  properties: Property[],
  filters: PropertyFilters,
  includeNonApproved = false
): Property[] {
  const keyword = (filters.keyword || '').trim().toLowerCase();
  const location = (filters.location || '').trim().toLowerCase();
  const propertyType = (filters.propertyType || '').trim();
  const purpose = filters.listingPurpose || 'all';
  const marketStatusFilter = filters.marketStatus || 'all';
  const minPrice = filters.minPrice !== '' && filters.minPrice !== undefined ? Number(filters.minPrice) : null;
  const maxPrice = filters.maxPrice !== '' && filters.maxPrice !== undefined ? Number(filters.maxPrice) : null;
  const minBedrooms = filters.bedrooms !== '' && filters.bedrooms !== undefined ? Number(filters.bedrooms) : null;
  const minBathrooms = filters.bathrooms !== '' && filters.bathrooms !== undefined ? Number(filters.bathrooms) : null;
  const minFloorArea = filters.minFloorArea !== '' && filters.minFloorArea !== undefined ? Number(filters.minFloorArea) : null;
  const minLandArea = filters.minLandArea !== '' && filters.minLandArea !== undefined ? Number(filters.minLandArea) : null;

  return properties.filter((item) => {
    if (!includeNonApproved && item.approvalStatus !== 'approved') {
      return false;
    }
    if (includeNonApproved && filters.approvalStatus && filters.approvalStatus !== 'all') {
      if (item.approvalStatus !== filters.approvalStatus) return false;
    }
    if (marketStatusFilter !== 'all') {
      const effectiveStatus: MarketStatus = item.marketStatus || 'available';
      if (effectiveStatus !== marketStatusFilter) return false;
    }
    if (purpose !== 'all' && item.listingPurpose !== purpose) {
      return false;
    }
    if (propertyType && propertyType !== 'all' && item.propertyType !== propertyType) {
      return false;
    }
    if (location && location !== 'all') {
      const hay = `${item.location} ${item.address}`.toLowerCase();
      if (!hay.includes(location)) return false;
    }
    if (keyword) {
      const hay = `${item.title} ${item.description} ${item.location} ${item.address} ${item.propertyType} ${(item.amenities || []).join(' ')}`.toLowerCase();
      if (!hay.includes(keyword)) return false;
    }
    if (minPrice !== null && item.price < minPrice) return false;
    if (maxPrice !== null && item.price > maxPrice) return false;
    if (minBedrooms !== null && (item.bedrooms ?? 0) < minBedrooms) return false;
    if (minBathrooms !== null && (item.bathrooms ?? 0) < minBathrooms) return false;
    if (minFloorArea !== null && (item.floorArea ?? 0) < minFloorArea) return false;
    if (minLandArea !== null && (item.landArea ?? 0) < minLandArea) return false;
    return true;
  });
}

export function sortProperties(
  properties: Property[],
  sortBy: PropertyFilters['sortBy'] = 'newest',
  keyword = ''
): Property[] {
  const copy = [...properties];
  const kw = keyword.trim().toLowerCase();

  if (sortBy === 'price_asc') {
    return copy.sort((a, b) => a.price - b.price);
  }
  if (sortBy === 'price_desc') {
    return copy.sort((a, b) => b.price - a.price);
  }
  if (sortBy === 'relevance') {
    return copy.sort((a, b) => {
      const score = (p: Property) => {
        let s = p.featured ? 50 : 0;
        if (kw) {
          if (p.title.toLowerCase().includes(kw)) s += 30;
          if (p.location.toLowerCase().includes(kw)) s += 20;
          if (p.description.toLowerCase().includes(kw)) s += 10;
        }
        return s;
      };
      const diff = score(b) - score(a);
      if (diff !== 0) return diff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  return copy.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; totalPages: number; currentPage: number; totalCount: number } {
  const safePageSize = Math.max(1, pageSize);
  const totalCount = items.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  return {
    items: items.slice(start, start + safePageSize),
    totalPages,
    currentPage,
    totalCount,
  };
}

export function validatePropertyPayload(input: Partial<Property>): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  const title = (input.title || '').trim();
  if (title.length < 3 || title.length > 160) {
    errors.title = 'Property title must be between 3 and 160 characters.';
  }

  const description = (input.description || '').trim();
  if (description.length < 10 || description.length > 8000) {
    errors.description = 'Description must be between 10 and 8,000 characters.';
  }

  if (!input.propertyType || !ALL_PROPERTY_TYPES.includes(input.propertyType)) {
    errors.propertyType = 'Please select a valid property type.';
  }

  if (input.listingPurpose !== 'sale' && input.listingPurpose !== 'rent') {
    errors.listingPurpose = 'Listing purpose must be Sale or Rent.';
  }

  const price = Number(input.price);
  if (!Number.isFinite(price) || price <= 0) {
    errors.price = 'Please enter a valid positive price.';
  }

  const location = (input.location || '').trim();
  if (location.length < 2 || location.length > 120) {
    errors.location = 'Location must be between 2 and 120 characters.';
  }

  const address = (input.address || '').trim();
  if (address.length < 2 || address.length > 240) {
    errors.address = 'Address must be between 2 and 240 characters.';
  }

  if (input.videoUrl && input.videoUrl.trim().length > 0) {
    try {
      const parsed = new URL(input.videoUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.videoUrl = 'Video URL must use http or https.';
      }
    } catch {
      errors.videoUrl = 'Please enter a valid video URL.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isSuperAdminUser(
  role?: UserRole | string,
  email?: string | null,
  emailVerified?: boolean
): boolean {
  if (email && email.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL && emailVerified) {
    return true;
  }
  return role === 'super_admin';
}

export function canUserAccessAdmin(
  role?: UserRole | string,
  email?: string | null,
  emailVerified?: boolean
): boolean {
  if (isSuperAdminUser(role, email, emailVerified)) return true;
  return role === 'staff';
}

export function canUserEditProperty(
  property: Property,
  userId?: string | null,
  role?: UserRole | string,
  email?: string | null,
  emailVerified?: boolean
): boolean {
  if (!userId) return false;
  if (canUserAccessAdmin(role, email, emailVerified)) return true;
  return property.ownerId === userId;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

const ENCLAVE_FALLBACK_CENTERS: Record<string, { lat: number; lng: number }> = {
  gulshan: { lat: 23.7925, lng: 90.4078 },
  banani: { lat: 23.7937, lng: 90.4066 },
  baridhara: { lat: 23.8012, lng: 90.4198 },
  commercial: { lat: 23.733, lng: 90.4172 },
  motijheel: { lat: 23.733, lng: 90.4172 },
  uttara: { lat: 23.8759, lng: 90.3795 },
  dhanmondi: { lat: 23.7461, lng: 90.3742 },
  bashundhara: { lat: 23.8151, lng: 90.4255 },
};

export function resolvePropertyCoordinates(
  property: Pick<Property, 'latitude' | 'longitude' | 'location'>,
  index = 0
): { lat: number; lng: number } {
  const lat = property.latitude;
  const lng = property.longitude;
  if (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) > 0.001 &&
    Math.abs(lng) > 0.001
  ) {
    return { lat, lng };
  }

  const normalizedLoc = (property.location || '').toLowerCase();
  let base = { lat: 23.7925, lng: 90.4078 };
  for (const key of Object.keys(ENCLAVE_FALLBACK_CENTERS)) {
    if (normalizedLoc.includes(key)) {
      base = ENCLAVE_FALLBACK_CENTERS[key];
      break;
    }
  }

  if (index === 0) return base;
  // Golden-angle spiral offset (~150m steps) so co-located fallback listings never overlap
  const angle = index * 2.3999632;
  const radius = 0.0014 * Math.sqrt(index);
  return {
    lat: Number((base.lat + Math.sin(angle) * radius).toFixed(5)),
    lng: Number((base.lng + Math.cos(angle) * radius).toFixed(5)),
  };
}

export function formatCompactPrice(
  amount: number,
  currency = 'USD',
  purpose?: ListingPurpose
): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const symbol = currency.toUpperCase() === 'USD' ? '$' : `${currency.toUpperCase()} `;
  let shortVal: string;
  if (safe >= 1_000_000) {
    shortVal = `${Number((safe / 1_000_000).toFixed(2))}M`;
  } else if (safe >= 1_000) {
    shortVal = `${Number((safe / 1_000).toFixed(1))}K`;
  } else {
    shortVal = `${safe}`;
  }
  return purpose === 'rent' ? `${symbol}${shortVal}/mo` : `${symbol}${shortVal}`;
}

export interface MapAreaSummary {
  areaName: string;
  totalCount: number;
  availableSaleCount: number;
  availableRentCount: number;
  flatAndApartmentCount: number;
  closedCount: number;
  center: { lat: number; lng: number };
}

export function summarizeMapAreas(properties: Property[]): MapAreaSummary[] {
  const buckets: Record<
    string,
    {
      areaName: string;
      totalCount: number;
      availableSaleCount: number;
      availableRentCount: number;
      flatAndApartmentCount: number;
      closedCount: number;
      latSum: number;
      lngSum: number;
    }
  > = {};

  properties.forEach((prop, idx) => {
    const areaName = (prop.location || 'Prime District').trim();
    const coords = resolvePropertyCoordinates(prop, idx);
    if (!buckets[areaName]) {
      buckets[areaName] = {
        areaName,
        totalCount: 0,
        availableSaleCount: 0,
        availableRentCount: 0,
        flatAndApartmentCount: 0,
        closedCount: 0,
        latSum: 0,
        lngSum: 0,
      };
    }

    const bucket = buckets[areaName];
    bucket.totalCount += 1;
    bucket.latSum += coords.lat;
    bucket.lngSum += coords.lng;

    const status = prop.marketStatus || 'available';
    if (status === 'sold' || status === 'rented') {
      bucket.closedCount += 1;
    } else if (prop.listingPurpose === 'sale') {
      bucket.availableSaleCount += 1;
    } else {
      bucket.availableRentCount += 1;
    }

    if (
      prop.propertyType === 'Apartments' ||
      prop.propertyType === 'Flats' ||
      prop.propertyType === 'Duplexes'
    ) {
      bucket.flatAndApartmentCount += 1;
    }
  });

  return Object.values(buckets)
    .map((b) => ({
      areaName: b.areaName,
      totalCount: b.totalCount,
      availableSaleCount: b.availableSaleCount,
      availableRentCount: b.availableRentCount,
      flatAndApartmentCount: b.flatAndApartmentCount,
      closedCount: b.closedCount,
      center: {
        lat: Number((b.latSum / b.totalCount).toFixed(5)),
        lng: Number((b.lngSum / b.totalCount).toFixed(5)),
      },
    }))
    .sort((a, b) => b.totalCount - a.totalCount || a.areaName.localeCompare(b.areaName));
}

