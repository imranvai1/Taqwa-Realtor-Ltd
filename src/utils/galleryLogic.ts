import { GENERATED_MEDIA_LIBRARY } from '../data/seedCatalog';
import type { BannerItem, Property } from '../types/domain';
import { resolveAssetUrl } from './assetHelper';

export interface HeroSlideItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  category: string;
  source: 'banner' | 'property' | 'curated';
  propertySlug?: string;
}

const CURATED_ARCHITECTURAL_SLIDES: HeroSlideItem[] = [
  {
    id: 'curated-3d-villa',
    title: 'Limestone Courtyard Pavilion',
    subtitle: 'Private Reflecting Pool & Sun-Washed Travertine Estate',
    imageUrl: './assets/images/render_3d_villa_building_1794702888196.jpg',
    category: 'Villas',
    source: 'curated',
  },
  {
    id: 'curated-3d-penthouse',
    title: 'Horizon Stepped Sky Penthouse',
    subtitle: 'Full-Floor Terraces & Panoramic Skyline Glazing',
    imageUrl: './assets/images/render_3d_penthouse_tower_1794702889514.jpg',
    category: 'Apartments',
    source: 'curated',
  },
  {
    id: 'curated-3d-commercial',
    title: 'Taqwa Sovereign Commercial Plaza',
    subtitle: 'Double-Height Limestone Colonnade & Bronze Curtain Wall',
    imageUrl: './assets/images/render_3d_commercial_plaza_1794702889345.jpg',
    category: 'Commercial',
    source: 'curated',
  },
  {
    id: 'curated-3d-residence',
    title: 'Cantilevered Cedar Reflecting Residence',
    subtitle: 'Warm Stone Masonry & Landscaped Courtyard Sanctuary',
    imageUrl: './assets/images/render_3d_modern_residence_1794702889773.jpg',
    category: 'Houses',
    source: 'curated',
  },
  ...GENERATED_MEDIA_LIBRARY.map((m) => ({
    id: m.id,
    title: m.label === 'Takwa Private Advisory Atelier' ? 'Taqwa Private Advisory Atelier' : m.label,
    subtitle: 'Taqwa Realtor Homes Ltd. Curated Architectural Holding',
    imageUrl: m.url,
    category: m.category,
    source: 'curated' as const,
  })),
];

/**
 * Combines live backend admin banners (`banners` active items), approved backend/user
 * property photos, and curated architectural portfolio photography into a deduplicated
 * slide pool so any new image added via the backend automatically enters rotation.
 */
export function buildHeroGallerySlides({
  banners = [],
  properties = [],
}: {
  banners?: BannerItem[];
  properties?: Property[];
}): HeroSlideItem[] {
  const seenUrls = new Set<string>();
  const slides: HeroSlideItem[] = [];

  const pushUnique = (item: HeroSlideItem) => {
    const rawUrl = (item.imageUrl || '').trim();
    if (!rawUrl) return;
    const resolved = resolveAssetUrl(rawUrl);
    if (!resolved || seenUrls.has(resolved)) return;
    seenUrls.add(resolved);
    slides.push({ ...item, imageUrl: resolved });
  };

  // 1. Admin backend banners (highest priority so owner additions surface first)
  banners
    .filter((b) => b.active && b.imageUrl)
    .forEach((b) => {
      pushUnique({
        id: `banner-${b.id}`,
        title: b.title || 'Private Portfolio Collection',
        subtitle:
          b.subtitle ||
          'Architectural residences & commercial holdings curated by Taqwa Realtor Homes Ltd.',
        imageUrl: b.imageUrl || '',
        category: 'Featured Banner',
        source: 'banner',
      });
    });

  // 2. Approved backend / marketplace properties (captures newly uploaded photos)
  properties
    .filter((p) => p.approvalStatus === 'approved' && Array.isArray(p.imageUrls))
    .forEach((p) => {
      p.imageUrls.forEach((url, imgIdx) => {
        pushUnique({
          id: `prop-${p.id}-${imgIdx}`,
          title: p.title || 'Architectural Residence',
          subtitle: `${p.location || 'Curated Enclave'} · ${p.propertyType || 'Property'}`,
          imageUrl: url,
          category: p.marketStatus === 'sold' ? 'Recently Sold' : p.propertyType || 'Portfolio',
          source: 'property',
          propertySlug: p.slug,
        });
      });
    });

  // 3. Curated architectural studio renders & photography library
  CURATED_ARCHITECTURAL_SLIDES.forEach(pushUnique);

  return slides;
}

/**
 * Shuffle-bag random index selector: visits every slide in random order without
 * immediate back-to-back repeats, then seamlessly refills for infinite cycling.
 */
export function pickNextRandomSlideIndex(
  total: number,
  currentIndex: number,
  remainingQueue: number[],
  randomFn: () => number = Math.random
): { nextIndex: number; nextQueue: number[] } {
  if (total <= 1) {
    return { nextIndex: 0, nextQueue: [] };
  }

  let pool = remainingQueue.filter((idx) => idx >= 0 && idx < total && idx !== currentIndex);
  if (pool.length === 0) {
    pool = Array.from({ length: total }, (_, idx) => idx).filter(
      (idx) => idx !== currentIndex
    );
  }

  const pickPos = Math.min(pool.length - 1, Math.floor(randomFn() * pool.length));
  const nextIndex = pool[pickPos];
  const nextQueue = pool.filter((_, i) => i !== pickPos);

  return { nextIndex, nextQueue };
}
