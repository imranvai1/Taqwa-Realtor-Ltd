/**
 * Utility to resolve asset URLs across different deployment targets:
 * - Local Vite dev server
 * - Custom root domain (e.g. https://taqwarealtor.com/)
 * - GitHub Pages subfolder (e.g. https://<username>.github.io/<repo>/)
 */
export function resolveAssetUrl(url: string | undefined | null): string {
  if (!url) {
    return './assets/images/villa_courtyard_estate_1794701586281.jpg';
  }

  // Preserve absolute external URLs (e.g. Cloudinary, Unsplash, Firebase Storage, data URLs)
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }

  // Extract the filename from local asset paths
  const filename = url.split('/').pop();
  if (filename && filename.includes('.')) {
    // Return relative path so it resolves correctly on any GitHub Pages subpath
    return `./assets/images/${filename}`;
  }

  // Fallback cleanly
  return url.startsWith('/') ? `.${url}` : url;
}
