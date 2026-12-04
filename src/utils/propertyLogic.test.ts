import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOTSTRAPPED_OWNER_EMAIL,
  buildWhatsAppUrl,
  canUserAccessAdmin,
  canUserEditProperty,
  createUniqueSlug,
  filterProperties,
  formatCompactPrice,
  formatCurrency,
  generateSlug,
  getPropertyHeadStatus,
  paginateItems,
  resolvePropertyCoordinates,
  sortProperties,
  summarizeMapAreas,
  validatePropertyPayload,
} from './propertyLogic';
import {
  buildHeroGallerySlides,
  pickNextRandomSlideIndex,
} from './galleryLogic';
import { resolveAssetUrl } from './assetHelper';
import {
  createSearchWaveParticles,
  createSearchWaveRays,
  easeWaveProgress,
  stepWaveProgress,
} from './searchWaveEffect';
import type { BannerItem, Property } from '../types/domain';

const sampleProperties: Property[] = [
  {
    id: 'prop-1',
    title: 'Aurelia Limestone Villa',
    slug: 'aurelia-limestone-villa',
    description: 'Expansive architectural courtyard residence with private reflection pool.',
    propertyType: 'Villas',
    listingPurpose: 'sale',
    price: 4200000,
    currency: 'USD',
    location: 'Gulshan North',
    address: '14 Boulevard Terrace',
    bedrooms: 5,
    bathrooms: 6,
    floorArea: 6800,
    landArea: 9500,
    amenities: ['Infinity Pool', 'Private Courtyard', 'Smart Climate'],
    imageUrls: ['./assets/images/villa_courtyard_estate_1794701586281.jpg'],
    ownerId: 'owner-1',
    approvalStatus: 'approved',
    featured: true,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'prop-2',
    title: 'Skyline Travertine Penthouse',
    slug: 'skyline-travertine-penthouse',
    description: 'Panoramic high-floor penthouse salon with travertine hearth and terrace.',
    propertyType: 'Apartments',
    listingPurpose: 'rent',
    price: 18500,
    currency: 'USD',
    location: 'Banani Crest',
    address: '88 Parkview Tower',
    bedrooms: 3,
    bathrooms: 4,
    floorArea: 3900,
    landArea: 0,
    amenities: ['Concierge', 'Sky Terrace'],
    imageUrls: ['./assets/images/penthouse_skyline_interior_1794701586944.jpg'],
    ownerId: 'owner-2',
    approvalStatus: 'approved',
    featured: false,
    createdAt: '2026-11-05T10:00:00.000Z',
    updatedAt: '2026-11-05T10:00:00.000Z',
  },
  {
    id: 'prop-3',
    title: 'Unapproved Draft Mansion',
    slug: 'unapproved-draft-mansion',
    description: 'Pending moderation property that must stay hidden from public visitors.',
    propertyType: 'Houses',
    listingPurpose: 'sale',
    price: 1900000,
    currency: 'USD',
    location: 'Baridhara Diplomatic',
    address: '3 Embassy Lane',
    bedrooms: 4,
    bathrooms: 4,
    floorArea: 4500,
    landArea: 6000,
    amenities: [],
    imageUrls: [],
    ownerId: 'owner-1',
    approvalStatus: 'pending',
    featured: false,
    createdAt: '2026-11-10T10:00:00.000Z',
    updatedAt: '2026-11-10T10:00:00.000Z',
  },
];

test('slug generation normalizes titles safely', () => {
  assert.equal(generateSlug('  Takwa Royal Villa & Spa!  '), 'takwa-royal-villa-spa');
  const unique = createUniqueSlug('Skyline Penthouse', 'abc123');
  assert.equal(unique, 'skyline-penthouse-abc123');
});

test('public filtering strictly excludes pending/draft/rejected properties', () => {
  const publicResults = filterProperties(sampleProperties, {}, false);
  assert.equal(publicResults.length, 2);
  assert.ok(publicResults.every((p) => p.approvalStatus === 'approved'));

  const adminResults = filterProperties(sampleProperties, { approvalStatus: 'pending' }, true);
  assert.equal(adminResults.length, 1);
  assert.equal(adminResults[0].id, 'prop-3');
});

test('filtering supports purpose, category, price bounds, and bedrooms', () => {
  const rentals = filterProperties(sampleProperties, { listingPurpose: 'rent' }, false);
  assert.equal(rentals.length, 1);
  assert.equal(rentals[0].id, 'prop-2');

  const highBedVillas = filterProperties(
    sampleProperties,
    { propertyType: 'Villas', bedrooms: 4, minPrice: 3000000 },
    false
  );
  assert.equal(highBedVillas.length, 1);
  assert.equal(highBedVillas[0].id, 'prop-1');
});

test('sorting orders by price and relevance correctly', () => {
  const approved = filterProperties(sampleProperties, {}, false);
  const lowToHigh = sortProperties(approved, 'price_asc');
  assert.equal(lowToHigh[0].id, 'prop-2');

  const highToLow = sortProperties(approved, 'price_desc');
  assert.equal(highToLow[0].id, 'prop-1');

  const newest = sortProperties(approved, 'newest');
  assert.equal(newest[0].id, 'prop-2');
});

test('pagination slices items accurately and clamps out-of-range pages', () => {
  const page1 = paginateItems(sampleProperties, 1, 2);
  assert.equal(page1.items.length, 2);
  assert.equal(page1.totalPages, 2);

  const clamped = paginateItems(sampleProperties, 99, 2);
  assert.equal(clamped.currentPage, 2);
  assert.equal(clamped.items.length, 1);
});

test('property payload validation catches missing or invalid fields', () => {
  const invalid = validatePropertyPayload({
    title: 'Hi',
    description: 'short',
    price: -10,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.description);
  assert.ok(invalid.errors.price);

  const valid = validatePropertyPayload({
    title: 'The Pearl Residence',
    description: 'A serene contemporary residence with natural limestone.',
    propertyType: 'Houses',
    listingPurpose: 'sale',
    price: 950000,
    location: 'Gulshan',
    address: 'Road 71',
  });
  assert.equal(valid.valid, true);
});

test('RBAC authorization prevents privilege escalation and unauthorized edits', () => {
  assert.equal(canUserAccessAdmin('owner', 'random@example.com', true), false);
  assert.equal(canUserAccessAdmin('visitor', BOOTSTRAPPED_OWNER_EMAIL, false), false);
  assert.equal(canUserAccessAdmin('visitor', BOOTSTRAPPED_OWNER_EMAIL, true), true);
  assert.equal(canUserAccessAdmin('staff', 'staff@takwa.com', true), true);

  const prop = sampleProperties[0];
  assert.equal(canUserEditProperty(prop, 'owner-2', 'owner'), false);
  assert.equal(canUserEditProperty(prop, 'owner-1', 'owner'), true);
  assert.equal(canUserEditProperty(prop, 'admin-1', 'super_admin'), true);
});

test('currency and WhatsApp URL formatting work cleanly', () => {
  assert.equal(formatCurrency(18500, 'USD', 'rent'), '$18,500 / mo');
  assert.equal(formatCurrency(4200000, 'USD', 'sale'), '$4,200,000');
  const wa = buildWhatsAppUrl('+880 1711-000000', 'Hello Takwa');
  assert.equal(wa, 'https://wa.me/8801711000000?text=Hello%20Takwa');
});

test('getPropertyHeadStatus prioritizes Sold and Rented before Featured, Sale, and Rent', () => {
  assert.deepEqual(
    getPropertyHeadStatus({
      marketStatus: 'sold',
      listingPurpose: 'sale',
      featured: true,
      propertyType: 'Flats',
    }),
    {
      key: 'sold',
      primaryLabel: 'SOLD',
      secondaryLabel: 'Signature Acquisition',
      classification: 'Flats',
      isFeatured: true,
      isClosed: true,
    }
  );

  assert.equal(
    getPropertyHeadStatus({
      marketStatus: 'rented',
      listingPurpose: 'rent',
      featured: false,
      propertyType: 'Apartments',
    }).primaryLabel,
    'RENTED'
  );

  const featuredSale = getPropertyHeadStatus({
    marketStatus: 'available',
    listingPurpose: 'sale',
    featured: true,
    propertyType: 'Villas',
  });
  assert.equal(featuredSale.primaryLabel, 'FEATURED');
  assert.equal(featuredSale.secondaryLabel, 'For Sale');

  assert.equal(
    getPropertyHeadStatus({
      listingPurpose: 'rent',
      featured: false,
      propertyType: 'Houses',
    }).primaryLabel,
    'FOR RENT'
  );
});

test('filterProperties filters by marketStatus cleanly', () => {
  const withSold: Property[] = [
    ...sampleProperties,
    {
      ...sampleProperties[0],
      id: 'prop-sold-1',
      title: 'Belgravia Royal Flat',
      propertyType: 'Flats',
      marketStatus: 'sold',
    },
  ];
  const soldOnly = filterProperties(withSold, { marketStatus: 'sold' }, false);
  assert.equal(soldOnly.length, 1);
  assert.equal(soldOnly[0].id, 'prop-sold-1');

  const availableOnly = filterProperties(withSold, { marketStatus: 'available' }, false);
  assert.equal(availableOnly.length, 2);
});

test('resolvePropertyCoordinates uses explicit coordinates or deterministic enclave fallback', () => {
  const withCoords = resolvePropertyCoordinates({
    latitude: 23.7999,
    longitude: 90.4155,
    location: 'Gulshan North',
  });
  assert.deepEqual(withCoords, { lat: 23.7999, lng: 90.4155 });

  const fallbackA = resolvePropertyCoordinates({ location: 'Banani Crest' }, 0);
  const fallbackB = resolvePropertyCoordinates({ location: 'Banani Crest' }, 1);
  assert.ok(Math.abs(fallbackA.lat - 23.7937) < 0.001);
  assert.notDeepEqual(fallbackA, fallbackB);
});

test('formatCompactPrice generates concise map marker badges', () => {
  assert.equal(formatCompactPrice(3850000, 'USD', 'sale'), '$3.85M');
  assert.equal(formatCompactPrice(890000, 'USD', 'sale'), '$890K');
  assert.equal(formatCompactPrice(12500, 'USD', 'rent'), '$12.5K/mo');
  assert.equal(formatCompactPrice(950, 'USD', 'rent'), '$950/mo');
});

test('summarizeMapAreas groups live sale, rent, flats, and closed holdings by enclave', () => {
  const list: Property[] = [
    ...sampleProperties.filter((p) => p.approvalStatus === 'approved'),
    {
      ...sampleProperties[0],
      id: 'prop-flat-sold',
      propertyType: 'Flats',
      location: 'Gulshan North',
      marketStatus: 'sold',
    },
  ];
  const areas = summarizeMapAreas(list);
  assert.equal(areas.length, 2);
  const gulshan = areas.find((a) => a.areaName === 'Gulshan North');
  assert.ok(gulshan);
  assert.equal(gulshan.totalCount, 2);
  assert.equal(gulshan.availableSaleCount, 1);
  assert.equal(gulshan.closedCount, 1);
  assert.equal(gulshan.flatAndApartmentCount, 1);
});

test('buildHeroGallerySlides merges active backend banners, approved properties, and curated slides without duplicate URLs', () => {
  const customBanners: BannerItem[] = [
    {
      id: 'b-custom',
      title: 'Backend Custom Banner',
      subtitle: 'Added from admin panel',
      imageUrl: '/custom/admin-banner.jpg',
      placement: 'homepage_showcase',
      active: true,
    },
    {
      id: 'b-inactive',
      title: 'Inactive Banner',
      imageUrl: '/custom/inactive-banner.jpg',
      placement: 'homepage_showcase',
      active: false,
    },
  ];

  const customProperties: Property[] = [
    ...sampleProperties,
    {
      ...sampleProperties[0],
      id: 'prop-custom-photo',
      title: 'Newly Uploaded Villa',
      imageUrls: ['/custom/new-property-upload.jpg', '/custom/admin-banner.jpg'],
      approvalStatus: 'approved',
    },
  ];

  const slides = buildHeroGallerySlides({
    banners: customBanners,
    properties: customProperties,
  });

  assert.equal(slides[0].title, 'Backend Custom Banner');
  assert.ok(slides.some((s) => s.imageUrl === '/custom/new-property-upload.jpg'));
  assert.ok(!slides.some((s) => s.imageUrl === '/custom/inactive-banner.jpg'));
  assert.ok(slides.length >= 10);
  const uniqueUrls = new Set(slides.map((s) => s.imageUrl));
  assert.equal(uniqueUrls.size, slides.length);
});

test('pickNextRandomSlideIndex visits slides without consecutive repeats and cycles infinitely', () => {
  let current = 0;
  let queue: number[] = [];
  const visited = new Set<number>([current]);

  for (let step = 0; step < 5; step++) {
    const res = pickNextRandomSlideIndex(6, current, queue, () => 0.42);
    assert.notEqual(res.nextIndex, current);
    current = res.nextIndex;
    queue = res.nextQueue;
    visited.add(current);
  }

  assert.equal(visited.size, 6);
  const nextCycle = pickNextRandomSlideIndex(6, current, queue, () => 0.15);
  assert.notEqual(nextCycle.nextIndex, current);
});

test('searchWaveEffect particles and vertical rays generate deterministic luxury champagne/pearl/gold coordinates', () => {
  const particlesA = createSearchWaveParticles(40, 123);
  const particlesB = createSearchWaveParticles(40, 123);
  assert.deepEqual(particlesA, particlesB);
  assert.equal(particlesA.length, 40);
  assert.ok(
    particlesA.every(
      (p) =>
        p.normX >= 0 &&
        p.normX <= 1 &&
        p.radius > 0 &&
        (p.tint === 'white' || p.tint === 'champagne' || p.tint === 'gold')
    )
  );

  const rays = createSearchWaveRays(16, 456);
  assert.equal(rays.length, 16);
  assert.ok(rays.every((r) => r.normX > 0 && r.normX < 1 && r.heightFrac >= 0.25));
});

test('stepWaveProgress advances from left-bottom (0) to right-bottom (1) and reverses smoothly on leave with quintic ease', () => {
  let progress = 0;
  // Advance forward to 1.0 over several frames
  for (let i = 0; i < 6; i++) {
    progress = stepWaveProgress(progress, 1, 200, 1000);
  }
  assert.equal(progress, 1);

  // Reverse smoothly back from right-bottom toward left-bottom
  const midReverse = stepWaveProgress(1, 0, 500, 1000);
  assert.equal(midReverse, 0.5);
  const fullyReversed = stepWaveProgress(midReverse, 0, 600, 1000);
  assert.equal(fullyReversed, 0);

  assert.equal(easeWaveProgress(0), 0);
  assert.equal(easeWaveProgress(0.5), 0.5);
  assert.equal(easeWaveProgress(1), 1);
  assert.ok(easeWaveProgress(0.25) < 0.25 && easeWaveProgress(0.25) > 0);
  assert.ok(easeWaveProgress(0.75) > 0.75 && easeWaveProgress(0.75) < 1);
});

test('resolveAssetUrl normalizes legacy /src/assets/images paths while preserving external and custom routes', () => {
  assert.equal(
    resolveAssetUrl('/src/assets/images/villa_courtyard_estate_1794701586281.jpg'),
    './assets/images/villa_courtyard_estate_1794701586281.jpg'
  );
  assert.equal(
    resolveAssetUrl('/assets/images/penthouse_skyline_interior_1794701586944.jpg'),
    './assets/images/penthouse_skyline_interior_1794701586944.jpg'
  );
  assert.equal(
    resolveAssetUrl('https://res.cloudinary.com/demo/image/upload/villa.jpg'),
    'https://res.cloudinary.com/demo/image/upload/villa.jpg'
  );
  assert.equal(resolveAssetUrl('/custom/admin-banner.jpg'), '/custom/admin-banner.jpg');
});



