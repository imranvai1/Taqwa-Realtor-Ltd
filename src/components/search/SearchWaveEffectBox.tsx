import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  createSearchWaveParticles,
  createSearchWaveRays,
  easeWaveProgress,
  stepWaveProgress,
} from '../../utils/searchWaveEffect';
import { GoldenFlourish } from '../ornaments/GoldenFlourish';

interface SearchWaveEffectBoxProps {
  children: ReactNode;
  className?: string;
}

/**
 * Wraps Property Search containers with a silky champagne-gold & pearl-white
 * braided wave, soft vertical light silk veil, and stardust shimmer inspired
 * by luminous filament energy.
 * Mouse enter glides smoothly from Left-Bottom and settles at Right-Bottom;
 * mouse leave smoothly reverses back from Right-Bottom to Left-Bottom.
 */
export function SearchWaveEffectBox({
  children,
  className = '',
}: SearchWaveEffectBoxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const progressRef = useRef<number>(0);
  const targetRef = useRef<0 | 1>(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const shimmerTimeRef = useRef<number>(0);

  const particles = useMemo(() => createSearchWaveParticles(128, 7713), []);
  const rays = useMemo(() => createSearchWaveRays(26, 4291), []);

  const drawFrame = (rawProgress: number, shimmerClock = 0) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (width <= 0 || height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const p = easeWaveProgress(rawProgress);
    if (p <= 0.002) {
      ctx.restore();
      return;
    }

    const padLeft = 14;
    const padRight = 14;
    const usableSpan = Math.max(16, width - padLeft - padRight);
    const headX = padLeft + usableSpan * p;
    const globalFade = Math.min(1, p * 4.5);

    const spineBaseY = (x: number) => {
      const u = Math.max(0, Math.min(1, (x - padLeft) / usableSpan));
      return height - 13 - Math.sin(u * Math.PI) * 5.2;
    };

    // 1. Velvety Warm Obsidian-Bronze Bottom Cushion Mist (feather-soft top & right edge so luminous champagne & pearl strands gleam crisply)
    const auraHeight = Math.min(46, Math.max(36, height * 0.28));
    const auraGrad = ctx.createLinearGradient(0, height, 0, height - auraHeight);
    auraGrad.addColorStop(0, `rgba(18, 16, 13, ${(0.82 * globalFade).toFixed(3)})`);
    auraGrad.addColorStop(0.28, `rgba(28, 24, 18, ${(0.64 * globalFade).toFixed(3)})`);
    auraGrad.addColorStop(0.56, `rgba(140, 108, 52, ${(0.28 * globalFade).toFixed(3)})`);
    auraGrad.addColorStop(0.82, `rgba(214, 181, 109, ${(0.08 * globalFade).toFixed(3)})`);
    auraGrad.addColorStop(1, 'rgba(214, 181, 109, 0)');

    // Feather mask horizontally along Left-Bottom -> Right-Bottom so no rectangle cutoff ever appears
    const maskWidth = Math.min(width, headX + 44);
    const maskGrad = ctx.createLinearGradient(0, 0, maskWidth, 0);
    const tipStop = Math.max(0.08, Math.min(0.88, headX / Math.max(1, maskWidth)));
    maskGrad.addColorStop(0, 'rgba(0,0,0,0.35)');
    maskGrad.addColorStop(0.07, 'rgba(0,0,0,1)');
    maskGrad.addColorStop(tipStop, 'rgba(0,0,0,0.92)');
    maskGrad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.save();
    ctx.fillStyle = auraGrad;
    ctx.fillRect(0, height - auraHeight, maskWidth, auraHeight);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = maskGrad;
    ctx.fillRect(0, height - auraHeight, maskWidth, auraHeight);
    ctx.restore();

    // 2. Feather-Tapered Vertical Silk Light Rays (rising smoothly behind controls without blocking text)
    for (let i = 0; i < rays.length; i++) {
      const ray = rays[i];
      if (ray.normX > p) continue;

      const rx = padLeft + ray.normX * usableSpan;
      const localReveal = Math.min(1, (p - ray.normX) / 0.14);
      const yBottom = height - ray.bottomOffset * 0.65;
      const rayLen = Math.min(44, height * ray.heightFrac * 0.34) * (0.45 + 0.55 * localReveal);
      const yTop = Math.max(8, yBottom - rayLen);

      const rayGrad = ctx.createLinearGradient(rx, yTop, rx, yBottom);
      const a = ray.alpha * localReveal * 0.72;
      rayGrad.addColorStop(0, 'rgba(214, 181, 109, 0)');
      rayGrad.addColorStop(0.4, `rgba(214, 181, 109, ${(a * 0.45).toFixed(3)})`);
      rayGrad.addColorStop(0.78, `rgba(246, 232, 198, ${(a * 0.92).toFixed(3)})`);
      rayGrad.addColorStop(0.93, `rgba(255, 255, 255, ${(a * 0.85).toFixed(3)})`);
      rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.strokeStyle = rayGrad;
      ctx.lineWidth = ray.width * 0.95;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, yTop);
      ctx.lineTo(rx, yBottom);
      ctx.stroke();
    }

    // 3. Silky Braided Champagne Gold & Incandescent Pearl-White Wave Filaments (zero CPU blur overhead)
    const drawSilkStrand = (
      freq: number,
      amp: number,
      phase: number,
      lineWidth: number,
      stopColors: [string, string, string]
    ) => {
      if (headX <= padLeft + 2) return;
      ctx.save();
      ctx.beginPath();
      const step = 4;
      const activeSpan = headX - padLeft;

      for (let x = padLeft; x <= headX; x += step) {
        const localFrac = (x - padLeft) / activeSpan;
        const leftTaper = Math.min(1, (x - padLeft) / 26);
        const rightTaper = Math.min(1, (headX - x) / 20);
        const envelope = leftTaper * (0.28 + 0.72 * rightTaper);
        const y =
          spineBaseY(x) +
          Math.sin((x - padLeft) * freq + phase) *
            amp *
            envelope *
            (0.85 + 0.15 * Math.sin(localFrac * Math.PI));
        if (x === padLeft) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(headX, spineBaseY(headX));

      const grad = ctx.createLinearGradient(padLeft, 0, headX, 0);
      grad.addColorStop(0, stopColors[0]);
      grad.addColorStop(0.55, stopColors[1]);
      grad.addColorStop(1, stopColors[2]);

      ctx.strokeStyle = grad;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    };

    const flow = shimmerClock * 1.05;
    // Gossamer warm champagne-gold wide veil halo
    drawSilkStrand(0.026, 3.0, flow * 0.5, 11.0, [
      'rgba(214,181,109,0.06)',
      'rgba(214,181,109,0.22)',
      'rgba(246,232,198,0.34)',
    ]);
    // Mid champagne aura
    drawSilkStrand(0.026, 3.0, flow * 0.5, 5.5, [
      'rgba(214,181,109,0.14)',
      'rgba(230,207,155,0.4)',
      'rgba(255,248,224,0.52)',
    ]);
    // Primary Antique Brass Silk Ribbon
    drawSilkStrand(0.04, 5.0, 0.2 + flow, 2.2, [
      'rgba(184,149,82,0.35)',
      'rgba(214,181,109,0.96)',
      'rgba(248,236,204,0.98)',
    ]);
    // Counter-woven Champagne Silk Strand
    drawSilkStrand(0.04, -4.6, 1.35 + flow * 0.85, 1.7, [
      'rgba(230,207,155,0.28)',
      'rgba(244,226,176,0.94)',
      'rgba(255,252,240,0.98)',
    ]);
    // Harmonic gossamer gold thread
    drawSilkStrand(0.072, 2.8, 0.8 - flow * 0.6, 1.1, [
      'rgba(214,181,109,0.22)',
      'rgba(230,207,155,0.85)',
      'rgba(255,255,255,0.95)',
    ]);
    // Soft pearl outer core + crisp incandescent center filament
    drawSilkStrand(0.032, 1.9, flow * 0.4, 3.6, [
      'rgba(255,248,224,0.12)',
      'rgba(255,250,234,0.42)',
      'rgba(255,253,246,0.58)',
    ]);
    drawSilkStrand(0.032, 1.9, flow * 0.4, 1.45, [
      'rgba(255,255,255,0.4)',
      'rgba(255,253,246,0.98)',
      'rgba(255,255,255,1)',
    ]);

    // 4. Delicate Stardust Micro-Sparkles hovering gently along the luminous ridge
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      if (pt.normX > p) continue;

      const px = padLeft + pt.normX * usableSpan;
      const revealAlpha = Math.min(1, (p - pt.normX) / 0.12);
      const twinkle = 0.75 + 0.25 * Math.sin(shimmerClock * 2.2 + pt.twinklePhase);
      const localAlpha = pt.alpha * revealAlpha * twinkle;
      const py = Math.max(8, Math.min(height - 3, spineBaseY(px) + pt.offsetY * 0.62));

      if (pt.tint === 'white') {
        ctx.fillStyle = `rgba(255, 253, 246, ${(localAlpha * 0.95).toFixed(3)})`;
      } else if (pt.tint === 'champagne') {
        ctx.fillStyle = `rgba(244, 226, 176, ${(localAlpha * 0.92).toFixed(3)})`;
      } else {
        ctx.fillStyle = `rgba(214, 181, 109, ${(localAlpha * 0.85).toFixed(3)})`;
      }

      ctx.beginPath();
      ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Soft Left-Bottom Origin Shimmer & Refined Right-Bottom Jewel Terminal Halo
    const leftY = spineBaseY(padLeft);
    const originGlow = ctx.createRadialGradient(padLeft, leftY, 0, padLeft, leftY, 16);
    originGlow.addColorStop(0, `rgba(255, 253, 244, ${(0.85 * globalFade).toFixed(3)})`);
    originGlow.addColorStop(0.45, `rgba(214, 181, 109, ${(0.48 * globalFade).toFixed(3)})`);
    originGlow.addColorStop(1, 'rgba(214, 181, 109, 0)');
    ctx.fillStyle = originGlow;
    ctx.beginPath();
    ctx.arc(padLeft, leftY, 16, 0, Math.PI * 2);
    ctx.fill();

    const headY = spineBaseY(headX);
    const headHalo = ctx.createRadialGradient(headX, headY, 0, headX, headY, 22);
    headHalo.addColorStop(0, `rgba(255, 255, 255, ${(1 * globalFade).toFixed(3)})`);
    headHalo.addColorStop(0.28, `rgba(246, 232, 194, ${(0.88 * globalFade).toFixed(3)})`);
    headHalo.addColorStop(0.65, `rgba(214, 181, 109, ${(0.38 * globalFade).toFixed(3)})`);
    headHalo.addColorStop(1, 'rgba(214, 181, 109, 0)');
    ctx.fillStyle = headHalo;
    ctx.beginPath();
    ctx.arc(headX, headY, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  useEffect(() => {
    targetRef.current = isHovered ? 1 : 0;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      progressRef.current = targetRef.current;
      drawFrame(progressRef.current, 0);
      if (containerRef.current) {
        containerRef.current.dataset.waveProgress = progressRef.current.toFixed(2);
      }
      return;
    }

    lastTimeRef.current = null;

    const tick = (now: number) => {
      const prev = lastTimeRef.current ?? now;
      const dt = Math.min(48, now - prev);
      lastTimeRef.current = now;
      shimmerTimeRef.current += dt * 0.0022;

      const next = stepWaveProgress(
        progressRef.current,
        targetRef.current,
        dt,
        targetRef.current === 1 ? 1050 : 880
      );
      progressRef.current = next;

      if (containerRef.current) {
        containerRef.current.dataset.waveProgress = next.toFixed(2);
      }

      drawFrame(next, shimmerTimeRef.current);

      // Continue running smoothly during sweep, during settled hover breathing, or while reversing back to 0
      if (targetRef.current === 1 || next > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isHovered]);

  useEffect(() => {
    const handleResize = () => {
      if (progressRef.current > 0) {
        drawFrame(progressRef.current, shimmerTimeRef.current);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const waveState = isHovered ? 'active' : 'idle';

  return (
    <div
      ref={containerRef}
      data-wave-box="property-search"
      data-wave-state={waveState}
      data-wave-progress="0.00"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group/search relative overflow-hidden transition-[border-color,box-shadow] duration-700 ease-out ${
        isHovered
          ? 'border-[#C5A059]/80 shadow-[0_22px_50px_-22px_rgba(184,149,82,0.38),0_8px_24px_-12px_rgba(22,22,22,0.2)]'
          : ''
      } ${className}`}
    >
      {/* Tasteful Architectural Reference Corner Scrolls framing the Search Box */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 left-1 w-8 h-8 z-10 transition-opacity duration-500 ${
          isHovered ? 'opacity-85' : 'opacity-35'
        }`}
      >
        <GoldenFlourish pattern="ref-minimal-lotus-scroll" tone="black" active={isHovered} />
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 right-1 w-8 h-8 -scale-x-100 z-10 transition-opacity duration-500 ${
          isHovered ? 'opacity-85' : 'opacity-35'
        }`}
      >
        <GoldenFlourish pattern="ref-minimal-lotus-scroll" tone="black" active={isHovered} />
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1.5 left-1 w-8 h-8 -scale-y-100 z-10 transition-opacity duration-500 ${
          isHovered ? 'opacity-90' : 'opacity-35'
        }`}
      >
        <GoldenFlourish pattern="ref-stepped-lotus" tone={isHovered ? 'gold' : 'black'} active={isHovered} />
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1.5 right-1 w-8 h-8 scale-x-[-1] scale-y-[-1] z-10 transition-opacity duration-500 ${
          isHovered ? 'opacity-90' : 'opacity-35'
        }`}
      >
        <GoldenFlourish pattern="ref-stepped-lotus" tone={isHovered ? 'gold' : 'black'} active={isHovered} />
      </div>

      {/* High-DPI Canvas Braided Silk Wave Filaments, Soft Light Veil & Stardust Shimmer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-10"
      />

      {/* Foreground Search Controls (subtle bottom wave margin keeps controls 100% clear) */}
      <div className="relative z-20 pb-3.5 sm:pb-4">{children}</div>
    </div>
  );
}
