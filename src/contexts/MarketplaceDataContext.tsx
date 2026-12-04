import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_AGENTS,
  INITIAL_AMENITIES,
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_HOMEPAGE_CONTENT,
  INITIAL_LOCATIONS,
  INITIAL_PROPERTIES,
  INITIAL_SITE_SETTINGS,
  INITIAL_SUBSCRIPTION_PLANS,
  INITIAL_TESTIMONIALS,
} from '../data/seedCatalog';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  subscribeFavorites,
  subscribePublicCollection,
  subscribePublicProperties,
  subscribePublicTestimonials,
  subscribeSiteSettings,
  toggleFavoriteProperty,
} from '../services/firestoreService';
import type {
  AgentProfile,
  AmenityItem,
  BannerItem,
  CategoryItem,
  FavoriteItem,
  HomepageContentBlock,
  LocationItem,
  Property,
  SiteSettings,
  SubscriptionPlan,
  TestimonialItem,
} from '../types/domain';
import { resolveAssetUrl } from '../utils/assetHelper';
import { useAuth } from './AuthContext';

interface MarketplaceDataContextValue {
  properties: Property[];
  categories: CategoryItem[];
  locations: LocationItem[];
  amenities: AmenityItem[];
  agents: AgentProfile[];
  homepageContent: HomepageContentBlock[];
  banners: BannerItem[];
  testimonials: TestimonialItem[];
  siteSettings: SiteSettings;
  subscriptionPlans: SubscriptionPlan[];
  favoriteIds: Set<string>;
  isFirestoreSeeded: boolean;
  loading: boolean;
  toggleFavorite: (propertyId: string) => Promise<void>;
}

const MarketplaceDataContext = createContext<MarketplaceDataContextValue | null>(null);

export function MarketplaceDataProvider({ children }: { children: React.ReactNode }) {
  const { firebaseUser } = useAuth();

  const [dbProperties, setDbProperties] = useState<Property[]>([]);
  const [hasLoadedProps, setHasLoadedProps] = useState(!isFirebaseConfigured);

  const [dbCategories, setDbCategories] = useState<CategoryItem[]>([]);
  const [dbLocations, setDbLocations] = useState<LocationItem[]>([]);
  const [dbAmenities, setDbAmenities] = useState<AmenityItem[]>([]);
  const [dbAgents, setDbAgents] = useState<AgentProfile[]>([]);
  const [dbHomepage, setDbHomepage] = useState<HomepageContentBlock[]>([]);
  const [dbBanners, setDbBanners] = useState<BannerItem[]>([]);
  const [dbTestimonials, setDbTestimonials] = useState<TestimonialItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [dbPlans, setDbPlans] = useState<SubscriptionPlan[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setHasLoadedProps(true);
      return;
    }

    const unsubs = [
      subscribePublicProperties((items) => {
        setDbProperties(items);
        setHasLoadedProps(true);
      }),
      subscribePublicCollection<CategoryItem>('categories', setDbCategories),
      subscribePublicCollection<LocationItem>('locations', setDbLocations),
      subscribePublicCollection<AmenityItem>('amenities', setDbAmenities),
      subscribePublicCollection<AgentProfile>('agents', setDbAgents),
      subscribePublicCollection<HomepageContentBlock>('homepageContent', setDbHomepage),
      subscribePublicCollection<BannerItem>('banners', setDbBanners),
      subscribePublicTestimonials(setDbTestimonials),
      subscribePublicCollection<SubscriptionPlan>('subscriptionPlans', setDbPlans),
      subscribeSiteSettings((settings) => {
        const rawName = (settings.companyName || '').trim();
        const normalizedName =
          !rawName || /^takwa realtor homes limited$/i.test(rawName)
            ? 'Taqwa Realtor Homes Ltd.'
            : rawName;
        setSiteSettings({ ...settings, companyName: normalizedName });
      }),
    ];

    return () => {
      unsubs.forEach((u) => u());
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !firebaseUser) {
      setFavorites([]);
      return;
    }
    const unsub = subscribeFavorites(firebaseUser.uid, setFavorites);
    return () => unsub();
  }, [firebaseUser]);

  const rawProperties = dbProperties.length > 0 ? dbProperties : INITIAL_PROPERTIES;
  const properties = rawProperties.map((p) => ({
    ...p,
    imageUrls: Array.isArray(p.imageUrls)
      ? p.imageUrls.map((url) => resolveAssetUrl(url))
      : [],
  }));

  const categories = dbCategories.length > 0 ? dbCategories : INITIAL_CATEGORIES;
  const rawLocations = dbLocations.length > 0 ? dbLocations : INITIAL_LOCATIONS;
  const locations = rawLocations.map((loc) => ({
    ...loc,
    imageUrl: loc.imageUrl ? resolveAssetUrl(loc.imageUrl) : loc.imageUrl,
  }));

  const amenities = dbAmenities.length > 0 ? dbAmenities : INITIAL_AMENITIES;
  const rawAgents = dbAgents.length > 0 ? dbAgents : INITIAL_AGENTS;
  const agents = rawAgents.map((ag) => ({
    ...ag,
    avatarUrl: ag.avatarUrl ? resolveAssetUrl(ag.avatarUrl) : ag.avatarUrl,
  }));

  const homepageContent = dbHomepage.length > 0 ? dbHomepage : INITIAL_HOMEPAGE_CONTENT;
  const rawBanners = dbBanners.length > 0 ? dbBanners : INITIAL_BANNERS;
  const banners = rawBanners.map((b) => ({
    ...b,
    imageUrl: b.imageUrl ? resolveAssetUrl(b.imageUrl) : b.imageUrl,
  }));

  const testimonials =
    dbTestimonials.length > 0
      ? dbTestimonials.filter((t) => t.published)
      : INITIAL_TESTIMONIALS;
  const subscriptionPlans =
    dbPlans.length > 0 ? dbPlans : INITIAL_SUBSCRIPTION_PLANS;

  const favoriteIds = new Set(favorites.map((f) => f.propertyId));

  const toggleFavorite = async (propertyId: string) => {
    if (!firebaseUser) {
      throw new Error('AUTH_REQUIRED');
    }
    if (!firebaseUser.emailVerified) {
      throw new Error('Please verify your email address before saving favorites.');
    }
    await toggleFavoriteProperty(
      firebaseUser.uid,
      propertyId,
      favoriteIds.has(propertyId)
    );
  };

  return (
    <MarketplaceDataContext.Provider
      value={{
        properties,
        categories,
        locations,
        amenities,
        agents,
        homepageContent,
        banners,
        testimonials,
        siteSettings,
        subscriptionPlans,
        favoriteIds,
        isFirestoreSeeded: dbProperties.length > 0,
        loading: !hasLoadedProps,
        toggleFavorite,
      }}
    >
      {children}
    </MarketplaceDataContext.Provider>
  );
}

export function useMarketplaceData(): MarketplaceDataContextValue {
  const ctx = useContext(MarketplaceDataContext);
  if (!ctx) {
    throw new Error('useMarketplaceData must be used inside MarketplaceDataProvider');
  }
  return ctx;
}
