import { useEffect, useState } from 'react';
import { ChevronDown, Menu, Search, User, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useAuth } from '../../contexts/AuthContext';
import { TakwaLogo } from '../brand/TakwaLogo';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { firebaseUser, profile, isAdmin } = useAuth();
  const prefersReduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [propertiesMenuOpen, setPropertiesMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (path: string) => {
    setMobileOpen(false);
    setPropertiesMenuOpen(false);
    setSearchOpen(false);
    onNavigate(path);
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    setSearchOpen(false);
    onNavigate(q ? `/properties?keyword=${encodeURIComponent(q)}` : '/properties');
  };

  const isHome = currentPath === '/';

  const navClass = (active: boolean) =>
    `relative whitespace-nowrap shrink-0 py-1.5 transition-colors ${
      active
        ? 'text-[#242424] font-semibold'
        : 'text-[#77736C] hover:text-[#242424]'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 border-b ${
        scrolled || !isHome
          ? 'bg-white/95 backdrop-blur-md border-[#EAE6DE] shadow-[0_6px_24px_-16px_rgba(22,22,22,0.12)]'
          : 'bg-white/92 backdrop-blur-sm border-[#EAE6DE]/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3">
        {/* Left: Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="shrink-0 focus-visible:outline-[#B89552]"
          aria-label="Taqwa Realtor Homes Ltd. Home"
        >
          <TakwaLogo />
        </a>

        {/* Center: Clean Single-Line Navigation across Dedicated Pages */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] xl:text-[14px] font-medium text-[#242424]"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className={navClass(currentPath === '/' || currentPath === '')}
          >
            <span>Home</span>
            {(currentPath === '/' || currentPath === '') && (
              <motion.span
                layoutId="header-active-underline"
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#1C1C1C]"
              />
            )}
          </a>

          <div
            className="relative"
            style={{ perspective: '1000px' }}
            onMouseEnter={() => setPropertiesMenuOpen(true)}
            onMouseLeave={() => setPropertiesMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => handleNav('/properties')}
              aria-expanded={propertiesMenuOpen}
              className={`inline-flex items-center gap-1 cursor-pointer ${navClass(
                currentPath.startsWith('/properties')
              )}`}
            >
              <span>Our Properties</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  propertiesMenuOpen ? 'rotate-180 text-[#B89552]' : ''
                }`}
              />
              {currentPath.startsWith('/properties') && (
                <motion.span
                  layoutId="header-active-underline"
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#1C1C1C]"
                />
              )}
            </button>

            <AnimatePresence>
              {propertiesMenuOpen && (
                <motion.div
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: -6, rotateX: -12, scale: 0.97 }
                  }
                  animate={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, rotateX: 0, scale: 1 }
                  }
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: -4, rotateX: -8, scale: 0.98 }
                  }
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  style={{ transformOrigin: 'top center' }}
                  className="absolute left-0 top-full pt-2 w-64 z-50"
                >
                  <div className="bg-white border border-[#EAE6DE] shadow-[0_18px_40px_-14px_rgba(20,20,20,0.22)] py-2">
                    <button
                      type="button"
                      onClick={() => handleNav('/properties')}
                      className="w-full text-left px-4 py-2.5 text-sm text-[#242424] hover:bg-[#F8F6F1] transition-colors cursor-pointer"
                    >
                      All Properties
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/buy')}
                      className="w-full text-left px-4 py-2.5 text-sm text-[#242424] hover:bg-[#F8F6F1] transition-colors cursor-pointer"
                    >
                      Buy Luxury Real Estate
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/rent')}
                      className="w-full text-left px-4 py-2.5 text-sm text-[#242424] hover:bg-[#F8F6F1] transition-colors cursor-pointer"
                    >
                      Rent Executive Homes
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleNav(firebaseUser ? '/dashboard?tab=add' : '/auth?mode=register')
                      }
                      className="w-full text-left px-4 py-2.5 text-sm text-[#B89552] font-medium hover:bg-[#F8F6F1] border-t border-[#EAE6DE] mt-1 pt-2.5 transition-colors cursor-pointer"
                    >
                      Sell or List Property
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {[
            ['/buy', 'Buy'],
            ['/rent', 'Rent'],
            ['/services', 'Services'],
            ['/about', 'About Us'],
            ['/contact', 'Contact'],
          ].map(([path, label]) => {
            const active = currentPath === path;
            return (
              <a
                key={path}
                href={path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(path);
                }}
                className={navClass(active)}
              >
                <span>{label}</span>
                {active && (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#1C1C1C]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Search, Auth/Dashboard, Primary CTA */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Open property search"
            className="p-2 text-[#77736C] hover:text-[#242424] hover:bg-[#F8F6F1] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          {firebaseUser ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav('/dashboard')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs xl:text-sm font-medium text-[#242424] hover:bg-[#F8F6F1] border border-[#EAE6DE] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#B89552]" />
                <span>{profile?.fullName?.split(' ')[0] || 'Dashboard'}</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="px-3 py-2 text-xs xl:text-sm font-medium text-[#B89552] bg-[#F8F6F1] border border-[#D6B56D]/60 hover:bg-[#E6CF9B]/25 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Admin
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleNav('/auth')}
                className="px-2.5 py-2 text-xs xl:text-sm font-medium text-[#242424] hover:text-[#B89552] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleNav('/auth?mode=register')}
                className="px-2.5 py-2 text-xs xl:text-sm font-medium text-[#242424] border border-[#EAE6DE] hover:border-[#1C1C1C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Register
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              handleNav(firebaseUser ? '/dashboard?tab=add' : '/auth?mode=register')
            }
            className="px-3.5 py-2 text-xs xl:text-sm font-medium bg-[#161616] text-white border border-[#161616] hover:border-[#D6B56D] hover:bg-[#242424] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            List Property
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search properties"
            className="p-2.5 text-[#242424] cursor-pointer"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="p-2.5 text-[#242424] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable 3D Quick Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, rotateX: -6 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, rotateX: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, rotateX: -4 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            style={{ transformOrigin: 'top center' }}
            className="border-t border-[#EAE6DE] bg-[#F8F6F1] px-4 sm:px-6 py-3"
          >
            <form
              onSubmit={handleQuickSearch}
              className="max-w-3xl mx-auto flex items-center gap-2"
            >
              <label htmlFor="header-quick-search" className="sr-only">
                Search properties by keyword or location
              </label>
              <input
                id="header-quick-search"
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search by villa, penthouse, Gulshan, commercial..."
                className="flex-1 min-w-0 bg-white border border-[#EAE6DE] px-3.5 sm:px-4 py-2.5 text-sm text-[#242424] focus:border-[#1C1C1C] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 sm:px-5 py-2.5 bg-[#161616] text-white text-sm font-medium hover:bg-[#242424] cursor-pointer whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer (Animated 3D Perspective Reveal) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10, rotateX: -6 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, rotateX: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, rotateX: -4 }}
            transition={{ type: 'spring', stiffness: 240, damping: 25 }}
            style={{ transformOrigin: 'top center' }}
            className="lg:hidden border-t border-[#EAE6DE] bg-white px-4 sm:px-5 py-5 space-y-3 shadow-xl"
          >
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              {[
                ['/', 'Home'],
                ['/properties', 'Our Properties'],
                ['/buy', 'Buy'],
                ['/rent', 'Rent'],
                ['/services', 'Services'],
                ['/about', 'About Us'],
                ['/contact', 'Contact'],
              ].map(([path, label]) => (
                <button
                  key={path}
                  type="button"
                  onClick={() => handleNav(path)}
                  className={`text-left px-3 py-2.5 cursor-pointer border transition-colors ${
                    currentPath === path
                      ? 'bg-[#161616] text-white border-[#161616]'
                      : 'text-[#242424] bg-[#F8F6F1] border-[#EAE6DE] hover:bg-[#EAE6DE]/60'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-[#EAE6DE] flex flex-col gap-2">
              {firebaseUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav('/dashboard')}
                    className="w-full py-2.5 px-4 text-sm font-medium border border-[#EAE6DE] text-[#242424] cursor-pointer"
                  >
                    My Dashboard
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleNav('/admin')}
                      className="w-full py-2.5 px-4 text-sm font-medium bg-[#F8F6F1] border border-[#D6B56D] text-[#242424] cursor-pointer"
                    >
                      Super Admin Console
                    </button>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('/auth')}
                    className="py-2.5 px-4 text-sm font-medium border border-[#EAE6DE] text-[#242424] cursor-pointer"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('/auth?mode=register')}
                    className="py-2.5 px-4 text-sm font-medium border border-[#1C1C1C] text-[#242424] cursor-pointer"
                  >
                    Register
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  handleNav(firebaseUser ? '/dashboard?tab=add' : '/auth?mode=register')
                }
                className="w-full py-3 px-4 text-sm font-medium bg-[#161616] text-white cursor-pointer"
              >
                List Property
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
