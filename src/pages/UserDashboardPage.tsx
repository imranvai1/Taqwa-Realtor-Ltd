import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Heart,
  LayoutDashboard,
  LogOut,
  Mail,
  PlusCircle,
  Settings,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMarketplaceData } from '../contexts/MarketplaceDataContext';
import { resolveAssetUrl } from '../utils/assetHelper';
import {
  createPropertyListing,
  deletePropertyListing,
  recordAuditLog,
  subscribeInquiriesForOwner,
  subscribeUserProperties,
  updateInquiryStatus,
  updatePropertyListing,
  updatePropertyMarketStatus,
} from '../services/firestoreService';
import type { AccountType, InquiryItem, MarketStatus, Property } from '../types/domain';
import { formatCurrency } from '../utils/propertyLogic';
import { ArchitecturalTabPanel3D } from '../components/motion/ArchitecturalReveal3D';
import { PropertyForm } from '../components/dashboard/PropertyForm';
import { PropertyCard } from '../components/properties/PropertyCard';

type UserTab =
  | 'overview'
  | 'all'
  | 'add'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'inquiries'
  | 'favorites'
  | 'profile'
  | 'settings';

interface UserDashboardPageProps {
  initialTab?: string;
  onNavigate: (path: string) => void;
}

export function UserDashboardPage({ initialTab, onNavigate }: UserDashboardPageProps) {
  const {
    firebaseUser,
    profile,
    loading: authLoading,
    updateOwnProfile,
    requestPasswordReset,
    sendVerification,
    logout,
  } = useAuth();
  const { properties: publicProperties, favoriteIds, toggleFavorite } =
    useMarketplaceData();

  const [tab, setTab] = useState<UserTab>(
    initialTab === 'add' ? 'add' : 'overview'
  );
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const [profileName, setProfileName] = useState(profile?.fullName || '');
  const [profilePhone, setProfilePhone] = useState(profile?.phone || '');
  const [profileType, setProfileType] = useState<AccountType>(
    profile?.accountType || 'owner'
  );
  const [profileAvatar, setProfileAvatar] = useState(profile?.avatarUrl || '');
  const [profileBio, setProfileBio] = useState(profile?.bio || '');
  const [profileSaved, setProfileSaved] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  useEffect(() => {
    if (initialTab === 'add') setTab('add');
  }, [initialTab]);

  useEffect(() => {
    if (profile) {
      setProfileName(profile.fullName);
      setProfilePhone(profile.phone || '');
      setProfileType(profile.accountType);
      setProfileAvatar(profile.avatarUrl || '');
      setProfileBio(profile.bio || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!firebaseUser) return;
    const unsubProps = subscribeUserProperties(firebaseUser.uid, setMyProperties);
    const unsubInq = subscribeInquiriesForOwner(firebaseUser.uid, setInquiries);
    return () => {
      unsubProps();
      unsubInq();
    };
  }, [firebaseUser]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-[#77736C]">
        Loading your workspace...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#242424]">Sign In Required</h1>
        <p className="text-sm text-[#77736C]">
          Please sign in or register to access your Property Owner &amp; Agent Dashboard.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/auth')}
          className="px-6 py-2.5 bg-[#242424] text-white text-sm font-medium cursor-pointer"
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  const pendingListings = myProperties.filter(
    (p) => p.approvalStatus === 'pending' || p.approvalStatus === 'draft'
  );
  const approvedListings = myProperties.filter((p) => p.approvalStatus === 'approved');
  const rejectedListings = myProperties.filter((p) => p.approvalStatus === 'rejected');
  const favoriteProperties = publicProperties.filter((p) => favoriteIds.has(p.id));

  const handleSaveProperty = async (
    payload: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>,
    existing?: Property | null
  ) => {
    if (existing) {
      await updatePropertyListing(existing.id, payload, existing, false);
      await recordAuditLog({
        actorId: firebaseUser.uid,
        actorEmail: firebaseUser.email || '',
        action: 'UPDATE_PROPERTY',
        targetType: 'property',
        targetId: existing.id,
        summary: `Updated property "${payload.title}"`,
      });
      setActionNotice(`"${payload.title}" updated and queued for review.`);
    } else {
      const newId = await createPropertyListing(payload, false);
      await recordAuditLog({
        actorId: firebaseUser.uid,
        actorEmail: firebaseUser.email || '',
        action: 'CREATE_PROPERTY',
        targetType: 'property',
        targetId: newId,
        summary: `Submitted property "${payload.title}" (${payload.approvalStatus})`,
      });
      setActionNotice(
        payload.approvalStatus === 'draft'
          ? `"${payload.title}" saved to drafts.`
          : `"${payload.title}" submitted with PENDING status for owner approval.`
      );
    }
    setEditingProperty(null);
    setTab('all');
  };

  const handleDeleteProperty = async (prop: Property) => {
    await deletePropertyListing(prop.id);
    await recordAuditLog({
      actorId: firebaseUser.uid,
      actorEmail: firebaseUser.email || '',
      action: 'DELETE_PROPERTY',
      targetType: 'property',
      targetId: prop.id,
      summary: `Deleted own property "${prop.title}"`,
    });
    setActionNotice(`Deleted "${prop.title}".`);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved('');
    await updateOwnProfile({
      fullName: profileName,
      phone: profilePhone,
      accountType: profileType,
      avatarUrl: profileAvatar,
      bio: profileBio,
    });
    setProfileSaved('Your profile has been updated.');
  };

  const navItems: Array<{ id: UserTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'all', label: 'My Properties', icon: Building2, count: myProperties.length },
    { id: 'add', label: 'Add Property', icon: PlusCircle },
    { id: 'pending', label: 'Pending Listings', icon: Clock, count: pendingListings.length },
    { id: 'approved', label: 'Approved Listings', icon: CheckCircle2, count: approvedListings.length },
    { id: 'rejected', label: 'Rejected Listings', icon: XCircle, count: rejectedListings.length },
    { id: 'inquiries', label: 'Inquiries', icon: Mail, count: inquiries.length },
    { id: 'favorites', label: 'Favorite Properties', icon: Heart, count: favoriteProperties.length },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  const renderPropertyList = (list: Property[], emptyText: string) => {
    if (list.length === 0) {
      return (
        <div className="bg-white border border-[#EAE6DE] p-10 text-center space-y-3">
          <p className="text-sm text-[#77736C]">{emptyText}</p>
          <button
            type="button"
            onClick={() => {
              setEditingProperty(null);
              setTab('add');
            }}
            className="px-5 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer"
          >
            Submit New Property
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {list.map((prop) => (
          <div
            key={prop.id}
            className="bg-white border border-[#EAE6DE] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-24 aspect-[16/10] bg-[#F4F1EA] border border-[#EAE6DE] shrink-0 overflow-hidden">
                {prop.imageUrls?.[0] && (
                  <img
                    src={resolveAssetUrl(prop.imageUrls[0])}
                    alt={prop.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain block"
                  />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider text-[#B89552]">
                  <span>{prop.approvalStatus}</span>
                  <span>·</span>
                  <span className="font-semibold text-[#242424]">
                    {(prop.marketStatus || 'available').toUpperCase()}
                  </span>
                  <span>·</span>
                  <span className="text-[#77736C]">{prop.propertyType}</span>
                </div>
                <h3 className="font-serif text-lg font-medium text-[#242424] truncate">
                  {prop.title}
                </h3>
                <p className="text-xs text-[#77736C] font-mono tabular-nums">
                  {formatCurrency(prop.price, prop.currency, prop.listingPurpose)} · {prop.location}
                </p>
                {prop.approvalStatus === 'rejected' && prop.rejectionReason && (
                  <p className="text-xs text-red-700">Reason: {prop.rejectionReason}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {prop.approvalStatus === 'approved' && (
                <>
                  <select
                    aria-label={`Market status for ${prop.title}`}
                    value={prop.marketStatus || 'available'}
                    onChange={async (e) => {
                      const next = e.target.value as MarketStatus;
                      await updatePropertyMarketStatus(prop.id, next);
                      await recordAuditLog({
                        actorId: firebaseUser.uid,
                        actorEmail: firebaseUser.email || '',
                        action: 'UPDATE_MARKET_STATUS',
                        targetType: 'property',
                        targetId: prop.id,
                        summary: `Marked "${prop.title}" as ${next.toUpperCase()}`,
                      });
                      setActionNotice(`"${prop.title}" marked as ${next.toUpperCase()}.`);
                    }}
                    className="bg-[#F8F6F1] border border-[#D6B56D]/60 px-2.5 py-1.5 text-xs font-medium text-[#242424] cursor-pointer"
                  >
                    <option value="available">Available</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/properties/${prop.slug}`)}
                    className="px-3 py-1.5 text-xs border border-[#EAE6DE] hover:border-[#D6B56D] cursor-pointer"
                  >
                    View
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingProperty(prop);
                  setTab('add');
                }}
                className="px-3 py-1.5 text-xs border border-[#EAE6DE] hover:border-[#D6B56D] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                aria-label={`Delete ${prop.title}`}
                onClick={() => handleDeleteProperty(prop)}
                className="p-2 text-[#77736C] hover:text-red-700 border border-[#EAE6DE] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-[#F8F6F1] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 shrink-0 bg-white border border-[#EAE6DE] p-4 self-start">
            <div className="pb-4 mb-4 border-b border-[#EAE6DE]">
              <p className="text-[11px] uppercase tracking-wider text-[#B89552] font-medium">
                {profile?.accountType || 'Member'} Workspace
              </p>
              <p className="font-serif text-lg font-semibold text-[#242424] truncate mt-0.5">
                {profile?.fullName || firebaseUser.displayName || 'Taqwa Member'}
              </p>
            </div>

            <nav aria-label="User Dashboard Navigation" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id !== 'add') setEditingProperty(null);
                      setTab(item.id);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#242424] text-white'
                        : 'text-[#242424] hover:bg-[#F8F6F1]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${active ? 'text-[#D6B56D]' : 'text-[#77736C]'}`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="font-mono tabular-nums text-[11px] opacity-80">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  onNavigate('/');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium text-red-700 hover:bg-red-50 mt-3 border-t border-[#EAE6DE] pt-3 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          {/* Main Workspace */}
          <div className="flex-1 min-w-0 space-y-6">
            {!firebaseUser.emailVerified && (
              <div className="bg-white border border-[#D6B56D] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <p className="text-[#242424]">
                  Email verification is required before publishing listings or updating your profile.
                </p>
                <button
                  type="button"
                  onClick={() => sendVerification()}
                  className="px-3 py-1.5 bg-[#242424] text-white cursor-pointer"
                >
                  Resend Verification Email
                </button>
              </div>
            )}

            {actionNotice && (
              <div className="bg-white border border-[#D6B56D] p-4 text-xs text-[#242424] flex items-center justify-between">
                <span>{actionNotice}</span>
                <button
                  type="button"
                  onClick={() => setActionNotice('')}
                  className="text-[#77736C] hover:text-[#242424] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <ArchitecturalTabPanel3D tabKey={tab}>
              {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    ['Total Listings', myProperties.length],
                    ['Pending Review', pendingListings.length],
                    ['Approved Live', approvedListings.length],
                    ['Inquiries Received', inquiries.length],
                  ].map(([label, val]) => (
                    <div key={String(label)} className="bg-white border border-[#EAE6DE] p-5">
                      <span className="text-xs text-[#77736C] block">{label}</span>
                      <span className="font-serif text-3xl font-semibold text-[#242424] font-mono tabular-nums mt-1 block">
                        {val}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-[#EAE6DE] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl text-[#242424]">
                      Publish a Property to Taqwa Marketplace
                    </h2>
                    <p className="text-sm text-[#77736C]">
                      Upload architectural photographs and specifications for review by our team.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProperty(null);
                      setTab('add');
                    }}
                    className="px-5 py-2.5 bg-[#242424] text-white text-sm font-medium cursor-pointer whitespace-nowrap"
                  >
                    Add Property
                  </button>
                </div>

                <div className="space-y-3">
                  <h3 className="font-serif text-xl text-[#242424]">Recent Listings</h3>
                  {renderPropertyList(
                    myProperties.slice(0, 4),
                    'You have not submitted any properties yet.'
                  )}
                </div>
              </div>
            )}

            {tab === 'all' && renderPropertyList(myProperties, 'No properties found in your account.')}
            {tab === 'pending' &&
              renderPropertyList(pendingListings, 'No pending or draft listings.')}
            {tab === 'approved' &&
              renderPropertyList(approvedListings, 'No approved public listings yet.')}
            {tab === 'rejected' &&
              renderPropertyList(rejectedListings, 'No rejected listings.')}

            {tab === 'add' && (
              <PropertyForm
                initialProperty={editingProperty}
                onSave={handleSaveProperty}
                onCancel={() => {
                  setEditingProperty(null);
                  setTab('all');
                }}
              />
            )}

            {tab === 'inquiries' && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl text-[#242424]">Property Inquiries</h2>
                {inquiries.length === 0 ? (
                  <div className="bg-white border border-[#EAE6DE] p-8 text-center text-sm text-[#77736C]">
                    No inquiries received for your listings yet.
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="bg-white border border-[#EAE6DE] p-5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-serif text-lg font-medium text-[#242424]">
                          {inq.propertyTitle || 'Property Inquiry'}
                        </span>
                        <select
                          aria-label={`Status for inquiry from ${inq.senderName}`}
                          value={inq.status}
                          onChange={(e) =>
                            updateInquiryStatus(
                              inq.id,
                              e.target.value as 'new' | 'contacted' | 'closed'
                            )
                          }
                          className="bg-[#F8F6F1] border border-[#EAE6DE] px-2.5 py-1 text-xs"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                      <p className="text-xs text-[#77736C]">
                        From: {inq.senderName} ({inq.senderEmail}
                        {inq.senderPhone ? ` · ${inq.senderPhone}` : ''})
                      </p>
                      <p className="text-sm text-[#242424]">{inq.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'favorites' && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl text-[#242424]">Favorite Properties</h2>
                {favoriteProperties.length === 0 ? (
                  <div className="bg-white border border-[#EAE6DE] p-8 text-center text-sm text-[#77736C]">
                    You have not saved any properties yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {favoriteProperties.map((prop) => (
                      <PropertyCard
                        key={prop.id}
                        property={prop}
                        isFavorite
                        onToggleFavorite={(id) => toggleFavorite(id)}
                        onViewDetails={(slug) => onNavigate(`/properties/${slug}`)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-white border border-[#EAE6DE] p-6 sm:p-8 space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#242424]">My Profile</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="up-name" className="block text-xs text-[#77736C] mb-1">
                      Full Name
                    </label>
                    <input
                      id="up-name"
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="up-phone" className="block text-xs text-[#77736C] mb-1">
                      Phone Number
                    </label>
                    <input
                      id="up-phone"
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="up-type" className="block text-xs text-[#77736C] mb-1">
                      Account Type
                    </label>
                    <select
                      id="up-type"
                      value={profileType}
                      onChange={(e) => setProfileType(e.target.value as AccountType)}
                      disabled={profile?.role === 'super_admin' || profile?.role === 'staff'}
                      className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm disabled:opacity-60"
                    >
                      <option value="buyer">Buyer / Visitor</option>
                      <option value="owner">External Property Owner</option>
                      <option value="agent">Company Agent Applicant</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="up-avatar" className="block text-xs text-[#77736C] mb-1">
                      Profile Image URL
                    </label>
                    <input
                      id="up-avatar"
                      type="url"
                      value={profileAvatar}
                      onChange={(e) => setProfileAvatar(e.target.value)}
                      className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="up-bio" className="block text-xs text-[#77736C] mb-1">
                      Professional Bio
                    </label>
                    <textarea
                      id="up-bio"
                      rows={3}
                      value={profileBio}
                      onChange={(e) => setProfileBio(e.target.value)}
                      className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                {profileSaved && (
                  <p className="text-xs text-[#B89552]">{profileSaved}</p>
                )}
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#242424] text-white text-sm font-medium cursor-pointer"
                >
                  Save Profile
                </button>
              </form>
            )}

            {tab === 'settings' && (
              <div className="bg-white border border-[#EAE6DE] p-6 sm:p-8 space-y-5">
                <h2 className="font-serif text-2xl text-[#242424]">Account Settings</h2>
                <div className="text-sm space-y-2 text-[#77736C]">
                  <p>
                    <strong className="text-[#242424]">Email: </strong>
                    {firebaseUser.email}
                  </p>
                  <p>
                    <strong className="text-[#242424]">Role: </strong>
                    {profile?.role || 'visitor'}
                  </p>
                  <p>
                    <strong className="text-[#242424]">Verification: </strong>
                    {firebaseUser.emailVerified ? 'Verified' : 'Pending verification'}
                  </p>
                </div>
                {firebaseUser.email && (
                  <button
                    type="button"
                    onClick={async () => {
                      await requestPasswordReset(firebaseUser.email!);
                      setActionNotice('Password reset link sent to your email.');
                    }}
                    className="px-5 py-2.5 border border-[#D6B56D] text-sm font-medium text-[#242424] hover:bg-[#F8F6F1] cursor-pointer"
                  >
                    Send Password Reset Email
                  </button>
                )}
              </div>
            )}
            </ArchitecturalTabPanel3D>
          </div>
        </div>
      </div>
    </div>
  );
}
