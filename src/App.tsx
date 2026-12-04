import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AuthProvider } from './contexts/AuthContext';
import { MarketplaceDataProvider } from './contexts/MarketplaceDataContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ArchitecturalPageTransition } from './components/motion/ArchitecturalReveal3D';
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { BuyPage } from './pages/BuyPage';
import { RentPage } from './pages/RentPage';
import { PropertyDetailsPage } from './pages/PropertyDetailsPage';
import { AuthPage } from './pages/AuthPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AboutPage, ContactPage, LegalPage, ServicesPage } from './pages/CorporatePages';
import { applyPageSeo } from './utils/seo';
import { buildTargetUrl, getCurrentNormalizedRoute } from './utils/routeHelper';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F6F1] flex items-center justify-center p-6">
          <div className="max-w-lg bg-white border border-[#EAE6DE] p-8 space-y-4 text-center">
            <h1 className="font-serif text-3xl text-[#242424]">
              Application Notice
            </h1>
            <p className="text-sm text-[#77736C]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-6 py-2.5 bg-[#161616] text-white text-sm font-medium cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppRouter() {
  const [route, setRoute] = useState(() => getCurrentNormalizedRoute());
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onLocationChange = () => {
      setRoute(getCurrentNormalizedRoute());
    };
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, []);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const navigate = (path: string) => {
    const targetUrl = buildTargetUrl(path);
    if (window.location.hash.startsWith('#/')) {
      window.location.hash = path.startsWith('/') ? path : `/${path}`;
    } else {
      window.history.pushState({}, '', targetUrl);
    }
    setRoute(getCurrentNormalizedRoute());
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const { pathname, search: searchPart } = route;
  const searchParams = new URLSearchParams(searchPart);

  useEffect(() => {
    if (pathname === '/' || pathname === '') {
      applyPageSeo({
        title: 'Taqwa Realtor Homes Ltd. – Luxury Real Estate & Property Marketplace',
        description:
          'Discover extraordinary residential villas, penthouses, commercial estates, and curated land investments with Taqwa Realtor Homes Ltd.',
        canonicalPath: '/',
      });
    } else if (pathname === '/properties') {
      applyPageSeo({
        title: 'Our Properties – Taqwa Realtor Homes Ltd.',
        description:
          'Search verified luxury apartments, villas, commercial buildings, office spaces, and land parcels for sale or rent.',
        canonicalPath: '/properties',
      });
    } else if (pathname === '/buy') {
      applyPageSeo({
        title: 'Buy Properties – Taqwa Realtor Homes Ltd.',
        description:
          'Acquire freehold luxury villas, architectural residences, commercial buildings, and development plots through Taqwa Realtor Homes Ltd.',
        canonicalPath: '/buy',
      });
    } else if (pathname === '/rent') {
      applyPageSeo({
        title: 'Rent Properties – Taqwa Realtor Homes Ltd.',
        description:
          'Lease turnkey executive residences, diplomatic villas, and Grade-A office spaces through Taqwa Realtor Homes Ltd.',
        canonicalPath: '/rent',
      });
    } else if (pathname === '/about') {
      applyPageSeo({
        title: 'About Us – Taqwa Realtor Homes Ltd.',
        description:
          'Learn about Taqwa Realtor Homes Ltd. architectural stewardship, locations served, advisory team, and client perspectives.',
        canonicalPath: '/about',
      });
    } else if (pathname === '/services') {
      applyPageSeo({
        title: 'Services – Taqwa Realtor Homes Ltd.',
        description:
          'Property buying assistance, selling representation, corporate leasing, investment advisory, and architectural consultation.',
        canonicalPath: '/services',
      });
    } else if (pathname === '/contact') {
      applyPageSeo({
        title: 'Contact Our Team – Taqwa Realtor Homes Ltd.',
        description:
          'Reach Taqwa Realtor Homes Ltd. private advisory desk for viewings, acquisitions, and property listings.',
        canonicalPath: '/contact',
      });
    }
  }, [pathname]);

  let content: React.ReactNode;
  if (pathname === '/' || pathname === '') {
    content = <HomePage onNavigate={navigate} />;
  } else if (pathname === '/properties') {
    content = <MarketplacePage queryString={searchPart} onNavigate={navigate} />;
  } else if (pathname === '/buy') {
    content = <BuyPage queryString={searchPart} onNavigate={navigate} />;
  } else if (pathname === '/rent') {
    content = <RentPage queryString={searchPart} onNavigate={navigate} />;
  } else if (pathname.startsWith('/properties/')) {
    const slug = pathname.replace('/properties/', '').replace(/\/$/, '');
    content = <PropertyDetailsPage slug={slug} onNavigate={navigate} />;
  } else if (pathname === '/auth') {
    const mode = searchParams.get('mode') === 'register' ? 'register' : 'login';
    content = <AuthPage initialMode={mode} onNavigate={navigate} />;
  } else if (pathname === '/dashboard') {
    content = (
      <UserDashboardPage
        initialTab={searchParams.get('tab') || undefined}
        onNavigate={navigate}
      />
    );
  } else if (pathname === '/admin') {
    content = <AdminDashboardPage onNavigate={navigate} />;
  } else if (pathname === '/about') {
    content = <AboutPage onNavigate={navigate} />;
  } else if (pathname === '/services') {
    content = <ServicesPage onNavigate={navigate} />;
  } else if (pathname === '/contact') {
    content = <ContactPage />;
  } else if (pathname === '/privacy') {
    content = <LegalPage type="privacy" />;
  } else if (pathname === '/terms') {
    content = <LegalPage type="terms" />;
  } else {
    content = <HomePage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#242424]">
      {quotaExceeded && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-300 px-4 py-2 text-xs text-amber-900 flex items-center justify-between gap-3 sticky top-0 z-50"
        >
          <span>
            Google Maps demo key quota or authorization limit reached. District coordinates remain interactive on the Enclave Atlas.{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noreferrer"
              className="underline font-medium"
            >
              Upgrade / Quota Guide
            </a>
          </span>
          <button
            type="button"
            onClick={() => setQuotaExceeded(false)}
            className="text-amber-900 font-medium underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
      <Header currentPath={pathname} onNavigate={navigate} />
      <main className="flex-1 overflow-x-clip">
        <ArchitecturalPageTransition transitionKey={pathname || '/'}>
          {content}
        </ArchitecturalPageTransition>
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <MarketplaceDataProvider>
            <AppRouter />
          </MarketplaceDataProvider>
        </AuthProvider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
