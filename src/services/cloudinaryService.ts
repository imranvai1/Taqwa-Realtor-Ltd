import { auth } from '../lib/firebase';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export interface UploadedImageResult {
  url: string;
  thumbnailUrl: string;
  publicId?: string;
}

export interface CloudinaryStatus {
  configured: boolean;
  cloudName: string | null;
  maxFileSizeBytes: number;
  allowedFormats: string[];
}

export async function getCloudinaryStatus(): Promise<CloudinaryStatus> {
  const res = await fetch('/api/cloudinary/status');
  if (!res.ok) {
    return {
      configured: false,
      cloudName: null,
      maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
      allowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
    };
  }
  return res.json();
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return `Unsupported format (${file.type || 'unknown'}). Allowed: JPG, PNG, WebP.`;
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File "${file.name}" exceeds the 8 MB limit.`;
  }
  return null;
}

export async function uploadPropertyImageToCloudinary(
  file: File,
  folder = 'takwa_properties'
): Promise<UploadedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to upload property photographs.');
  }

  const idToken = await user.getIdToken();

  const signRes = await fetch('/api/cloudinary/sign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ folder }),
  });

  const signData = await signRes.json();
  if (!signRes.ok || !signData.configured) {
    throw new Error(
      signData.error ||
        'Cloudinary upload is not configured. Configure CLOUDINARY_* server environment variables or paste a hosted image URL.'
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', signData.apiKey);
  formData.append('timestamp', String(signData.timestamp));
  formData.append('signature', signData.signature);
  formData.append('folder', signData.folder);
  if (signData.transformation) {
    formData.append('transformation', signData.transformation);
  }

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const uploadJson = await uploadRes.json();
  if (!uploadRes.ok || !uploadJson.secure_url) {
    throw new Error(uploadJson.error?.message || 'Cloudinary upload failed.');
  }

  const secureUrl: string = uploadJson.secure_url;
  const thumbnailUrl = secureUrl.replace('/upload/', '/upload/c_fill,w_600,h_450,q_auto,f_auto/');

  return {
    url: secureUrl,
    thumbnailUrl,
    publicId: uploadJson.public_id,
  };
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !publicId) return;
  const idToken = await user.getIdToken();
  await fetch('/api/cloudinary/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ publicId }),
  });
}
