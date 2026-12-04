import { useEffect, useState } from 'react';
import { ImagePlus, Plus, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useMarketplaceData } from '../../contexts/MarketplaceDataContext';
import {
  getCloudinaryStatus,
  uploadPropertyImageToCloudinary,
} from '../../services/cloudinaryService';
import type {
  ApprovalStatus,
  ListingPurpose,
  MarketStatus,
  Property,
  PropertyType,
} from '../../types/domain';
import {
  ALL_PROPERTY_TYPES,
  createUniqueSlug,
  validatePropertyPayload,
} from '../../utils/propertyLogic';
import { GoldenHoverButton } from '../ornaments/GoldenHoverButton';

interface PropertyFormProps {
  initialProperty?: Property | null;
  isAdminMode?: boolean;
  onSave: (
    payload: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>,
    existing?: Property | null
  ) => Promise<void>;
  onCancel?: () => void;
}

export function PropertyForm({
  initialProperty,
  isAdminMode = false,
  onSave,
  onCancel,
}: PropertyFormProps) {
  const { firebaseUser, profile } = useAuth();
  const { amenities, locations, siteSettings } = useMarketplaceData();

  const [title, setTitle] = useState(initialProperty?.title || '');
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initialProperty?.propertyType || 'Villas'
  );
  const [listingPurpose, setListingPurpose] = useState<ListingPurpose>(
    initialProperty?.listingPurpose || 'sale'
  );
  const [marketStatus, setMarketStatus] = useState<MarketStatus>(
    initialProperty?.marketStatus || 'available'
  );
  const [price, setPrice] = useState(initialProperty ? String(initialProperty.price) : '');
  const [currency, setCurrency] = useState(
    initialProperty?.currency || siteSettings.defaultCurrency || 'USD'
  );
  const [location, setLocation] = useState(
    initialProperty?.location || locations[0]?.name || ''
  );
  const [address, setAddress] = useState(initialProperty?.address || '');
  const [latitude, setLatitude] = useState(
    initialProperty?.latitude !== undefined ? String(initialProperty.latitude) : ''
  );
  const [longitude, setLongitude] = useState(
    initialProperty?.longitude !== undefined ? String(initialProperty.longitude) : ''
  );
  const [description, setDescription] = useState(initialProperty?.description || '');
  const [bedrooms, setBedrooms] = useState(
    initialProperty?.bedrooms !== undefined ? String(initialProperty.bedrooms) : '3'
  );
  const [bathrooms, setBathrooms] = useState(
    initialProperty?.bathrooms !== undefined ? String(initialProperty.bathrooms) : '3'
  );
  const [floorArea, setFloorArea] = useState(
    initialProperty?.floorArea !== undefined ? String(initialProperty.floorArea) : '3200'
  );
  const [landArea, setLandArea] = useState(
    initialProperty?.landArea !== undefined ? String(initialProperty.landArea) : '0'
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    initialProperty?.amenities || []
  );
  const [imageUrls, setImageUrls] = useState<string[]>(initialProperty?.imageUrls || []);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState(initialProperty?.videoUrl || '');
  const [ownerName, setOwnerName] = useState(
    initialProperty?.ownerName || profile?.fullName || ''
  );
  const [contactPhone, setContactPhone] = useState(
    initialProperty?.contactPhone || profile?.phone || ''
  );
  const [contactEmail, setContactEmail] = useState(
    initialProperty?.contactEmail || profile?.email || ''
  );

  const [cloudinaryReady, setCloudinaryReady] = useState<boolean | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    void getCloudinaryStatus().then((st) => setCloudinaryReady(st.configured));
  }, []);

  const toggleAmenity = (name: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadNotice('');
    setUploading(true);
    const added: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const res = await uploadPropertyImageToCloudinary(file);
        added.push(res.url);
      }
      setImageUrls((prev) => [...prev, ...added].slice(0, 20));
      setUploadNotice(`Uploaded ${added.length} photograph(s) to Cloudinary.`);
    } catch (err) {
      setUploadNotice(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addManualImage = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    setImageUrls((prev) => [...prev, trimmed].slice(0, 20));
    setManualImageUrl('');
  };

  const handleSubmit = async (targetStatus: ApprovalStatus) => {
    setSubmitError('');
    const candidate: Partial<Property> = {
      title,
      description,
      propertyType,
      listingPurpose,
      price: Number(price),
      currency,
      location,
      address,
      videoUrl: videoUrl.trim() || undefined,
    };

    const validation = validatePropertyPayload(candidate);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    if (!firebaseUser) {
      setSubmitError('You must be signed in to submit a property.');
      return;
    }

    setSubmitting(true);
    try {
      const slug = initialProperty?.slug || createUniqueSlug(title);
      await onSave(
        {
          title: title.trim(),
          slug,
          description: description.trim(),
          propertyType,
          listingPurpose,
          price: Number(price),
          currency,
          location: location.trim(),
          address: address.trim(),
          latitude: latitude ? Number(latitude) : undefined,
          longitude: longitude ? Number(longitude) : undefined,
          bedrooms: Number(bedrooms || 0),
          bathrooms: Number(bathrooms || 0),
          floorArea: Number(floorArea || 0),
          landArea: Number(landArea || 0),
          amenities: selectedAmenities,
          imageUrls,
          videoUrl: videoUrl.trim() || undefined,
          ownerId: initialProperty?.ownerId || firebaseUser.uid,
          ownerName: ownerName.trim() || profile?.fullName || 'Property Owner',
          contactPhone: contactPhone.trim() || undefined,
          contactEmail: contactEmail.trim() || undefined,
          agentId: initialProperty?.agentId,
          approvalStatus: isAdminMode ? targetStatus : targetStatus === 'draft' ? 'draft' : 'pending',
          marketStatus,
          featured: isAdminMode ? initialProperty?.featured ?? false : false,
        },
        initialProperty
      );
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save property listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-[#EAE6DE] p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between border-b border-[#EAE6DE] pb-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#242424]">
            {initialProperty ? 'Edit Property Listing' : 'Submit New Property'}
          </h2>
          <p className="text-xs text-[#77736C] mt-1">
            {isAdminMode
              ? 'Administrative listing editor.'
              : 'Submitted properties enter pending moderation and publish publicly after owner approval.'}
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-medium text-[#77736C] hover:text-[#242424] cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label htmlFor="pf-title" className="block text-xs font-medium text-[#77736C] mb-1">
            Property Title *
          </label>
          <input
            id="pf-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., The Crescent Limestone Residence"
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#D6B56D] focus:outline-none"
          />
          {errors.title && <p className="text-xs text-red-700 mt-1">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="pf-type" className="block text-xs font-medium text-[#77736C] mb-1">
            Property Type *
          </label>
          <select
            id="pf-type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value as PropertyType)}
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
          >
            {ALL_PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pf-purpose" className="block text-xs font-medium text-[#77736C] mb-1">
            Listing Purpose *
          </label>
          <select
            id="pf-purpose"
            value={listingPurpose}
            onChange={(e) => setListingPurpose(e.target.value as ListingPurpose)}
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
          >
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
          </select>
        </div>

        <div>
          <label htmlFor="pf-market-status" className="block text-xs font-medium text-[#77736C] mb-1">
            Market Availability Status
          </label>
          <select
            id="pf-market-status"
            value={marketStatus}
            onChange={(e) => setMarketStatus(e.target.value as MarketStatus)}
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
          >
            <option value="available">Available (Active Listing)</option>
            <option value="sold">Sold (Completed Acquisition)</option>
            <option value="rented">Rented (Lease Secured)</option>
          </select>
        </div>

        <div>
          <label htmlFor="pf-price" className="block text-xs font-medium text-[#77736C] mb-1">
            Price *
          </label>
          <input
            id="pf-price"
            type="number"
            min={1}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm font-mono tabular-nums"
          />
          {errors.price && <p className="text-xs text-red-700 mt-1">{errors.price}</p>}
        </div>

        <div>
          <label htmlFor="pf-currency" className="block text-xs font-medium text-[#77736C] mb-1">
            Currency *
          </label>
          <select
            id="pf-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
          >
            <option value="USD">USD ($)</option>
            <option value="BDT">BDT (৳)</option>
            <option value="GBP">GBP (£)</option>
            <option value="EUR">EUR (€)</option>
            <option value="AED">AED</option>
          </select>
        </div>

        <div>
          <label htmlFor="pf-location" className="block text-xs font-medium text-[#77736C] mb-1">
            Location / District *
          </label>
          <input
            id="pf-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Gulshan North"
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
          />
          {errors.location && <p className="text-xs text-red-700 mt-1">{errors.location}</p>}
        </div>

        <div>
          <label htmlFor="pf-address" className="block text-xs font-medium text-[#77736C] mb-1">
            Street Address *
          </label>
          <input
            id="pf-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g., Road 71, House 14"
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
          />
          {errors.address && <p className="text-xs text-red-700 mt-1">{errors.address}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pf-beds" className="block text-xs font-medium text-[#77736C] mb-1">
              Bedrooms
            </label>
            <input
              id="pf-beds"
              type="number"
              min={0}
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="pf-baths" className="block text-xs font-medium text-[#77736C] mb-1">
              Bathrooms
            </label>
            <input
              id="pf-baths"
              type="number"
              min={0}
              value={bathrooms}
              onChange={(e) => setBathrooms(e.target.value)}
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pf-floor" className="block text-xs font-medium text-[#77736C] mb-1">
              Floor Area (sq ft)
            </label>
            <input
              id="pf-floor"
              type="number"
              min={0}
              value={floorArea}
              onChange={(e) => setFloorArea(e.target.value)}
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="pf-land" className="block text-xs font-medium text-[#77736C] mb-1">
              Land Area (sq ft)
            </label>
            <input
              id="pf-land"
              type="number"
              min={0}
              value={landArea}
              onChange={(e) => setLandArea(e.target.value)}
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pf-lat" className="block text-xs font-medium text-[#77736C] mb-1">
              Latitude (Optional)
            </label>
            <input
              id="pf-lat"
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="23.7925"
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="pf-lng" className="block text-xs font-medium text-[#77736C] mb-1">
              Longitude (Optional)
            </label>
            <input
              id="pf-lng"
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="90.4078"
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="pf-video" className="block text-xs font-medium text-[#77736C] mb-1">
            Architectural Video URL (Optional)
          </label>
          <input
            id="pf-video"
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://..."
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm"
          />
          {errors.videoUrl && <p className="text-xs text-red-700 mt-1">{errors.videoUrl}</p>}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="pf-desc" className="block text-xs font-medium text-[#77736C] mb-1">
            Property Description *
          </label>
          <textarea
            id="pf-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe architectural materials, spatial flow, views, and surroundings..."
            className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3.5 py-2.5 text-sm focus:bg-white focus:border-[#D6B56D] focus:outline-none"
          />
          {errors.description && (
            <p className="text-xs text-red-700 mt-1">{errors.description}</p>
          )}
        </div>

        {/* Amenities Selection */}
        <div className="md:col-span-2 space-y-2">
          <span className="block text-xs font-medium text-[#77736C]">Amenities</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {amenities.filter((a) => a.active).map((am) => {
              const checked = selectedAmenities.includes(am.name);
              return (
                <button
                  key={am.id}
                  type="button"
                  onClick={() => toggleAmenity(am.name)}
                  className={`px-3 py-2 text-xs text-left border transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[#242424] text-white border-[#242424]'
                      : 'bg-[#F8F6F1] text-[#242424] border-[#EAE6DE] hover:border-[#D6B56D]'
                  }`}
                >
                  {am.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Property Image Uploads (Cloudinary + URL) */}
        <div className="md:col-span-2 space-y-3 border-t border-[#EAE6DE] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="block text-xs font-medium text-[#242424]">
                Property Photographs (Up to 20 images · JPG/PNG/WebP max 8 MB)
              </span>
              <span className="text-[11px] text-[#77736C]">
                {cloudinaryReady
                  ? 'Cloudinary signed upload is active.'
                  : 'Cloudinary server secrets are optional; you may also paste hosted photograph URLs.'}
              </span>
            </div>

            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#F8F6F1] border border-[#D6B56D] text-[#242424] hover:bg-white cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#B89552]" />
              <span>{uploading ? 'Uploading...' : 'Upload via Cloudinary'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <label htmlFor="pf-img-url" className="sr-only">
              Add photograph URL
            </label>
            <input
              id="pf-img-url"
              type="text"
              value={manualImageUrl}
              onChange={(e) => setManualImageUrl(e.target.value)}
              placeholder="Or paste an image URL (./assets/images/... or https://...)"
              className="flex-1 bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={addManualImage}
              className="inline-flex items-center gap-1 px-4 py-2 bg-white border border-[#EAE6DE] hover:border-[#D6B56D] text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add URL</span>
            </button>
          </div>

          {uploadNotice && (
            <p className="text-xs text-[#B89552] bg-[#F8F6F1] border border-[#EAE6DE] p-2.5">
              {uploadNotice}
            </p>
          )}

          {imageUrls.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {imageUrls.map((url, idx) => (
                <div key={url + idx} className="relative aspect-[16/10] border border-[#EAE6DE] bg-[#F4F1EA]">
                  <img
                    src={url}
                    alt={`Uploaded view ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain block"
                  />
                  <button
                    type="button"
                    aria-label={`Remove photograph ${idx + 1}`}
                    onClick={() =>
                      setImageUrls((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1.5 right-1.5 p-1 bg-white/90 text-[#242424] hover:text-red-700 border border-[#EAE6DE] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-[#EAE6DE] p-6 text-center text-xs text-[#77736C] flex flex-col items-center gap-2">
              <ImagePlus className="w-5 h-5 text-[#B89552]" />
              <span>No photographs attached yet.</span>
            </div>
          )}
        </div>

        {/* Contact Info */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#EAE6DE] pt-5">
          <div>
            <label htmlFor="pf-cname" className="block text-xs font-medium text-[#77736C] mb-1">
              Contact Name
            </label>
            <input
              id="pf-cname"
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pf-cphone" className="block text-xs font-medium text-[#77736C] mb-1">
              Contact Phone / WhatsApp
            </label>
            <input
              id="pf-cphone"
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pf-cemail" className="block text-xs font-medium text-[#77736C] mb-1">
              Contact Email
            </label>
            <input
              id="pf-cemail"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full bg-[#F8F6F1] border border-[#EAE6DE] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {submitError && (
        <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
          {submitError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#EAE6DE]">
        {!isAdminMode && (
          <GoldenHoverButton
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={() => handleSubmit('draft')}
          >
            Save as Draft
          </GoldenHoverButton>
        )}

        <GoldenHoverButton
          type="button"
          variant="primary"
          disabled={submitting}
          onClick={() =>
            handleSubmit(
              isAdminMode
                ? initialProperty?.approvalStatus || 'approved'
                : 'pending'
            )
          }
        >
          {submitting
            ? 'Saving...'
            : initialProperty
            ? 'Save Changes'
            : isAdminMode
            ? 'Publish Property'
            : 'Submit for Approval'}
        </GoldenHoverButton>
      </div>
    </div>
  );
}
