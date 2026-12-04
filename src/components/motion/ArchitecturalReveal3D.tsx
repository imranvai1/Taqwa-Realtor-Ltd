import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const SPRING_3D = {
  type: 'spring' as const,
  stiffness: 185,
  damping: 24,
  mass: 0.85,
};

interface ArchitecturalPageTransitionProps {
  transitionKey: string;
  children: ReactNode;
}

/**
 * Immediate spring-driven 3D perspective architectural entrance on route/tab transitions.
 * Avoids blocking AnimatePresence exit locks so rapid tab switching is silky smooth and never stalls.
 */
export function ArchitecturalPageTransition({
  transitionKey,
  children,
}: ArchitecturalPageTransitionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div style={{ perspective: '1600px' }}>
      <motion.div
        key={transitionKey}
        style={{
          transformOrigin: 'center top',
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity',
        }}
        initial={
          prefersReduced
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: 22,
                rotateX: 4.5,
                rotateY: -1.4,
                scale: 0.978,
              }
        }
        animate={
          prefersReduced
            ? { opacity: 1 }
            : {
                opacity: 1,
                y: 0,
                rotateX: 0,
                rotateY: 0,
                scale: 1,
              }
        }
        transition={prefersReduced ? { duration: 0.14 } : SPRING_3D}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ArchitecturalTabPanel3DProps {
  tabKey: string;
  children: ReactNode;
  className?: string;
}

/**
 * Smooth 3D spring turn-in for Grid / Live Map / Split and dashboard sub-tab switches.
 */
export function ArchitecturalTabPanel3D({
  tabKey,
  children,
  className = '',
}: ArchitecturalTabPanel3DProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div style={{ perspective: '1400px' }} className={className}>
      <motion.div
        key={tabKey}
        style={{
          transformOrigin: '50% 12%',
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity',
        }}
        initial={
          prefersReduced
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: 16,
                rotateX: 4,
                rotateY: -1.8,
                scale: 0.982,
              }
        }
        animate={
          prefersReduced
            ? { opacity: 1 }
            : {
                opacity: 1,
                y: 0,
                rotateX: 0,
                rotateY: 0,
                scale: 1,
              }
        }
        transition={
          prefersReduced
            ? { duration: 0.12 }
            : { type: 'spring', stiffness: 210, damping: 25, mass: 0.8 }
        }
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ArchitecturalSection3DProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * 3D perspective architectural reveal for editorial sections.
 * Supports immediate mode for hero/above-the-fold sections and safe viewport trigger for below-fold sections.
 */
export function ArchitecturalSection3D({
  children,
  className = '',
  delay = 0,
  immediate = false,
}: ArchitecturalSection3DProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialPose = { opacity: 0, y: 24, rotateX: 3.2, scale: 0.986 };
  const settledPose = { opacity: 1, y: 0, rotateX: 0, scale: 1 };

  return (
    <div style={{ perspective: '1500px' }}>
      <motion.div
        className={className}
        style={{
          transformOrigin: 'center top',
          willChange: 'transform, opacity',
        }}
        initial={initialPose}
        animate={immediate ? settledPose : undefined}
        whileInView={immediate ? undefined : settledPose}
        viewport={immediate ? undefined : { once: true, amount: 0.01 }}
        transition={{
          type: 'spring',
          stiffness: 165,
          damping: 24,
          mass: 0.9,
          delay,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ArchitecturalCardReveal3DProps {
  children: ReactNode;
  index?: number;
  className?: string;
}

/**
 * Staggered 3D perspective entrance for property cards, directory portals, and service pillars.
 */
export function ArchitecturalCardReveal3D({
  children,
  index = 0,
  className = '',
}: ArchitecturalCardReveal3DProps) {
  const prefersReduced = useReducedMotion();
  const cappedDelay = Math.min(index * 0.055, 0.24);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      style={{
        perspective: 1200,
        transformOrigin: '50% 25%',
        willChange: 'transform, opacity',
      }}
      initial={{
        opacity: 0,
        y: 20,
        rotateX: 5,
        rotateY: index % 2 === 0 ? -2.2 : 2.2,
        scale: 0.97,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
      }}
      viewport={{ once: true, amount: 0.01 }}
      transition={{
        type: 'spring',
        stiffness: 180,
        damping: 24,
        mass: 0.85,
        delay: cappedDelay,
      }}
    >
      {children}
    </motion.div>
  );
}
