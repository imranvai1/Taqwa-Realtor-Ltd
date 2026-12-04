import { detectBasePath } from './routeHelper';

const DEFAULT_FALLBACK_FILENAME = 'villa_courtyard_estate_1794701586281.jpg';

/**
 * Resolves architectural image & media URLs reliably across every deployment environment:
 * - Local Vite dev server (http://localhost:3000)
 * - Custom root domains (https://taqwarealtor.com)
 * - GitHub Pages repository subpaths (https://user.github.io/Taqwa-Realtor-Ltd/)
 * - GitHub Pages /docs builds (https://user.github.io/Taqwa-Realtor-Ltd/docs/)
 * - Nested SPA routes (/properties/the-aurelia-villa)
 * - Legacy Firestore records seeded with `/src/assets/images/...` or `/assets/images/...`
 */
export function resolveAssetUrl(url: string | undefined | null): string {
  const trimmed = (url || '').trim();
  if (!trimmed) {
    return resolveLocalImageFilename(DEFAULT_FALLBACK_FILENAME);
  }

  // Preserve absolute external URLs (Cloudinary, Firebase Storage, HTTPS, data/blob URIs)
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  // Normalize any local architectural image path (`/src/assets/images/...`, `/assets/images/...`, `./assets/images/...`)
  const localAssetMatch = trimmed.match(/(?:^|\/)(?:src\/)?assets\/images\/([^?#]+)/i);
  if (localAssetMatch && localAssetMatch[1]) {
    return resolveLocalImageFilename(localAssetMatch[1]);
  }

  return trimmed;
}

function resolveLocalImageFilename(filename: string): string {
  if (typeof window !== 'undefined') {
    // In Vite production builds, `import.meta.url` points to `<origin>/<basePath>/assets/index-<hash>.js`.
    // Avoid `new URL(..., import.meta.url)` because Vite's static bundler rewrites dynamic template URLs.
    const moduleUrl = typeof import.meta !== 'undefined' && import.meta.url ? import.meta.url : '';
    const assetsIdx = moduleUrl.lastIndexOf('/assets/');
    if (assetsIdx !== -1 && /\/assets\/[^/]+\.js/i.test(moduleUrl)) {
      return `${moduleUrl.slice(0, assetsIdx)}/assets/images/${filename}`;
    }

    // In Vite dev server (`http://localhost:3000`) or custom base paths, anchor to detected base path
    const basePath = detectBasePath();
    return `${basePath}/assets/images/${filename}`;
  }

  return `./assets/images/${filename}`;
}
