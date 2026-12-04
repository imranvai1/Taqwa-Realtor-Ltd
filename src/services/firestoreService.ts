import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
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
import type {
  AgentProfile,
  AmenityItem,
  ApprovalStatus,
  AuditLogEntry,
  BannerItem,
  CategoryItem,
  FavoriteItem,
  HomepageContentBlock,
  InquiryItem,
  LocationItem,
  MarketStatus,
  Property,
  SiteSettings,
  StaffMember,
  SubscriptionPlan,
  TestimonialItem,
  UserProfile,
} from '../types/domain';

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapDoc<T>(id: string, data: Record<string, unknown>): T {
  const mapped: Record<string, unknown> = { ...data, id };
  if ('createdAt' in mapped) mapped.createdAt = toIsoDate(mapped.createdAt);
  if ('updatedAt' in mapped) mapped.updatedAt = toIsoDate(mapped.updatedAt);
  return mapped as T;
}

export function subscribePublicProperties(
  onData: (items: Property[]) => void
): Unsubscribe {
  const path = 'properties';
  const q = query(
    collection(db, path),
    where('approvalStatus', '==', 'approved')
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDoc<Property>(d.id, d.data()));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (error) => {
      console.warn('Firestore properties subscription notice (using catalog cache):', error);
      onData(INITIAL_PROPERTIES);
    }
  );
}

export function subscribeUserProperties(
  userId: string,
  onData: (items: Property[]) => void
): Unsubscribe {
  const path = 'properties';
  const q = query(collection(db, path), where('ownerId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDoc<Property>(d.id, d.data()));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAllPropertiesAdmin(
  onData: (items: Property[]) => void
): Unsubscribe {
  const path = 'properties';
  const q = query(collection(db, path));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDoc<Property>(d.id, d.data()));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createPropertyListing(
  property: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>,
  isAdminAction = false
): Promise<string> {
  const id = `prop-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `properties/${id}`;
  try {
    const cleanPayload: Record<string, unknown> = {
      id,
      title: property.title.trim().slice(0, 160),
      slug: property.slug.slice(0, 180),
      description: property.description.trim().slice(0, 8000),
      propertyType: property.propertyType,
      listingPurpose: property.listingPurpose,
      price: Number(property.price),
      currency: (property.currency || 'USD').slice(0, 6),
      location: property.location.trim().slice(0, 120),
      address: property.address.trim().slice(0, 240),
      amenities: (property.amenities || []).slice(0, 30),
      imageUrls: (property.imageUrls || []).slice(0, 20),
      ownerId: property.ownerId,
      approvalStatus: isAdminAction
        ? property.approvalStatus || 'approved'
        : property.approvalStatus === 'draft'
        ? 'draft'
        : 'pending',
      marketStatus: property.marketStatus || 'available',
      featured: isAdminAction ? Boolean(property.featured) : false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (property.latitude !== undefined && Number.isFinite(property.latitude)) {
      cleanPayload.latitude = Number(property.latitude);
    }
    if (property.longitude !== undefined && Number.isFinite(property.longitude)) {
      cleanPayload.longitude = Number(property.longitude);
    }
    if (property.bedrooms !== undefined) cleanPayload.bedrooms = Number(property.bedrooms);
    if (property.bathrooms !== undefined) cleanPayload.bathrooms = Number(property.bathrooms);
    if (property.floorArea !== undefined) cleanPayload.floorArea = Number(property.floorArea);
    if (property.landArea !== undefined) cleanPayload.landArea = Number(property.landArea);
    if (property.videoUrl) cleanPayload.videoUrl = property.videoUrl.trim().slice(0, 500);
    if (property.ownerName) cleanPayload.ownerName = property.ownerName.trim().slice(0, 120);
    if (property.contactPhone) cleanPayload.contactPhone = property.contactPhone.trim().slice(0, 40);
    if (property.contactEmail) cleanPayload.contactEmail = property.contactEmail.trim().slice(0, 180);
    if (property.agentId) cleanPayload.agentId = property.agentId;

    await setDoc(doc(db, 'properties', id), cleanPayload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePropertyListing(
  propertyId: string,
  updates: Partial<Property>,
  existingProperty: Property,
  isAdminAction = false
): Promise<void> {
  const path = `properties/${propertyId}`;
  try {
    const merged: Record<string, unknown> = {
      id: propertyId,
      title: (updates.title ?? existingProperty.title).trim().slice(0, 160),
      slug: (updates.slug ?? existingProperty.slug).slice(0, 180),
      description: (updates.description ?? existingProperty.description).trim().slice(0, 8000),
      propertyType: updates.propertyType ?? existingProperty.propertyType,
      listingPurpose: updates.listingPurpose ?? existingProperty.listingPurpose,
      price: Number(updates.price ?? existingProperty.price),
      currency: (updates.currency ?? existingProperty.currency ?? 'USD').slice(0, 6),
      location: (updates.location ?? existingProperty.location).trim().slice(0, 120),
      address: (updates.address ?? existingProperty.address).trim().slice(0, 240),
      amenities: (updates.amenities ?? existingProperty.amenities ?? []).slice(0, 30),
      imageUrls: (updates.imageUrls ?? existingProperty.imageUrls ?? []).slice(0, 20),
      ownerId: existingProperty.ownerId,
      featured: isAdminAction
        ? updates.featured ?? existingProperty.featured
        : existingProperty.featured,
      approvalStatus: isAdminAction
        ? updates.approvalStatus ?? existingProperty.approvalStatus
        : updates.approvalStatus === 'draft'
        ? 'draft'
        : 'pending',
      marketStatus: updates.marketStatus ?? existingProperty.marketStatus ?? 'available',
      createdAt: Timestamp.fromDate(new Date(existingProperty.createdAt)),
      updatedAt: serverTimestamp(),
    };

    const optNums: Array<['bedrooms' | 'bathrooms' | 'floorArea' | 'landArea' | 'latitude' | 'longitude', number | undefined]> = [
      ['bedrooms', updates.bedrooms ?? existingProperty.bedrooms],
      ['bathrooms', updates.bathrooms ?? existingProperty.bathrooms],
      ['floorArea', updates.floorArea ?? existingProperty.floorArea],
      ['landArea', updates.landArea ?? existingProperty.landArea],
      ['latitude', updates.latitude ?? existingProperty.latitude],
      ['longitude', updates.longitude ?? existingProperty.longitude],
    ];
    for (const [k, v] of optNums) {
      if (v !== undefined && Number.isFinite(Number(v))) {
        merged[k] = Number(v);
      }
    }

    const video = updates.videoUrl ?? existingProperty.videoUrl;
    if (video) merged.videoUrl = video.slice(0, 500);
    const ownerName = updates.ownerName ?? existingProperty.ownerName;
    if (ownerName) merged.ownerName = ownerName.slice(0, 120);
    const contactPhone = updates.contactPhone ?? existingProperty.contactPhone;
    if (contactPhone) merged.contactPhone = contactPhone.slice(0, 40);
    const contactEmail = updates.contactEmail ?? existingProperty.contactEmail;
    if (contactEmail) merged.contactEmail = contactEmail.slice(0, 180);
    const agentId = updates.agentId ?? existingProperty.agentId;
    if (agentId && isAdminAction) merged.agentId = agentId;
    const rejectionReason = updates.rejectionReason ?? existingProperty.rejectionReason;
    if (rejectionReason && isAdminAction) merged.rejectionReason = rejectionReason.slice(0, 500);

    await setDoc(doc(db, 'properties', propertyId), merged);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moderatePropertyListing(
  property: Property,
  approvalStatus: ApprovalStatus,
  rejectionReason = ''
): Promise<void> {
  await updatePropertyListing(
    property.id,
    {
      approvalStatus,
      rejectionReason: approvalStatus === 'rejected' ? rejectionReason : '',
    },
    property,
    true
  );
}

export async function togglePropertyFeatured(
  property: Property,
  featured: boolean
): Promise<void> {
  await updatePropertyListing(property.id, { featured }, property, true);
}

export async function updatePropertyMarketStatus(
  propertyId: string,
  marketStatus: MarketStatus
): Promise<void> {
  const path = `properties/${propertyId}`;
  try {
    await updateDoc(doc(db, 'properties', propertyId), {
      marketStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePropertyListing(propertyId: string): Promise<void> {
  const path = `properties/${propertyId}`;
  try {
    await deleteDoc(doc(db, 'properties', propertyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitInquiry(
  inquiry: Omit<InquiryItem, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  const id = `inq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `inquiries/${id}`;
  try {
    const payload: Record<string, unknown> = {
      id,
      senderName: inquiry.senderName.trim().slice(0, 120),
      senderEmail: inquiry.senderEmail.trim().slice(0, 180),
      message: inquiry.message.trim().slice(0, 2000),
      inquiryType: inquiry.inquiryType,
      status: 'new',
      createdAt: serverTimestamp(),
    };
    if (inquiry.propertyId) payload.propertyId = inquiry.propertyId;
    if (inquiry.propertyTitle) payload.propertyTitle = inquiry.propertyTitle.slice(0, 160);
    if (inquiry.propertyOwnerId) payload.propertyOwnerId = inquiry.propertyOwnerId;
    if (inquiry.agentId) payload.agentId = inquiry.agentId;
    if (inquiry.senderId) payload.senderId = inquiry.senderId;
    if (inquiry.senderPhone) payload.senderPhone = inquiry.senderPhone.trim().slice(0, 40);

    await setDoc(doc(db, 'inquiries', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeInquiriesForOwner(
  userId: string,
  onData: (items: InquiryItem[]) => void
): Unsubscribe {
  const path = 'inquiries';
  const q = query(collection(db, path), where('propertyOwnerId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => mapDoc<InquiryItem>(d.id, d.data()));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export function subscribeAllInquiriesAdmin(
  onData: (items: InquiryItem[]) => void
): Unsubscribe {
  const path = 'inquiries';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      const list = snap.docs.map((d) => mapDoc<InquiryItem>(d.id, d.data()));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: 'new' | 'contacted' | 'closed'
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeFavorites(
  userId: string,
  onData: (items: FavoriteItem[]) => void
): Unsubscribe {
  const path = 'favorites';
  const q = query(collection(db, path), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapDoc<FavoriteItem>(d.id, d.data())));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function toggleFavoriteProperty(
  userId: string,
  propertyId: string,
  isCurrentlyFavorite: boolean
): Promise<void> {
  const favId = `${userId}_${propertyId}`;
  const path = `favorites/${favId}`;
  try {
    if (isCurrentlyFavorite) {
      await deleteDoc(doc(db, 'favorites', favId));
    } else {
      await setDoc(doc(db, 'favorites', favId), {
        id: favId,
        userId,
        propertyId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribePublicCollection<T>(
  collectionName: string,
  onData: (items: T[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, collectionName),
    (snap) => {
      onData(snap.docs.map((d) => mapDoc<T>(d.id, d.data())));
    },
    (error) => {
      console.warn(`Firestore collection ${collectionName} notice (using catalog cache):`, error);
    }
  );
}

export function subscribePublicTestimonials(
  onData: (items: TestimonialItem[]) => void
): Unsubscribe {
  const path = 'testimonials';
  const q = query(collection(db, path), where('published', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapDoc<TestimonialItem>(d.id, d.data())));
    },
    (error) => {
      console.warn('Firestore testimonials notice (using catalog cache):', error);
      onData(INITIAL_TESTIMONIALS);
    }
  );
}

export function subscribeSiteSettings(
  onData: (settings: SiteSettings) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'siteSettings', 'public'),
    (snap) => {
      if (snap.exists()) {
        onData(mapDoc<SiteSettings>(snap.id, snap.data()));
      } else {
        onData(INITIAL_SITE_SETTINGS);
      }
    },
    (error) => {
      console.warn('Firestore site settings notice (using catalog cache):', error);
      onData(INITIAL_SITE_SETTINGS);
    }
  );
}

export function subscribeAllUsersAdmin(
  onData: (users: UserProfile[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'users'),
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          ...data,
          uid: d.id,
          createdAt: toIsoDate(data.createdAt),
          updatedAt: toIsoDate(data.updatedAt),
        } as UserProfile;
      });
      onData(list);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'users')
  );
}

export async function adminUpdateUser(
  uid: string,
  updates: Partial<UserProfile>,
  existing: UserProfile
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      uid,
      fullName: (updates.fullName ?? existing.fullName).slice(0, 120),
      email: (updates.email ?? existing.email).slice(0, 180),
      accountType: updates.accountType ?? existing.accountType,
      role: updates.role ?? existing.role,
      status: updates.status ?? existing.status,
      createdAt: Timestamp.fromDate(new Date(existing.createdAt)),
      updatedAt: serverTimestamp(),
    };
    const phone = updates.phone ?? existing.phone;
    if (phone) payload.phone = phone.slice(0, 40);
    const avatarUrl = updates.avatarUrl ?? existing.avatarUrl;
    if (avatarUrl) payload.avatarUrl = avatarUrl.slice(0, 500);
    const bio = updates.bio ?? existing.bio;
    if (bio) payload.bio = bio.slice(0, 1000);
    if (typeof (updates.emailVerified ?? existing.emailVerified) === 'boolean') {
      payload.emailVerified = updates.emailVerified ?? existing.emailVerified;
    }

    await setDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCollectionDoc(
  collectionName: string,
  id: string,
  data: Record<string, unknown>
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await setDoc(doc(db, collectionName, id), { ...data, id });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCollectionDoc(
  collectionName: string,
  id: string
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function recordAuditLog(entry: {
  actorId: string;
  actorEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  summary?: string;
}): Promise<void> {
  const id = `log-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      id,
      actorId: entry.actorId,
      actorEmail: entry.actorEmail || '',
      action: entry.action.slice(0, 120),
      targetType: entry.targetType.slice(0, 60),
      targetId: entry.targetId || '',
      summary: (entry.summary || '').slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Audit log write skipped:', error);
  }
}

export function subscribeAuditLogs(
  onData: (logs: AuditLogEntry[]) => void
): Unsubscribe {
  const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => mapDoc<AuditLogEntry>(d.id, d.data())));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'auditLogs')
  );
}

export async function seedInitialCatalogToFirestore(actorId: string, actorEmail?: string): Promise<number> {
  let written = 0;

  const existingProps = await getDocs(collection(db, 'properties'));
  if (existingProps.empty) {
    for (const prop of INITIAL_PROPERTIES) {
      await setDoc(doc(db, 'properties', prop.id), {
        ...prop,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      written += 1;
    }
  }

  const existingCats = await getDocs(collection(db, 'categories'));
  if (existingCats.empty) {
    for (const c of INITIAL_CATEGORIES) {
      await setDoc(doc(db, 'categories', c.id), c);
      written += 1;
    }
  }

  const existingLocs = await getDocs(collection(db, 'locations'));
  if (existingLocs.empty) {
    for (const loc of INITIAL_LOCATIONS) {
      await setDoc(doc(db, 'locations', loc.id), loc);
      written += 1;
    }
  }

  const existingAm = await getDocs(collection(db, 'amenities'));
  if (existingAm.empty) {
    for (const am of INITIAL_AMENITIES) {
      await setDoc(doc(db, 'amenities', am.id), am);
      written += 1;
    }
  }

  const existingAgents = await getDocs(collection(db, 'agents'));
  if (existingAgents.empty) {
    for (const ag of INITIAL_AGENTS) {
      await setDoc(doc(db, 'agents', ag.id), ag);
      written += 1;
    }
  }

  const existingContent = await getDocs(collection(db, 'homepageContent'));
  if (existingContent.empty) {
    for (const block of INITIAL_HOMEPAGE_CONTENT) {
      await setDoc(doc(db, 'homepageContent', block.id), {
        ...block,
        updatedAt: serverTimestamp(),
      });
      written += 1;
    }
  }

  const existingBanners = await getDocs(collection(db, 'banners'));
  if (existingBanners.empty) {
    for (const banner of INITIAL_BANNERS) {
      await setDoc(doc(db, 'banners', banner.id), banner);
      written += 1;
    }
  }

  const existingTestimonials = await getDocs(collection(db, 'testimonials'));
  if (existingTestimonials.empty) {
    for (const t of INITIAL_TESTIMONIALS) {
      await setDoc(doc(db, 'testimonials', t.id), t);
      written += 1;
    }
  }

  const settingsSnap = await getDoc(doc(db, 'siteSettings', 'public'));
  if (!settingsSnap.exists()) {
    await setDoc(doc(db, 'siteSettings', 'public'), {
      ...INITIAL_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    written += 1;
  }

  const existingPlans = await getDocs(collection(db, 'subscriptionPlans'));
  if (existingPlans.empty) {
    for (const plan of INITIAL_SUBSCRIPTION_PLANS) {
      await setDoc(doc(db, 'subscriptionPlans', plan.id), plan);
      written += 1;
    }
  }

  if (written > 0) {
    await recordAuditLog({
      actorId,
      actorEmail,
      action: 'SEED_DATABASE',
      targetType: 'system',
      summary: `Initialized ${written} initial records into Cloud Firestore.`,
    });
  }

  return written;
}

export type {
  AgentProfile,
  AmenityItem,
  AuditLogEntry,
  BannerItem,
  CategoryItem,
  HomepageContentBlock,
  LocationItem,
  StaffMember,
  SubscriptionPlan,
  TestimonialItem,
};
