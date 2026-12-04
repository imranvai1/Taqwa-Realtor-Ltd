import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface ImageLightboxProps {
  images: string[];
  activeIndex: number;
  title: string;
  onClose: () => void;
  onSelect: (index: number) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.75;
const ZOOM_STEP = 0.35;

export function ImageLightbox({
  images,
  activeIndex,
  title,
  onClose,
  onSelect,
}: ImageLightboxProps) {
  const prefersReduced = useReducedMotion();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    resetView();
  }, [activeIndex, resetView]);

  const applyZoom = useCallback((nextZoom: number) => {
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(nextZoom.toFixed(2))));
    setZoom(clamped);
    if (clamped <= 1.01) {
      setPan({ x: 0, y: 0 });
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && images.length > 1) {
        onSelect((activeIndex + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        onSelect((activeIndex - 1 + images.length) % images.length);
      }
      if (e.key === '+' || e.key === '=') applyZoom(zoom + ZOOM_STEP);
      if (e.key === '-') applyZoom(zoom - ZOOM_STEP);
      if (e.key === '0') resetView();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, images.length, onClose, onSelect, applyZoom, resetView, zoom]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging || !dragStartRef.current || zoom <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const rect = stageRef.current?.getBoundingClientRect();
    const maxOffsetX = rect ? (rect.width * (zoom - 1)) / 2 : 360;
    const maxOffsetY = rect ? (rect.height * (zoom - 1)) / 2 : 240;

    setPan({
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, dragStartRef.current.panX + dx)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleImageToggleZoom = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (zoom > 1.05) {
      resetView();
    } else {
      applyZoom(1.75);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} responsive zoom gallery`}
      className="fixed inset-0 z-[70] bg-[#0B0A09]/98 flex flex-col justify-between p-3 sm:p-6 overflow-hidden select-none"
      onClick={onClose}
    >
      {/* Top Responsive Header & Interactive Zoom Controls */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 text-white border-b border-[#2E2B26] pb-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 flex-1 pr-2">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#D6B56D]">
            Responsive Zoom Mode · {activeIndex + 1} / {images.length}
          </p>
          <span className="font-serif text-base sm:text-xl tracking-wide text-white truncate block">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => applyZoom(zoom - ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="p-2 bg-[#161616] border border-[#2E2B26] hover:border-[#D6B56D] text-white disabled:opacity-40 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4 text-[#E6CF9B]" />
          </button>

          <span
            data-testid="lightbox-zoom-percent"
            className="px-2.5 py-1.5 bg-[#161616] border border-[#2E2B26] text-xs font-mono tabular-nums text-[#E6CF9B] min-w-[56px] text-center"
          >
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={() => applyZoom(zoom + ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="p-2 bg-[#161616] border border-[#2E2B26] hover:border-[#D6B56D] text-white disabled:opacity-40 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4 text-[#E6CF9B]" />
          </button>

          <button
            type="button"
            onClick={resetView}
            aria-label="Fit image to screen"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-[#161616] border border-[#2E2B26] hover:border-[#D6B56D] text-xs text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D6B56D]" />
            <span>Fit</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="p-2 bg-[#161616] border border-[#D6B56D]/50 hover:border-[#D6B56D] text-white hover:text-[#D6B56D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Responsive Viewport Stage (No Crop, Clamped Zoom & Pan) */}
      <div
        ref={stageRef}
        className="relative flex-1 min-h-0 w-full flex items-center justify-center my-2 sm:my-4 overflow-hidden border border-[#2E2B26]/80 bg-[#12110F]"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect((activeIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous photograph"
            className="absolute left-2 sm:left-4 z-20 p-2.5 sm:p-3 bg-[#161616]/90 border border-[#D6B56D]/40 hover:border-[#D6B56D] text-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={images[activeIndex]}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, rotateY: -2 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, rotateY: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full flex items-center justify-center p-2 sm:p-6 overflow-hidden"
          >
            <img
              src={images[activeIndex]}
              alt={`${title} view ${activeIndex + 1}`}
              referrerPolicy="no-referrer"
              draggable={false}
              onClick={handleImageToggleZoom}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: dragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`max-h-full max-w-full w-auto h-auto object-contain block border border-[#D6B56D]/40 shadow-2xl ${
                zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
              }`}
            />
          </motion.div>
        </AnimatePresence>

        {images.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect((activeIndex + 1) % images.length);
            }}
            aria-label="Next photograph"
            className="absolute right-2 sm:right-4 z-20 p-2.5 sm:p-3 bg-[#161616]/90 border border-[#D6B56D]/40 hover:border-[#D6B56D] text-white cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        )}

        {/* Responsive Touch Hint Bar */}
        <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 bg-[#141311]/90 border border-[#2E2B26] px-3 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#E6CF9B]/90 whitespace-nowrap flex items-center gap-1.5">
          <Maximize2 className="w-3 h-3 text-[#D6B56D]" />
          <span>
            {zoom > 1 ? 'Drag to pan · Click image to reset' : 'Click image or press + to zoom'}
          </span>
        </div>
      </div>

      {/* Bottom Thumbnail Strip (Responsive & Uncropped) */}
      {images.length > 1 && (
        <div
          className="flex items-center justify-center gap-2 overflow-x-auto pb-1 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((url, idx) => (
            <button
              key={url + idx}
              type="button"
              onClick={() => onSelect(idx)}
              aria-label={`Select photograph ${idx + 1}`}
              className={`w-16 sm:w-20 aspect-[16/10] bg-[#161616] overflow-hidden border transition-all shrink-0 cursor-pointer ${
                idx === activeIndex
                  ? 'border-[#D6B56D] scale-105'
                  : 'border-white/20 opacity-65 hover:opacity-100'
              }`}
            >
              <img
                src={url}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain block"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
