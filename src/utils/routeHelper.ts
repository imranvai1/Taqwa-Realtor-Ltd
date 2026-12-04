/**
 * Route resolution helper for Taqwa Realtor Homes Ltd.
 * Supports:
 * - Direct paths on custom root domains (e.g., https://taqwarealtor.com/buy)
 * - Local AI Studio and dev environments (e.g., http://localhost:3000/buy)
 * - GitHub Pages subpaths (e.g., https://<user>.github.io/<repo>/buy)
 * - GitHub Pages /docs subfolder (e.g., https://<user>.github.io/<repo>/docs/buy)
 * - Hash routing (e.g., https://<user>.github.io/<repo>/#/buy)
 * - GitHub Pages 404 SPA redirect parameter (e.g., /?p=/buy)
 */

export function detectBasePath(): string {
  if (typeof window === 'undefined') return '';
  const pathname = window.location.pathname;
  const knownRootRoutes = [
    'properties',
    'buy',
    'rent',
    'about',
    'services',
    'contact',
    'auth',
    'dashboard',
    'admin',
    'privacy',
    'terms',
  ];
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return '';

  // If first segment is repository name (e.g. 'Taqwa-Realtor-Ltd')
  if (!knownRootRoutes.includes(segments[0])) {
    if (segments.length > 1 && segments[1] === 'docs') {
      return '/' + segments[0] + '/docs';
    }
    return '/' + segments[0];
  }

  // If deployed at root /docs/
  if (segments[0] === 'docs') {
    return '/docs';
  }

  return '';
}

export function getCurrentNormalizedRoute(): { pathname: string; search: string } {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }

  // 1. Check if redirected by 404.html via ?p= query
  const urlParams = new URLSearchParams(window.location.search);
  const pParam = urlParams.get('p');
  if (pParam) {
    const [pPath, pSearch = ''] = pParam.split('?');
    return {
      pathname: pPath.startsWith('/') ? pPath : `/${pPath}`,
      search: pSearch ? `?${pSearch}` : '',
    };
  }

  // 2. Check hash route (e.g. #/buy or #/properties)
  const hash = window.location.hash;
  if (hash && hash.startsWith('#/')) {
    const [hPath, hSearch = ''] = hash.slice(1).split('?');
    return { pathname: hPath, search: hSearch ? `?${hSearch}` : '' };
  }

  // 3. Check regular pathname, stripping repository base path if present
  const basePath = detectBasePath();
  let path = window.location.pathname;
  if (basePath && path.startsWith(basePath)) {
    path = path.slice(basePath.length) || '/';
  }
  if (!path.startsWith('/')) {
    path = '/' + path;
  }

  return { pathname: path, search: window.location.search };
}

export function buildTargetUrl(targetRoute: string): string {
  if (typeof window === 'undefined') return targetRoute;
  const basePath = detectBasePath();
  const cleanTarget = targetRoute.startsWith('/') ? targetRoute : `/${targetRoute}`;

  // If page was loaded with a hash route, maintain hash routing for static host compatibility
  if (window.location.hash.startsWith('#/')) {
    return `${basePath || ''}/#${cleanTarget}`;
  }

  return `${basePath}${cleanTarget}`;
}
