import { useEffect, useMemo, useRef, useState } from 'react';
import { Expand } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { BannerItem, Property } from '../../types/domain';
import {
  buildHeroGallerySlides,
  pickNextRandomSlideIndex,
} from '../../utils/galleryLogic';
import { ImageLightbox } from '../properties/ImageLightbox';

interface HeroShowcaseGalleryProps {
  banners: BannerItem[];
  properties: Property[];
  intervalMs?: number;
  className?: string;
}

export function HeroShowcaseGallery({
  banners,
  properties,
  intervalMs = 4200,
  className = '',
}: HeroShowcaseGalleryProps) {
  const prefersReduced = useReducedMotion();

  const slides = useMemo(
    () => buildHeroGallerySlides({ banners, properties }),
    [banners, properties]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const remainingQueueRef = useRef<number[]>([]);

  // Reset queue cleanly if backend adds/removes banners or properties
  useEffect(() => {
    setActiveIndex((prev) => (slides.length === 0 ? 0 : prev % slides.length));
    remainingQueueRef.current = [];
  }, [slides.length]);

  // Continuous random progression through all curated + backend slides
  useEffect(() => {
    if (slides.length <= 1 || hovered || lightboxOpen) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => {
        const { nextIndex, nextQueue } = pickNextRandomSlideIndex(
          slides.length,
          current,
          remainingQueueRef.current
        );
        remainingQueueRef.current = nextQueue;
        return nextIndex;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [slides.length, hovered, lightboxOpen, intervalMs]);

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex];
  const allUrls = useMemo(() => slides.map((s) => s.imageUrl), [slides]);

  if (!currentSlide) return null;

  return (
    <div
      className={`bg-[#161616] text-white flex flex-col w-full ${className}`}
      data-testid="hero-showcase-gallery"
      data-active-index={safeIndex}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Top Studio Plaque Header */}
      <div className="px-4 sm:px-14 lg:px-16 py-3.5 border-b border-[#2E2B26] bg-[#161616] flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#D6B56D]">
            Curated Architectural Portfolio · {currentSlide.category}
          </p>
          <div className="flex items-baseline gap-2.5 mt-0.5 min-w-0">
            <p className="font-serif text-base sm:text-lg font-medium leading-tight text-white truncate max-w-[65%] sm:max-w-none shrink-0">
              {currentSlide.title}
            </p>
            <span className="hidden xl:inline text-xs text-white/60 truncate min-w-0">
              · {currentSlide.subtitle}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Open full screen gallery for ${currentSlide.title}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider bg-[#1D1B18] border border-[#D6B56D]/50 text-[#E6CF9B] hover:border-[#D6B56D] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Expand className="w-3.5 h-3.5 text-[#D6B56D]" />
          <span>Full Screen</span>
        </button>
      </div>

      {/* Exact 16:9 Architectural Gallery Canvas — 100% Uncropped with Smooth 3D Transition */}
      <div
        className="relative w-full aspect-[16/9] overflow-hidden bg-[#12110F]"
        style={{ perspective: '1600px' }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentSlide.id}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.035, rotateY: 2.2, filter: 'brightness(0.82)' }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, rotateY: 0, filter: 'brightness(1)' }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.975, rotateY: -2.2, filter: 'brightness(0.82)' }
            }
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full flex items-center justify-center"
          >
            <img
              src={currentSlide.imageUrl}
              alt={currentSlide.title}
              referrerPolicy="no-referrer"
              onClick={() => setLightboxOpen(true)}
              className="w-full h-full object-contain block select-none cursor-zoom-in"
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle Top/Bottom Vignette Framing Only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#0E0D0B]/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#0E0D0B]/40 to-transparent"
        />

        {/* Delicate Continuous Gold Progress Line along bottom edge */}
        {!prefersReduced && slides.length > 1 && !hovered && !lightboxOpen && (
          <motion.div
            key={`bar-${currentSlide.id}-${safeIndex}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: intervalMs / 1000, ease: 'linear' }}
            style={{ transformOrigin: 'left center' }}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-[#B89552] via-[#F4E2B0] to-[#D6B56D]"
          />
        )}
      </div>

      {/* Bottom Docked Status Bar (Retains Active View readout without 3D angle preset controls) */}
      <div className="px-4 sm:px-14 lg:px-16 py-3.5 border-t border-[#2E2B26] bg-[#161616] flex items-center justify-between gap-3">
        <span className="text-[11px] uppercase tracking-[0.16em] text-white/65 truncate">
          Active View:{' '}
          <strong className="text-[#E6CF9B] font-medium">
            {currentSlide.title}
          </strong>
        </span>

        <span className="font-mono text-[11px] tabular-nums text-[#D6B56D] shrink-0">
          {String(safeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>
      </div>

      {lightboxOpen && (
        <ImageLightbox
          images={allUrls}
          activeIndex={safeIndex}
          title={currentSlide.title}
          onClose={() => setLightboxOpen(false)}
          onSelect={(idx) => setActiveIndex(idx)}
        />
      )}
    </div>
  );
}
