export type UserRole = 'visitor' | 'owner' | 'agent' | 'staff' | 'super_admin';
export type AccountType = 'buyer' | 'owner' | 'agent' | 'staff' | 'super_admin';
export type UserStatus = 'active' | 'suspended';

export type ListingPurpose = 'sale' | 'rent';
export type MarketStatus = 'available' | 'sold' | 'rented';
export type ApprovalStatus = 'draft' | 'pending' | 'approved' | 'rejected';

export type PropertyCategoryGroup = 'Residential' | 'Commercial' | 'Land';

export type PropertyType =
  | 'Apartments'
  | 'Flats'
  | 'Houses'
  | 'Villas'
  | 'Duplexes'
  | 'Office Spaces'
  | 'Shops'
  | 'Commercial Buildings'
  | 'Warehouses'
  | 'Residential Plots'
  | 'Commercial Land'
  | 'Agricultural Land';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  accountType: AccountType;
  role: UserRole;
  status: UserStatus;
  avatarUrl?: string;
  bio?: string;
  emailVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string;
  propertyType: PropertyType;
  listingPurpose: ListingPurpose;
  price: number;
  currency: string;
  location: string;
  address: string;
  latitude?: number;
  longitude?: number;
  bedrooms?: number;
  bathrooms?: number;
  floorArea?: number;
  landArea?: number;
  amenities: string[];
  imageUrls: string[];
  videoUrl?: string;
  ownerId: string;
  ownerName?: string;
  contactPhone?: string;
  contactEmail?: string;
  agentId?: string;
  approvalStatus: ApprovalStatus;
  marketStatus?: MarketStatus;
  rejectionReason?: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  group: PropertyCategoryGroup;
  description?: string;
  active: boolean;
}

export interface LocationItem {
  id: string;
  name: string;
  region?: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
}

export interface AmenityItem {
  id: string;
  name: string;
  category?: string;
  active: boolean;
}

export interface InquiryItem {
  id: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyOwnerId?: string;
  agentId?: string;
  senderId?: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  message: string;
  inquiryType: 'property' | 'company' | 'agent' | 'consultation';
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

export interface FavoriteItem {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: string;
}

export interface AgentProfile {
  id: string;
  userId?: string;
  fullName: string;
  title?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  specialization?: string;
  avatarUrl?: string;
  active: boolean;
}

export interface StaffMember {
  id: string;
  userId?: string;
  fullName: string;
  email: string;
  department?: string;
  role: 'staff' | 'super_admin';
  active: boolean;
}

export interface HomepageContentBlock {
  id: string;
  key: string;
  title: string;
  subtitle?: string;
  body?: string;
  ctaLabel?: string;
  updatedAt?: string;
}

export interface BannerItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  placement?: string;
  active: boolean;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRole?: string;
  organization?: string;
  quote: string;
  isDemo?: boolean;
  published: boolean;
}

export interface SiteSettings {
  id: string;
  companyName: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  officeAddress?: string;
  officeHours?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  defaultCurrency?: string;
  updatedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  summary?: string;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  billingCycle: 'one_time' | 'monthly' | 'annual';
  price: number;
  currency: string;
  featuredQuota?: number;
  listingQuota?: number;
  supportedGateways?: string[];
  active: boolean;
}

export interface PropertyFilters {
  keyword?: string;
  location?: string;
  listingPurpose?: ListingPurpose | 'all';
  propertyType?: string;
  minPrice?: number | '';
  maxPrice?: number | '';
  bedrooms?: number | '';
  bathrooms?: number | '';
  minFloorArea?: number | '';
  minLandArea?: number | '';
  marketStatus?: MarketStatus | 'all';
  approvalStatus?: ApprovalStatus | 'all';
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'relevance';
}

export type ArchitecturalModelId = 'villa' | 'penthouse' | 'commercial' | 'residence';
