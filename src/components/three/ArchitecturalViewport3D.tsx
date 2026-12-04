import React, { useState } from 'react';
import { Expand, Eye, EyeOff, RotateCcw } from 'lucide-react';
import type { ArchitecturalModelId } from '../../types/domain';
import { resolveAssetUrl } from '../../utils/assetHelper';
import { ImageLightbox } from '../properties/ImageLightbox';

interface ArchitecturalViewport3DProps {
  modelId: ArchitecturalModelId;
  onModelChange?: (id: ArchitecturalModelId) => void;
  showModelSwitcher?: boolean;
  className?: string;
}

type CameraPreset = 'hero' | 'facade' | 'left' | 'right';

const ARCHITECTURAL_3D_MODELS: Record<
  ArchitecturalModelId,
  {
    label: string;
    subtitle: string;
    imageUrl: string;
    alt: string;
  }
> = {
  villa: {
    label: 'Luxury Villa',
    subtitle: 'Two-Story Travertine & Reflecting Courtyard 3D Visualization',
    imageUrl: './assets/images/render_3d_villa_building_1794702888196.jpg',
    alt: 'Complete 3D architectural CGI render of a contemporary two-story limestone courtyard villa with infinity pool',
  },
  penthouse: {
    label: 'Penthouse Tower',
    subtitle: 'Stepped Limestone Sky-Terrace Tower 3D Visualization',
    imageUrl: './assets/images/render_3d_penthouse_tower_1794702889514.jpg',
    alt: 'Complete 3D architectural CGI render of a multi-story luxury penthouse tower with stepped landscaped terraces',
  },
  commercial: {
    label: 'Commercial Plaza',
    subtitle: 'Colonnade Podium & Bronze Curtain-Wall Tower 3D Visualization',
    imageUrl: './assets/images/render_3d_commercial_plaza_1794702889345.jpg',
    alt: 'Complete 3D architectural CGI render of a contemporary limestone and glass commercial headquarters building',
  },
  residence: {
    label: 'Modern House',
    subtitle: 'Cantilevered Timber & Reflecting Water Residence 3D Visualization',
    imageUrl: './assets/images/render_3d_modern_residence_1794702889773.jpg',
    alt: 'Complete 3D architectural CGI render of a cantilevered modern residence with cedar louvers and reflecting pond',
  },
};

const VIEW_PRESETS: Record<
  CameraPreset,
  {
    label: string;
    scale: number;
    origin: string;
    baseTiltX: number;
    baseTiltY: number;
  }
> = {
  hero: {
    label: 'Real Full View',
    scale: 1,
    origin: '50% 50%',
    baseTiltX: 0,
    baseTiltY: 0,
  },
  facade: {
    label: 'Facade Detail',
    scale: 1.22,
    origin: '52% 42%',
    baseTiltX: 1.2,
    baseTiltY: -1.2,
  },
  left: {
    label: 'Left Wing',
    scale: 1.18,
    origin: '24% 52%',
    baseTiltX: 0.8,
    baseTiltY: 2.6,
  },
  right: {
    label: 'Right Wing',
    scale: 1.18,
    origin: '76% 48%',
    baseTiltX: 0.8,
    baseTiltY: -2.6,
  },
};

export function ArchitecturalViewport3D({
  modelId,
  onModelChange,
  showModelSwitcher = false,
  className = '',
}: ArchitecturalViewport3DProps) {
  const [preset, setPreset] = useState<CameraPreset>('hero');
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [pointerTilt, setPointerTilt] = useState({ x: 0, y: 0 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const currentModel = ARCHITECTURAL_3D_MODELS[modelId] || ARCHITECTURAL_3D_MODELS.villa;
  const currentView = VIEW_PRESETS[preset];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerTilt({
      x: Number((-ny * 2.2).toFixed(2)),
      y: Number((nx * 2.8).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setPointerTilt({ x: 0, y: 0 });
  };

  const totalTiltX = currentView.baseTiltX + pointerTilt.x;
  const totalTiltY = currentView.baseTiltY + pointerTilt.y;

  const modelKeys: ArchitecturalModelId[] = ['villa', 'penthouse', 'commercial', 'residence'];

  return (
    <div
      className={`bg-[#161616] text-white flex flex-col w-full ${className}`}
      data-testid="architectural-3d-viewport"
    >
      {/* Top Studio Plaque Header (docked cleanly above image so sky/roof never get covered) */}
      <div className="px-4 sm:px-16 lg:px-20 py-3.5 border-b border-[#2E2B26] bg-[#161616] flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#D6B56D]">
            3D Architectural Reference
          </p>
          <div className="flex items-baseline gap-2.5 mt-0.5 min-w-0">
            <p className="font-serif text-base sm:text-lg font-medium leading-tight text-white shrink-0">
              {currentModel.label}
            </p>
            <span className="hidden sm:inline text-xs text-white/60 truncate min-w-0">
              · {currentModel.subtitle}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Inspect complete ${currentModel.label} 3D view`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider bg-[#1D1B18] border border-[#D6B56D]/50 text-[#E6CF9B] hover:border-[#D6B56D] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Expand className="w-3.5 h-3.5 text-[#D6B56D]" />
          <span>Full Screen</span>
        </button>
      </div>

      {/* Exact 16:9 Architectural Render Canvas with 100% Uncropped Complete Building View */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative w-full aspect-[16/9] overflow-hidden bg-[#12110F]"
        style={{ perspective: '1600px' }}
      >
        <div
          key={currentModel.imageUrl}
          className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: `rotateX(${totalTiltX}deg) rotateY(${totalTiltY}deg) scale(${currentView.scale})`,
            transformOrigin: currentView.origin,
          }}
        >
          <img
            src={resolveAssetUrl(currentModel.imageUrl)}
            alt={currentModel.alt}
            referrerPolicy="no-referrer"
            onClick={() => setLightboxOpen(true)}
            className="w-full h-full object-contain block select-none cursor-zoom-in"
          />
        </div>
      </div>

      {/* Docked Black & Gold Control Bar Below Image (never overlaps building entrances or grounds) */}
      <div className="px-4 sm:px-16 lg:px-20 py-3.5 border-t border-[#2E2B26] bg-[#161616] flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.16em] text-white/65">
            Active View:{' '}
            <strong className="text-[#E6CF9B] font-medium">{currentView.label}</strong>
          </span>
          <button
            type="button"
            onClick={() => setControlsCollapsed((v) => !v)}
            aria-expanded={!controlsCollapsed}
            aria-label={controlsCollapsed ? 'Show 3D controls' : 'Hide 3D controls'}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium tracking-wider uppercase bg-[#1F1D19] text-white border border-[#D6B56D]/50 hover:border-[#E6CF9B] transition-colors cursor-pointer whitespace-nowrap"
          >
            {controlsCollapsed ? (
              <Eye className="w-3.5 h-3.5 text-[#D6B56D]" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-[#D6B56D]" />
            )}
            <span>{controlsCollapsed ? 'Show 3D Angles' : 'Hide Controls'}</span>
          </button>
        </div>

        {!controlsCollapsed && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-2 border-t border-white/10">
            {showModelSwitcher && onModelChange && (
              <div className="flex flex-wrap items-center gap-1.5">
                {modelKeys.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onModelChange(id);
                      setPreset('hero');
                      setPointerTilt({ x: 0, y: 0 });
                    }}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      modelId === id
                        ? 'bg-[#D6B56D] text-[#161616] border-[#D6B56D]'
                        : 'bg-[#1D1B18] text-white/85 border-white/10 hover:border-[#D6B56D]/60 hover:text-white'
                    }`}
                  >
                    {ARCHITECTURAL_3D_MODELS[id].label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(VIEW_PRESETS) as CameraPreset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    preset === key
                      ? 'bg-white/15 text-[#E6CF9B] border-[#D6B56D]'
                      : 'bg-transparent text-white/75 border-white/10 hover:text-white hover:border-white/30'
                  }`}
                >
                  {VIEW_PRESETS[key].label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPreset('hero');
                  setPointerTilt({ x: 0, y: 0 });
                }}
                aria-label="Reset architectural view"
                title="Reset to Real Full View"
                className="p-1.5 border border-white/10 text-white/75 hover:text-[#D6B56D] hover:border-[#D6B56D]/50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {lightboxOpen && (
        <ImageLightbox
          images={[resolveAssetUrl(currentModel.imageUrl)]}
          activeIndex={0}
          title={`${currentModel.label} — Complete Architectural Visualization`}
          onClose={() => setLightboxOpen(false)}
          onSelect={() => {}}
        />
      )}
    </div>
  );
}
