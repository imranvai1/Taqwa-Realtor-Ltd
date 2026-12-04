import { useState } from 'react';
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { useMarketplaceData } from '../../contexts/MarketplaceDataContext';
import { CompanyWordmark, TakwaLogo } from '../brand/TakwaLogo';
import { AnimatedArtworkBackdrop } from '../ornaments/AnimatedArtworkBackdrop';
import { ArchitecturalOrnament } from '../ornaments/ArchitecturalOrnament';
import { GoldenFlourish } from '../ornaments/GoldenFlourish';
import { OrnamentalDivider } from '../ornaments/OrnamentalDivider';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { siteSettings } = useMarketplaceData();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [emailError, setEmailError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError('');
    setSubscribed(true);
    setEmail('');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLink = (path: string, label: string) => (
    <a
      href={path}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(path);
      }}
      className="group inline-flex items-center gap-1.5 text-sm text-white/75 hover:text-[#E6CF9B] transition-colors py-0.5"
    >
      <span className="h-px w-0 group-hover:w-3 bg-[#D6B56D] transition-all duration-200" />
      <span>{label}</span>
    </a>
  );

  return (
    <footer className="relative overflow-hidden bg-[#121212] text-white border-t border-[#D6B56D]/40 pt-16 sm:pt-20 pb-10">
      {/* Dual-Layer Gold Animated Artwork (Rotating Mandalas + Infinite Gold Wave Ribbon) */}
      <AnimatedArtworkBackdrop tone="gold" density="editorial" />

      {/* Outer Architectural Corner Scrollwork Frame (Desktop/Tablet) */}
      <ArchitecturalOrnament tone="gold" active className="opacity-70" />

      {/* Subtle top metallic light wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#D6B56D]/[0.07] to-transparent"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10 lg:px-14">
        {/* Architectural Crown Banner */}
        <div className="text-center max-w-3xl mx-auto pb-12 sm:pb-14 border-b border-[#D6B56D]/20">
          <OrnamentalDivider variant="imperial" tone="gold" className="mb-5" />
          <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#E6CF9B]">
            Private Client Brokerage &middot; Architectural Estates
          </p>
          <h2
            className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium text-white mt-2.5"
            style={{ textWrap: 'balance' }}
          >
            Stewardship Across Every Landmark Address
          </h2>
        </div>

        {/* Main 12-Column Bespoke Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-9 py-12 sm:py-14 border-b border-[#D6B56D]/20">
          {/* Column 1: Brand Lockup & Concierge Dossier */}
          <div className="lg:col-span-4 space-y-5">
            <TakwaLogo tone="gold" />
            <p className="text-sm leading-relaxed text-white/75 max-w-sm">
              <CompanyWordmark
                name={siteSettings.companyName || 'Taqwa Realtor Homes Ltd.'}
                ltdClassName="text-[#E6CF9B]"
              />{' '}
              curates architectural residences, diplomatic compounds, and flagship commercial properties with quiet precision.
            </p>

            {/* Hairline Gold-Framed Advisory Dossier */}
            <div className="relative overflow-hidden border border-[#D6B56D]/25 bg-[#181818]/85 p-4 sm:p-5 space-y-3 text-xs text-white/75">
              <div className="pointer-events-none absolute top-1 left-1 w-7 h-7 opacity-55">
                <GoldenFlourish pattern="ref-minimal-lotus-scroll" tone="gold" active />
              </div>
              <div className="pointer-events-none absolute bottom-1 right-1 w-7 h-7 scale-x-[-1] scale-y-[-1] opacity-55">
                <GoldenFlourish pattern="ref-minimal-lotus-scroll" tone="gold" active />
              </div>
              <div className="relative z-10 flex items-start gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#D6B56D] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E6CF9B] mb-0.5">
                    Advisory Desk
                  </span>
                  <span className="text-white/90">
                    {siteSettings.email || 'Contact via our official inquiry portal'}
                  </span>
                </div>
              </div>

              {siteSettings.phone && (
                <div className="relative z-10 flex items-start gap-2.5 pt-2 border-t border-[#D6B56D]/15">
                  <Phone className="w-3.5 h-3.5 text-[#D6B56D] shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E6CF9B] mb-0.5">
                      Direct Telephone
                    </span>
                    <span className="font-mono tabular-nums text-white/90">
                      {siteSettings.phone}
                    </span>
                  </div>
                </div>
              )}

              <div className="relative z-10 flex items-start gap-2.5 pt-2 border-t border-[#D6B56D]/15">
                <MapPin className="w-3.5 h-3.5 text-[#D6B56D] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#E6CF9B] mb-0.5">
                    Chancery &amp; Viewing Hours
                  </span>
                  {siteSettings.officeAddress && (
                    <span className="block text-white/90">{siteSettings.officeAddress}</span>
                  )}
                  <span className="block text-white/60 mt-0.5">
                    {siteSettings.officeHours || 'Private Appointments · Sunday – Thursday'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Explore Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <div className="pb-2 border-b border-[#D6B56D]/25">
              <h3 className="font-serif text-lg font-medium tracking-wide text-[#E6CF9B]">
                Explore
              </h3>
            </div>
            <div className="flex flex-col gap-2">
              {navLink('/', 'Home')}
              {navLink('/properties', 'Our Properties')}
              {navLink('/buy', 'Buy Portfolio')}
              {navLink('/rent', 'Rent & Leasing')}
              {navLink('/services', 'Private Advisory')}
              {navLink('/about', 'About Taqwa')}
              {navLink('/contact', 'Contact Desk')}
            </div>
          </div>

          {/* Column 3: Asset Categories */}
          <div className="lg:col-span-2 space-y-4">
            <div className="pb-2 border-b border-[#D6B56D]/25">
              <h3 className="font-serif text-lg font-medium tracking-wide text-[#E6CF9B]">
                Portfolios
              </h3>
            </div>
            <div className="flex flex-col gap-2">
              {navLink('/buy?type=Villas', 'Luxury Villas')}
              {navLink('/properties?type=Apartments', 'Penthouse & Flats')}
              {navLink('/buy?type=Houses', 'Residential Houses')}
              {navLink('/properties?type=Commercial%20Buildings', 'Commercial Towers')}
              {navLink('/buy?type=Residential%20Plots', 'Estate Land & Plots')}
            </div>
          </div>

          {/* Column 4: Framed Obsidian & Gold Private Briefing Card */}
          <div className="lg:col-span-4">
            <div className="relative overflow-hidden border border-[#D6B56D]/35 bg-[#171717]/95 p-6 sm:p-7 space-y-4 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.7)]">
              <ArchitecturalOrnament tone="gold" preset="gallery" active className="opacity-55" />
              <div className="relative z-10 w-36 mx-auto opacity-90">
                <GoldenFlourish pattern="classical-arch-crown" tone="gold" active />
              </div>

              <div className="relative z-10 text-center space-y-1.5">
                <h3 className="font-serif text-xl font-medium text-white">
                  Private Portfolio Briefings
                </h3>
                <p className="text-xs leading-relaxed text-white/70">
                  Receive discreet off-market architectural dossiers and quarterly enclave reports directly.
                </p>
              </div>

              <form onSubmit={handleSubscribe} noValidate className="relative z-10 space-y-2.5 pt-1">
                <label htmlFor="footer-newsletter" className="sr-only">
                  Email address for newsletter
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="Enter your email address"
                    className="flex-1 min-w-0 bg-[#111111] border border-[#D6B56D]/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#E6CF9B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-[#C8A458] via-[#E6CF9B] to-[#C8A458] text-[#141414] text-sm font-semibold hover:brightness-105 border border-[#E6CF9B] transition-all whitespace-nowrap cursor-pointer shrink-0"
                  >
                    Subscribe
                  </button>
                </div>

                {emailError && (
                  <p role="alert" className="text-xs text-[#F2B8B5]">
                    {emailError}
                  </p>
                )}

                {subscribed && (
                  <p className="text-xs text-[#E6CF9B] font-medium">
                    Thank you. Your address has been registered for private dispatches.
                  </p>
                )}
              </form>

              {(siteSettings.instagramUrl || siteSettings.linkedinUrl || siteSettings.youtubeUrl) && (
                <div className="relative z-10 pt-3 border-t border-[#D6B56D]/20 flex flex-wrap items-center justify-center gap-5 text-xs text-white/70">
                  {siteSettings.instagramUrl && (
                    <a
                      href={siteSettings.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#E6CF9B] transition-colors"
                    >
                      <span>Instagram</span>
                      <ArrowUpRight className="w-3 h-3 text-[#D6B56D]" />
                    </a>
                  )}
                  {siteSettings.linkedinUrl && (
                    <a
                      href={siteSettings.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#E6CF9B] transition-colors"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-3 h-3 text-[#D6B56D]" />
                    </a>
                  )}
                  {siteSettings.youtubeUrl && (
                    <a
                      href={siteSettings.youtubeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#E6CF9B] transition-colors"
                    >
                      <span>YouTube</span>
                      <ArrowUpRight className="w-3 h-3 text-[#D6B56D]" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Signature Plinth */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p className="text-center sm:text-left">
            &copy; {new Date().getFullYear()}{' '}
            <CompanyWordmark
              name={siteSettings.companyName || 'Taqwa Realtor Homes Ltd.'}
              ltdClassName="text-[#E6CF9B]"
            />
            . All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
            {navLink('/privacy', 'Privacy Policy')}
            {navLink('/terms', 'Terms & Conditions')}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D6B56D]/35 text-[#E6CF9B] hover:bg-[#D6B56D]/15 hover:border-[#E6CF9B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
