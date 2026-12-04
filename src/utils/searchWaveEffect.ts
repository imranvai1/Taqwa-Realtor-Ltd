export interface SearchWaveParticle {
  normX: number;
  offsetY: number;
  radius: number;
  alpha: number;
  tint: 'white' | 'champagne' | 'gold';
  twinklePhase: number;
}

export interface SearchWaveRay {
  normX: number;
  heightFrac: number;
  bottomOffset: number;
  width: number;
  alpha: number;
  hasBinaryTicks: boolean;
}

function deterministicRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates deterministic sparkling stardust particles clustered smoothly along
 * the braided wave spine and drifting upward in gossamer champagne-pearl veil.
 */
export function createSearchWaveParticles(
  count = 135,
  seed = 7713
): SearchWaveParticle[] {
  const rand = deterministicRand(seed);
  const particles: SearchWaveParticle[] = [];

  for (let i = 0; i < count; i++) {
    const r1 = rand();
    const r2 = rand();
    const spreadBias = Math.pow(r1, 2.05);
    const sign = rand() < 0.82 ? -1 : 1;
    const offsetY = sign * spreadBias * 52;

    const tintPick = rand();
    const tint: SearchWaveParticle['tint'] =
      tintPick < 0.44 ? 'white' : tintPick < 0.8 ? 'champagne' : 'gold';

    particles.push({
      normX: rand(),
      offsetY: Number(offsetY.toFixed(2)),
      radius: Number((0.65 + r2 * 1.75).toFixed(2)),
      alpha: Number((0.3 + rand() * 0.6).toFixed(2)),
      tint,
      twinklePhase: Number((rand() * Math.PI * 2).toFixed(2)),
    });
  }

  return particles;
}

/**
 * Generates deterministic soft vertical silk light veils aligned across
 * the horizontal span of the property search box.
 */
export function createSearchWaveRays(
  count = 28,
  seed = 4291
): SearchWaveRay[] {
  const rand = deterministicRand(seed);
  const rays: SearchWaveRay[] = [];

  for (let i = 0; i < count; i++) {
    const baseX = (i + 0.5) / count;
    const normX = Math.min(0.985, Math.max(0.015, baseX + (rand() - 0.5) * (0.65 / count)));

    rays.push({
      normX: Number(normX.toFixed(4)),
      heightFrac: Number((0.26 + rand() * 0.54).toFixed(2)),
      bottomOffset: Number((5 + rand() * 10).toFixed(1)),
      width: Number((0.8 + rand() * 1.6).toFixed(2)),
      alpha: Number((0.22 + rand() * 0.42).toFixed(2)),
      hasBinaryTicks: i % 3 === 0,
    });
  }

  return rays;
}

/**
 * Ultra-smooth quintic ease-in-out curve (zero jerk at Left-Bottom start and Right-Bottom settle).
 */
export function easeWaveProgress(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * Steps normalized animation progress smoothly toward target (0 = retracted left-bottom,
 * 1 = extended & settled at right-bottom). Reversing target to 0 cleanly rewinds from
 * any intermediate point back toward left-bottom.
 */
export function stepWaveProgress(
  current: number,
  target: 0 | 1,
  dtMs: number,
  durationMs = 1050
): number {
  const safeDt = Math.max(0, dtMs);
  const delta = safeDt / Math.max(1, durationMs);
  if (target === 1) {
    return Math.min(1, current + delta);
  }
  return Math.max(0, current - delta);
}
