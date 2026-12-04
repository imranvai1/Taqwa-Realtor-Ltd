export interface SeoMetadataInput {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: string;
  structuredData?: Record<string, unknown>;
}

export function applyPageSeo({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  structuredData,
}: SeoMetadataInput): void {
  document.title = title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

  const canonicalUrl =
    window.location.origin + (canonicalPath ?? window.location.pathname);
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', canonicalUrl);

  const ldId = 'takwa-dynamic-jsonld';
  let script = document.getElementById(ldId) as HTMLScriptElement | null;
  if (structuredData) {
    if (!script) {
      script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);
  } else if (script) {
    script.remove();
  }
}
