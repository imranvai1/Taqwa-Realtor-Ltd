import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Database,
  FileText,
  FolderKanban,
  Image,
  LayoutDashboard,
  MapPin,
  MessageSquareQuote,
  Settings,
  Shield,
  Sparkles,
  Star,
  Tag,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useMarketplaceData } from '../contexts/MarketplaceDataContext';
import { GENERATED_MEDIA_LIBRARY } from '../data/seedCatalog';
import {
  adminUpdateUser,
  createPropertyListing,
  deleteCollectionDoc,
  deletePropertyListing,
  moderatePropertyListing,
  recordAuditLog,
  saveCollectionDoc,
  seedInitialCatalogToFirestore,
  subscribeAllInquiriesAdmin,
  subscribeAllPropertiesAdmin,
  subscribeAllUsersAdmin,
  subscribeAuditLogs,
  subscribePublicCollection,
  togglePropertyFeatured,
  updateInquiryStatus,
  updatePropertyListing,
  updatePropertyMarketStatus,
} from '../services/firestoreService';
import type {
  AgentProfile,
  AmenityItem,
  AuditLogEntry,
  BannerItem,
  CategoryItem,
  InquiryItem,
  LocationItem,
  MarketStatus,
  Property,
  PropertyCategoryGroup,
  SiteSettings,
  StaffMember,
  TestimonialItem,
  UserProfile,
  UserRole,
} from '../types/domain';
import { formatCurrency } from '../utils/propertyLogic';
import { ArchitecturalTabPanel3D } from '../components/motion/ArchitecturalReveal3D';
import { PropertyForm } from '../components/dashboard/PropertyForm';

type AdminSection =
  | 'overview'
  | 'all_properties'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'featured'
  | 'users'
  | 'agents'
  | 'staff'
  | 'categories'
  | 'locations'
  | 'amenities'
  | 'inquiries'
  | 'homepage'
  | 'banners'
  | 'media'
  | 'content'
  | 'testimonials'
  | 'analytics'
  | 'audit'
  | 'settings';

export function AdminDashboardPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { firebaseUser, isAdmin, isSuperAdmin, loading: authLoading } = useAuth();
  const {
    categories,
    locations,
    amenities,
    agents,
    homepageContent,
    banners,
    testimonials,
    siteSettings,
    subscriptionPlans,
    isFirestoreSeeded,
  } = useMarketplaceData();

  const [section, setSection] = useState<AdminSection>('overview');
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allInquiries, setAllInquiries] = useState<InquiryItem[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [editingProp, setEditingProp] = useState<Property | null>(null);
  const [creatingProp, setCreatingProp] = useState(false);
  const [notice, setNotice] = useState('');
  const [rejectDraft, setRejectDraft] = useState<Record<string, string>>({});

  // Form states for Taxonomy / CMS / Settings
  const [newCatName, setNewCatName] = useState('');
  const [newCatGroup, setNewCatGroup] = useState<PropertyCategoryGroup>('Residential');
  const [newLocName, setNewLocName] = useState('');
  const [newLocRegion, setNewLocRegion] = useState('');
  const [newAmenityName, setNewAmenityName] = useState('');
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentTitle, setNewAgentTitle] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newBannerTitle, setNewBannerTitle] = useState('');
  const [newBannerImg, setNewBannerImg] = useState('');
  const [newTestName, setNewTestName] = useState('');
  const [newTestQuote, setNewTestQuote] = useState('');
  const [newTestIsDemo, setNewTestIsDemo] = useState(false);

  const [settingsForm, setSettingsForm] = useState<SiteSettings>(siteSettings);
  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    if (!isAdmin) return;
    const unsubs = [
      subscribeAllPropertiesAdmin(setAllProperties),
      subscribeAllUsersAdmin(setAllUsers),
      subscribeAllInquiriesAdmin(setAllInquiries),
      subscribePublicCollection<StaffMember>('staff', setStaffList),
      subscribeAuditLogs(setAuditLogs),
    ];
    return () => unsubs.forEach((u) => u());
  }, [isAdmin]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center text-sm text-[#77736C]">
        Verifying administrative authority...
      </div>
    );
  }

  if (!firebaseUser || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
        <Shield className="w-10 h-10 text-[#B89552] mx-auto" />
        <h1 className="font-serif text-3xl text-[#242424]">
          Owner &amp; Administrator Access Only
        </h1>
        <p className="text-sm text-[#77736C]">
          This console is restricted to authorized Taqwa Realtor Homes Ltd. administrators.
        </p>
        <button
          type="button"
          onClick={() => onNavigate(firebaseUser ? '/dashboard' : '/auth')}
          className="px-6 py-2.5 bg-[#242424] text-white text-sm font-medium cursor-pointer"
        >
          {firebaseUser ? 'Open User Dashboard' : 'Sign In'}
        </button>
      </div>
    );
  }

  const pendingProps = allProperties.filter((p) => p.approvalStatus === 'pending');
  const approvedProps = allProperties.filter((p) => p.approvalStatus === 'approved');
  const rejectedProps = allProperties.filter((p) => p.approvalStatus === 'rejected');
  const featuredProps = allProperties.filter((p) => p.featured);

  const logAction = (action: string, targetType: string, targetId: string, summary: string) =>
    recordAuditLog({
      actorId: firebaseUser.uid,
      actorEmail: firebaseUser.email || '',
      action,
      targetType,
      targetId,
      summary,
    });

  const handleSeedDatabase = async () => {
    const count = await seedInitialCatalogToFirestore(
      firebaseUser.uid,
      firebaseUser.email || undefined
    );
    setNotice(
      count > 0
        ? `Initialized ${count} documents into Cloud Firestore.`
        : 'Database collections already populated in Cloud Firestore.'
    );
  };

  const handleApprove = async (prop: Property) => {
    await moderatePropertyListing(prop, 'approved');
    await logAction('APPROVE_PROPERTY', 'property', prop.id, `Approved "${prop.title}"`);
    setNotice(`Approved "${prop.title}" for public listing.`);
  };

  const handleReject = async (prop: Property) => {
    const reason = rejectDraft[prop.id] || 'Incomplete documentation or visual standards.';
    await moderatePropertyListing(prop, 'rejected', reason);
    await logAction('REJECT_PROPERTY', 'property', prop.id, `Rejected "${prop.title}": ${reason}`);
    setNotice(`Rejected "${prop.title}".`);
  };

  const handleAdminSaveProperty = async (
    payload: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>,
    existing?: Property | null
  ) => {
    if (existing) {
      await updatePropertyListing(existing.id, payload, existing, true);
      await logAction('ADMIN_EDIT_PROPERTY', 'property', existing.id, `Edited "${payload.title}"`);
      setNotice(`Saved changes to "${payload.title}".`);
    } else {
      const id = await createPropertyListing({ ...payload, approvalStatus: 'approved' }, true);
      await logAction('ADMIN_CREATE_PROPERTY', 'property', id, `Published "${payload.title}"`);
      setNotice(`Published "${payload.title}".`);
    }
    setEditingProp(null);
    setCreatingProp(false);
  };

  const sidebarItems: Array<{ id: AdminSection; label: string; icon: typeof LayoutDashboard; badge?: number }> = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'all_properties', label: 'All Properties', icon: Building2, badge: allProperties.length },
    { id: 'pending', label: 'Pending Approvals', icon: Clock, badge: pendingProps.length },
    { id: 'approved', label: 'Approved Properties', icon: CheckCircle2, badge: approvedProps.length },
    { id: 'rejected', label: 'Rejected Properties', icon: XCircle, badge: rejectedProps.length },
    { id: 'featured', label: 'Featured Properties', icon: Star, badge: featuredProps.length },
    { id: 'users', label: 'User Management', icon: Users, badge: allUsers.length },
    { id: 'agents', label: 'Agent Management', icon: UserCheck, badge: agents.length },
    { id: 'staff', label: 'Staff Management', icon: Shield, badge: staffList.length },
    { id: 'categories', label: 'Property Categories', icon: FolderKanban },
    { id: 'locations', label: 'Locations', icon: MapPin },
    { id: 'amenities', label: 'Amenities', icon: Tag },
    { id: 'inquiries', label: 'Customer Inquiries', icon: FileText, badge: allInquiries.length },
    { id: 'homepage', label: 'Homepage Management', icon: Sparkles },
    { id: 'banners', label: 'Banner Management', icon: Image },
    { id: 'media', label: 'Media Library', icon: Image },
    { id: 'content', label: 'Website Content', icon: FileText },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'audit', label: 'Audit Logs', icon: Activity },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ];

  const renderPropertyTable = (list: Property[], title: string) => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl text-[#242424]">{title}</h2>
        <button
          type="button"
          onClick={() => {
            setEditingProp(null);
            setCreatingProp(true);
          }}
          className="px-4 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer"
        >
          Add New Property
        </button>
      </div>

      {list.length === 0 ? (
        <div className="bg-white border border-[#EAE6DE] p-8 text-center text-sm text-[#77736C]">
          No properties in this queue.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((prop) => (
            <div
              key={prop.id}
              className="bg-white border border-[#EAE6DE] p-4 space-y-3"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider text-[#B89552]">
                    <span>{prop.approvalStatus}</span>
                    <span>·</span>
                    <span className="font-semibold text-[#161616]">
                      {(prop.marketStatus || 'available').toUpperCase()}
                    </span>
                    <span>·</span>
                    <span>{prop.listingPurpose}</span>
                    <span>·</span>
                    <span className="text-[#77736C]">{prop.propertyType}</span>
                    {prop.featured && <span className="text-[#242424] font-semibold">· Featured</span>}
                  </div>
                  <h3 className="font-serif text-lg font-medium text-[#242424]">{prop.title}</h3>
                  <p className="text-xs text-[#77736C] font-mono tabular-nums">
                    {formatCurrency(prop.price, prop.currency, prop.listingPurpose)} · {prop.location} · Owner: {prop.ownerName || prop.ownerId}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Market status for ${prop.title}`}
                    value={prop.marketStatus || 'available'}
                    onChange={async (e) => {
                      const next = e.target.value as MarketStatus;
                      await updatePropertyMarketStatus(prop.id, next);
                      await logAction(
                        'ADMIN_MARKET_STATUS',
                        'property',
                        prop.id,
                        `Set "${prop.title}" market status to ${next.toUpperCase()}`
                      );
                      setNotice(`"${prop.title}" marked as ${next.toUpperCase()}.`);
                    }}
                    className="bg-[#F8F6F1] border border-[#D6B56D]/60 px-2.5 py-1.5 text-xs font-medium text-[#242424] cursor-pointer"
                  >
                    <option value="available">Available</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                  </select>
                  {prop.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleApprove(prop)}
                      className="px-3 py-1.5 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await togglePropertyFeatured(prop, !prop.featured);
                      await logAction(
                        'TOGGLE_FEATURED',
                        'property',
                        prop.id,
                        `${prop.featured ? 'Unfeatured' : 'Featured'} "${prop.title}"`
                      );
                    }}
                    className="px-3 py-1.5 border border-[#D6B56D] text-xs font-medium cursor-pointer"
                  >
                    {prop.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatingProp(false);
                      setEditingProp(prop);
                    }}
                    className="px-3 py-1.5 border border-[#EAE6DE] text-xs cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deletePropertyListing(prop.id);
                      await logAction('ADMIN_DELETE_PROPERTY', 'property', prop.id, `Deleted "${prop.title}"`);
                    }}
                    className="px-3 py-1.5 border border-red-200 text-red-700 text-xs cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {prop.approvalStatus === 'pending' && (
                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#EAE6DE]">
                  <input
                    type="text"
                    placeholder="Optional rejection reason..."
                    value={rejectDraft[prop.id] || ''}
                    onChange={(e) =>
                      setRejectDraft((prev) => ({ ...prev, [prop.id]: e.target.value }))
                    }
                    className="flex-1 bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleReject(prop)}
                    className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-medium cursor-pointer"
                  >
                    Reject Listing
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-[#F8F6F1] min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* 21-Module Super Admin Sidebar */}
          <aside className="lg:w-64 shrink-0 bg-white border border-[#EAE6DE] p-4 max-h-[85vh] overflow-y-auto">
            <div className="pb-4 mb-3 border-b border-[#EAE6DE]">
              <p className="text-[11px] uppercase tracking-widest text-[#B89552] font-medium">
                {isSuperAdmin ? 'Owner Super Admin' : 'Staff Console'}
              </p>
              <p className="font-serif text-lg font-semibold text-[#242424] mt-0.5">
                Taqwa Control Desk
              </p>
            </div>
            <nav aria-label="Super Admin Navigation" className="space-y-0.5">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setEditingProp(null);
                      setCreatingProp(false);
                      setSection(item.id);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#242424] text-white'
                        : 'text-[#242424] hover:bg-[#F8F6F1]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D6B56D]' : 'text-[#77736C]'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && (
                      <span className="font-mono tabular-nums text-[11px] opacity-80">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Admin Panel */}
          <div className="flex-1 min-w-0 space-y-6">
            {notice && (
              <div className="bg-white border border-[#D6B56D] p-4 text-xs text-[#242424] flex items-center justify-between">
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice('')}
                  className="text-[#77736C] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {(creatingProp || editingProp) ? (
              <PropertyForm
                initialProperty={editingProp}
                isAdminMode
                onSave={handleAdminSaveProperty}
                onCancel={() => {
                  setCreatingProp(false);
                  setEditingProp(null);
                }}
              />
            ) : (
              <ArchitecturalTabPanel3D tabKey={section}>
                {section === 'overview' && (
                  <div className="space-y-6">
                    <div className="bg-white border border-[#EAE6DE] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h1 className="font-serif text-3xl text-[#242424]">
                          Executive Overview
                        </h1>
                        <p className="text-sm text-[#77736C]">
                          Cloud Firestore status:{' '}
                          {isFirestoreSeeded
                            ? 'Live marketplace collections active.'
                            : 'Click Initialize Catalog to write starter data into Firestore.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSeedDatabase}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#242424] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                      >
                        <Database className="w-4 h-4 text-[#D6B56D]" />
                        <span>Initialize / Sync Firestore Catalog</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        ['Total Properties', allProperties.length],
                        ['Pending Approvals', pendingProps.length],
                        ['Registered Users', allUsers.length],
                        ['Customer Inquiries', allInquiries.length],
                      ].map(([label, val]) => (
                        <div key={String(label)} className="bg-white border border-[#EAE6DE] p-5">
                          <span className="text-xs text-[#77736C]">{label}</span>
                          <span className="font-serif text-3xl font-semibold text-[#242424] font-mono tabular-nums block mt-1">
                            {val}
                          </span>
                        </div>
                      ))}
                    </div>

                    {pendingProps.length > 0 && renderPropertyTable(pendingProps, 'Pending Moderation Queue')}
                  </div>
                )}

                {section === 'all_properties' && renderPropertyTable(allProperties, 'All Properties')}
                {section === 'pending' && renderPropertyTable(pendingProps, 'Pending Approvals')}
                {section === 'approved' && renderPropertyTable(approvedProps, 'Approved Properties')}
                {section === 'rejected' && renderPropertyTable(rejectedProps, 'Rejected Properties')}
                {section === 'featured' && renderPropertyTable(featuredProps, 'Featured Properties')}

                {section === 'users' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-4">
                    <h2 className="font-serif text-2xl text-[#242424]">User Management</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#EAE6DE] text-[#77736C] uppercase">
                          <tr>
                            <th className="py-2 pr-4">Name</th>
                            <th className="py-2 pr-4">Email</th>
                            <th className="py-2 pr-4">Role</th>
                            <th className="py-2 pr-4">Status</th>
                            <th className="py-2">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EAE6DE]">
                          {allUsers.map((u) => (
                            <tr key={u.uid}>
                              <td className="py-3 pr-4 font-medium text-[#242424]">{u.fullName}</td>
                              <td className="py-3 pr-4 text-[#77736C]">{u.email}</td>
                              <td className="py-3 pr-4">
                                <select
                                  aria-label={`Role for ${u.email}`}
                                  disabled={!isSuperAdmin}
                                  value={u.role}
                                  onChange={async (e) => {
                                    const role = e.target.value as UserRole;
                                    await adminUpdateUser(u.uid, { role }, u);
                                    await logAction('UPDATE_USER_ROLE', 'user', u.uid, `Set ${u.email} role to ${role}`);
                                  }}
                                  className="bg-[#F8F6F1] border border-[#EAE6DE] px-2 py-1"
                                >
                                  <option value="visitor">visitor</option>
                                  <option value="owner">owner</option>
                                  <option value="agent">agent</option>
                                  <option value="staff">staff</option>
                                  <option value="super_admin">super_admin</option>
                                </select>
                              </td>
                              <td className="py-3 pr-4">{u.status}</td>
                              <td className="py-3">
                                {isSuperAdmin && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const nextStatus = u.status === 'active' ? 'suspended' : 'active';
                                      await adminUpdateUser(u.uid, { status: nextStatus }, u);
                                      await logAction('USER_STATUS', 'user', u.uid, `${nextStatus} ${u.email}`);
                                    }}
                                    className="px-2.5 py-1 border border-[#EAE6DE] hover:border-[#D6B56D] cursor-pointer"
                                  >
                                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {section === 'agents' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">Company Agent Management</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Agent Full Name"
                        value={newAgentName}
                        onChange={(e) => setNewAgentName(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Title / Specialization"
                        value={newAgentTitle}
                        onChange={(e) => setNewAgentTitle(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!newAgentName.trim()) return;
                          const id = `agent-${Date.now().toString(36)}`;
                          const ag: AgentProfile = {
                            id,
                            fullName: newAgentName.trim(),
                            title: newAgentTitle.trim() || 'Real Estate Advisor',
                            active: true,
                          };
                          await saveCollectionDoc('agents', id, ag as unknown as Record<string, unknown>);
                          setNewAgentName('');
                          setNewAgentTitle('');
                        }}
                        className="px-4 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                      >
                        Add Company Agent
                      </button>
                    </div>
                    <div className="divide-y divide-[#EAE6DE]">
                      {agents.map((ag) => (
                        <div key={ag.id} className="py-3 flex items-center justify-between text-sm">
                          <div>
                            <p className="font-medium text-[#242424]">{ag.fullName}</p>
                            <p className="text-xs text-[#77736C]">{ag.title}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteCollectionDoc('agents', ag.id)}
                            className="text-xs text-red-700 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'staff' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">Staff Management</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Staff Full Name"
                        value={newStaffName}
                        onChange={(e) => setNewStaffName(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <input
                        type="email"
                        placeholder="Staff Email"
                        value={newStaffEmail}
                        onChange={(e) => setNewStaffEmail(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        disabled={!isSuperAdmin}
                        onClick={async () => {
                          if (!newStaffName.trim() || !newStaffEmail.trim()) return;
                          const id = `staff-${Date.now().toString(36)}`;
                          await saveCollectionDoc('staff', id, {
                            id,
                            fullName: newStaffName.trim(),
                            email: newStaffEmail.trim(),
                            role: 'staff',
                            active: true,
                          });
                          setNewStaffName('');
                          setNewStaffEmail('');
                        }}
                        className="px-4 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer disabled:opacity-40"
                      >
                        Add Staff Member
                      </button>
                    </div>
                    <div className="divide-y divide-[#EAE6DE]">
                      {staffList.map((st) => (
                        <div key={st.id} className="py-3 flex items-center justify-between text-sm">
                          <div>
                            <p className="font-medium text-[#242424]">{st.fullName}</p>
                            <p className="text-xs text-[#77736C]">{st.email} · {st.role}</p>
                          </div>
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => deleteCollectionDoc('staff', st.id)}
                              className="text-xs text-red-700 cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'categories' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">Property Categories</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Category Name"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <select
                        value={newCatGroup}
                        onChange={(e) => setNewCatGroup(e.target.value as PropertyCategoryGroup)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      >
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                        <option value="Land">Land</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!newCatName.trim()) return;
                          const id = `cat-${Date.now().toString(36)}`;
                          const item: CategoryItem = {
                            id,
                            name: newCatName.trim(),
                            group: newCatGroup,
                            active: true,
                          };
                          await saveCollectionDoc('categories', id, item as unknown as Record<string, unknown>);
                          setNewCatName('');
                        }}
                        className="px-4 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                      >
                        Add Category
                      </button>
                    </div>
                    <div className="divide-y divide-[#EAE6DE]">
                      {categories.map((c) => (
                        <div key={c.id} className="py-2.5 flex items-center justify-between text-sm">
                          <span>{c.name} <span className="text-xs text-[#77736C]">({c.group})</span></span>
                          <button
                            type="button"
                            onClick={() => deleteCollectionDoc('categories', c.id)}
                            className="text-xs text-red-700 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'locations' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">Locations</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Location Name"
                        value={newLocName}
                        onChange={(e) => setNewLocName(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="District / Region"
                        value={newLocRegion}
                        onChange={(e) => setNewLocRegion(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!newLocName.trim()) return;
                          const id = `loc-${Date.now().toString(36)}`;
                          const item: LocationItem = {
                            id,
                            name: newLocName.trim(),
                            region: newLocRegion.trim(),
                            active: true,
                          };
                          await saveCollectionDoc('locations', id, item as unknown as Record<string, unknown>);
                          setNewLocName('');
                          setNewLocRegion('');
                        }}
                        className="px-4 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                      >
                        Add Location
                      </button>
                    </div>
                    <div className="divide-y divide-[#EAE6DE]">
                      {locations.map((loc) => (
                        <div key={loc.id} className="py-2.5 flex items-center justify-between text-sm">
                          <span>{loc.name} <span className="text-xs text-[#77736C]">· {loc.region}</span></span>
                          <button
                            type="button"
                            onClick={() => deleteCollectionDoc('locations', loc.id)}
                            className="text-xs text-red-700 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'amenities' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">Amenities</h2>
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Amenity Name"
                        value={newAmenityName}
                        onChange={(e) => setNewAmenityName(e.target.value)}
                        className="flex-1 bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!newAmenityName.trim()) return;
                          const id = `am-${Date.now().toString(36)}`;
                          const item: AmenityItem = { id, name: newAmenityName.trim(), active: true };
                          await saveCollectionDoc('amenities', id, item as unknown as Record<string, unknown>);
                          setNewAmenityName('');
                        }}
                        className="px-4 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                      >
                        Add Amenity
                      </button>
                    </div>
                    <div className="divide-y divide-[#EAE6DE]">
                      {amenities.map((am) => (
                        <div key={am.id} className="py-2.5 flex items-center justify-between text-sm">
                          <span>{am.name}</span>
                          <button
                            type="button"
                            onClick={() => deleteCollectionDoc('amenities', am.id)}
                            className="text-xs text-red-700 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'inquiries' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-4">
                    <h2 className="font-serif text-2xl text-[#242424]">Customer Inquiries</h2>
                    {allInquiries.length === 0 ? (
                      <p className="text-sm text-[#77736C]">No inquiries recorded yet.</p>
                    ) : (
                      allInquiries.map((inq) => (
                        <div key={inq.id} className="border border-[#EAE6DE] p-4 space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-medium text-sm text-[#242424]">
                              {inq.senderName} ({inq.senderEmail}) · {inq.inquiryType}
                            </span>
                            <select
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
                          {inq.propertyTitle && (
                            <p className="text-xs text-[#B89552]">Listing: {inq.propertyTitle}</p>
                          )}
                          <p className="text-sm text-[#77736C]">{inq.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {(section === 'homepage' || section === 'content') && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">
                      {section === 'homepage' ? 'Homepage Management' : 'Website Content Blocks'}
                    </h2>
                    {homepageContent.map((block) => (
                      <form
                        key={block.id}
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const fd = new FormData(e.currentTarget);
                          await saveCollectionDoc('homepageContent', block.id, {
                            id: block.id,
                            key: block.key,
                            title: String(fd.get('title') || ''),
                            subtitle: String(fd.get('subtitle') || ''),
                            body: String(fd.get('body') || ''),
                          });
                          setNotice(`Updated "${block.key}" content block.`);
                        }}
                        className="border border-[#EAE6DE] p-4 space-y-3"
                      >
                        <span className="text-xs uppercase tracking-wider text-[#B89552] font-medium">
                          Section: {block.key}
                        </span>
                        <input
                          name="title"
                          defaultValue={block.title}
                          className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                        />
                        <input
                          name="subtitle"
                          defaultValue={block.subtitle || ''}
                          className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                        />
                        {block.body !== undefined && (
                          <textarea
                            name="body"
                            rows={2}
                            defaultValue={block.body || ''}
                            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                          />
                        )}
                        <button
                          type="submit"
                          className="px-4 py-1.5 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                        >
                          Save Section
                        </button>
                      </form>
                    ))}
                  </div>
                )}

                {section === 'banners' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">Banner Management</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Banner Title"
                        value={newBannerTitle}
                        onChange={(e) => setNewBannerTitle(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Image URL"
                        value={newBannerImg}
                        onChange={(e) => setNewBannerImg(e.target.value)}
                        className="bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!newBannerTitle.trim()) return;
                          const id = `banner-${Date.now().toString(36)}`;
                          const b: BannerItem = {
                            id,
                            title: newBannerTitle.trim(),
                            imageUrl: newBannerImg.trim(),
                            placement: 'homepage_showcase',
                            active: true,
                          };
                          await saveCollectionDoc('banners', id, b as unknown as Record<string, unknown>);
                          setNewBannerTitle('');
                          setNewBannerImg('');
                        }}
                        className="px-4 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                      >
                        Add Banner
                      </button>
                    </div>
                    <div className="divide-y divide-[#EAE6DE]">
                      {banners.map((b) => (
                        <div key={b.id} className="py-3 flex items-center justify-between text-sm">
                          <span>{b.title}</span>
                          <button
                            type="button"
                            onClick={() => deleteCollectionDoc('banners', b.id)}
                            className="text-xs text-red-700 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'media' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">Media Library</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {GENERATED_MEDIA_LIBRARY.map((m) => (
                        <div key={m.id} className="border border-[#EAE6DE] p-3 space-y-2">
                          <div className="aspect-[16/10] bg-[#F4F1EA] overflow-hidden">
                            <img
                              src={m.url}
                              alt={m.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain block"
                            />
                          </div>
                          <p className="text-xs font-medium text-[#242424]">{m.label}</p>
                          <p className="text-[11px] font-mono text-[#77736C] truncate">{m.url}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'testimonials' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#242424]">Testimonials</h2>
                    <div className="space-y-3 border border-[#EAE6DE] p-4 bg-[#F8F6F1]">
                      <input
                        type="text"
                        placeholder="Author Name"
                        value={newTestName}
                        onChange={(e) => setNewTestName(e.target.value)}
                        className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={2}
                        placeholder="Client Quote"
                        value={newTestQuote}
                        onChange={(e) => setNewTestQuote(e.target.value)}
                        className="w-full bg-white border border-[#EAE6DE] px-3 py-2 text-sm"
                      />
                      <div className="flex items-center justify-between">
                        <label className="inline-flex items-center gap-2 text-xs text-[#242424]">
                          <input
                            type="checkbox"
                            checked={newTestIsDemo}
                            onChange={(e) => setNewTestIsDemo(e.target.checked)}
                          />
                          Mark as demonstration content
                        </label>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!newTestName.trim() || newTestQuote.trim().length < 10) return;
                            const id = `test-${Date.now().toString(36)}`;
                            const t: TestimonialItem = {
                              id,
                              authorName: newTestName.trim(),
                              quote: newTestQuote.trim(),
                              isDemo: newTestIsDemo,
                              published: true,
                            };
                            await saveCollectionDoc('testimonials', id, t as unknown as Record<string, unknown>);
                            setNewTestName('');
                            setNewTestQuote('');
                          }}
                          className="px-4 py-2 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                        >
                          Publish Testimonial
                        </button>
                      </div>
                    </div>
                    <div className="divide-y divide-[#EAE6DE]">
                      {testimonials.map((t) => (
                        <div key={t.id} className="py-3 flex items-start justify-between gap-4 text-sm">
                          <div>
                            <p className="font-medium text-[#242424]">
                              {t.authorName} {t.isDemo ? '(Demo)' : ''}
                            </p>
                            <p className="text-xs text-[#77736C] mt-1">{t.quote}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteCollectionDoc('testimonials', t.id)}
                            className="text-xs text-red-700 cursor-pointer shrink-0"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section === 'analytics' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-6">
                    <h2 className="font-serif text-2xl text-[#242424]">Reports &amp; Analytics</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                      <div className="border border-[#EAE6DE] p-4">
                        <span className="text-xs text-[#77736C] block">For Sale vs For Rent</span>
                        <p className="font-mono tabular-nums text-lg mt-1">
                          {allProperties.filter((p) => p.listingPurpose === 'sale').length} Sale ·{' '}
                          {allProperties.filter((p) => p.listingPurpose === 'rent').length} Rent
                        </p>
                      </div>
                      <div className="border border-[#EAE6DE] p-4">
                        <span className="text-xs text-[#77736C] block">Approval Rate</span>
                        <p className="font-mono tabular-nums text-lg mt-1">
                          {allProperties.length
                            ? Math.round((approvedProps.length / allProperties.length) * 100)
                            : 0}
                          % Approved
                        </p>
                      </div>
                      <div className="border border-[#EAE6DE] p-4">
                        <span className="text-xs text-[#77736C] block">Open Inquiries</span>
                        <p className="font-mono tabular-nums text-lg mt-1">
                          {allInquiries.filter((i) => i.status === 'new').length} New
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {section === 'audit' && (
                  <div className="bg-white border border-[#EAE6DE] p-6 space-y-4">
                    <h2 className="font-serif text-2xl text-[#242424]">Immutable Audit Logs</h2>
                    <div className="divide-y divide-[#EAE6DE] text-xs">
                      {auditLogs.length === 0 ? (
                        <p className="text-[#77736C]">No audit events recorded yet.</p>
                      ) : (
                        auditLogs.map((log) => (
                          <div key={log.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                            <span>
                              <strong className="text-[#242424]">{log.action}</strong> — {log.summary}
                            </span>
                            <span className="font-mono tabular-nums text-[#77736C]">
                              {log.actorEmail || log.actorId} · {new Date(log.createdAt).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {section === 'settings' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await saveCollectionDoc('siteSettings', 'public', {
                          ...settingsForm,
                          id: 'public',
                        });
                        await logAction('UPDATE_SITE_SETTINGS', 'siteSettings', 'public', 'Updated corporate contact and SEO settings');
                        setNotice('Website settings saved to Cloud Firestore.');
                      }}
                      className="bg-white border border-[#EAE6DE] p-6 space-y-4"
                    >
                      <h2 className="font-serif text-2xl text-[#242424]">
                        Website Contact &amp; Configuration Settings
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <label htmlFor="ws-company" className="block text-xs text-[#77736C] mb-1">
                            Company Name
                          </label>
                          <input
                            id="ws-company"
                            type="text"
                            value={settingsForm.companyName}
                            onChange={(e) =>
                              setSettingsForm((s) => ({ ...s, companyName: e.target.value }))
                            }
                            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2"
                          />
                        </div>
                        <div>
                          <label htmlFor="ws-email" className="block text-xs text-[#77736C] mb-1">
                            Contact Email
                          </label>
                          <input
                            id="ws-email"
                            type="email"
                            value={settingsForm.email || ''}
                            onChange={(e) =>
                              setSettingsForm((s) => ({ ...s, email: e.target.value }))
                            }
                            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2"
                          />
                        </div>
                        <div>
                          <label htmlFor="ws-phone" className="block text-xs text-[#77736C] mb-1">
                            Telephone
                          </label>
                          <input
                            id="ws-phone"
                            type="text"
                            value={settingsForm.phone || ''}
                            onChange={(e) =>
                              setSettingsForm((s) => ({ ...s, phone: e.target.value }))
                            }
                            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2"
                          />
                        </div>
                        <div>
                          <label htmlFor="ws-wa" className="block text-xs text-[#77736C] mb-1">
                            WhatsApp Number (with country code)
                          </label>
                          <input
                            id="ws-wa"
                            type="text"
                            value={settingsForm.whatsappNumber || ''}
                            onChange={(e) =>
                              setSettingsForm((s) => ({ ...s, whatsappNumber: e.target.value }))
                            }
                            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="ws-addr" className="block text-xs text-[#77736C] mb-1">
                            Office Address
                          </label>
                          <input
                            id="ws-addr"
                            type="text"
                            value={settingsForm.officeAddress || ''}
                            onChange={(e) =>
                              setSettingsForm((s) => ({ ...s, officeAddress: e.target.value }))
                            }
                            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-[#242424] text-white text-xs font-medium cursor-pointer"
                      >
                        Save Website Settings
                      </button>
                    </form>

                    {/* Future Payment Readiness Schema Architecture (Phase 10) */}
                    <div className="bg-white border border-[#EAE6DE] p-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-[#B89552]" />
                        <h3 className="font-serif text-xl text-[#242424]">
                          Future Monetization &amp; Subscription Schema (Phase 2 Ready)
                        </h3>
                      </div>
                      <p className="text-xs text-[#77736C]">
                        Payment checkout is disabled in v1. The Firestore collection{' '}
                        <code>subscriptionPlans</code> and backend readiness route are prepared for future bKash, Nagad, and Card billing.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {subscriptionPlans.map((plan) => (
                          <div key={plan.id} className="border border-[#EAE6DE] bg-[#F8F6F1] p-4 space-y-1 text-xs">
                            <p className="font-serif text-base font-semibold text-[#242424]">
                              {plan.name}
                            </p>
                            <p className="font-mono tabular-nums text-[#B89552]">
                              {plan.currency} {plan.price} / {plan.billingCycle}
                            </p>
                            <p className="text-[#77736C]">
                              Gateways: {(plan.supportedGateways || []).join(', ')}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </ArchitecturalTabPanel3D>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
