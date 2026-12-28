import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform
} from 'framer-motion';
import {
  EASE_INDUSTRIAL,
  SPRING_MAGNETIC,
  SPRING_MECHATRONIC,
  pageVariants
} from './motionConfig';
import { IndustrialShaderCanvas } from './IndustrialShaderCanvas';

export { EASE_INDUSTRIAL, SPRING_MECHATRONIC, SPRING_MAGNETIC, pageVariants };

export const ScrollProgressLaser: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001
  });

  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none">
      <motion.div
        style={{ scaleX }}
        className="relative h-full bg-gradient-to-r from-[#1D4ED8] via-[#0EA5E9] to-[#7DD3FC] origin-left shadow-[0_0_14px_rgba(56,189,248,0.85)]"
      >
        <span className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-[5px] rounded-full bg-[#E0F2FE] blur-[2px] opacity-90" />
      </motion.div>
    </div>
  );
};

export const PageTransition: React.FC<{ children: React.ReactNode; viewKey: string }> = ({
  children,
  viewKey
}) => (
  <motion.div
    key={viewKey}
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
  >
    {children}
  </motion.div>
);

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  className?: string;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  direction = 'up',
  className = ''
}) => {
  const offset =
    direction === 'up'
      ? { y: 22, x: 0 }
      : direction === 'down'
      ? { y: -22, x: 0 }
      : direction === 'left'
      ? { x: 26, y: 0 }
      : direction === 'right'
      ? { x: -26, y: 0 }
      : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, filter: 'blur(4px)', ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.52, delay, ease: EASE_INDUSTRIAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerGrid: React.FC<{
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}> = ({ children, className = '', staggerDelay = 0.055 }) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.05 }}
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: staggerDelay
        }
      }
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 20, scale: 0.965, filter: 'blur(3px)' },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        transition: { duration: 0.46, ease: EASE_INDUSTRIAL }
      }
    }}
    className={className}
  >
    {children}
  </motion.div>
);

interface SpotlightTiltCardProps {
  children: React.ReactNode;
  className?: string;
  tiltMax?: number;
  spotlightColor?: string;
  rimColor?: string;
  onClick?: () => void;
}

export const SpotlightTiltCard: React.FC<SpotlightTiltCardProps> = ({
  children,
  className = '',
  tiltMax = 5,
  spotlightColor = 'rgba(56, 189, 248, 0.12)',
  rimColor = 'rgba(56, 189, 248, 0.55)',
  onClick
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const px = useMotionValue(-320);
  const py = useMotionValue(-320);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [tiltMax, -tiltMax]), SPRING_MECHATRONIC);
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-tiltMax, tiltMax]), SPRING_MECHATRONIC);
  const sheenAngle = useTransform(mouseX, [0, 1], [105, 138]);

  const spotlightBg = useMotionTemplate`radial-gradient(360px circle at ${px}px ${py}px, ${spotlightColor}, transparent 72%)`;
  const anisotropicSheen = useMotionTemplate`linear-gradient(${sheenAngle}deg, transparent 28%, rgba(255, 255, 255, 0.09) 48%, rgba(125, 211, 252, 0.08) 52%, transparent 72%)`;
  const rimHighlight = useMotionTemplate`radial-gradient(240px circle at ${px}px ${py}px, ${rimColor}, transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPos = e.clientX - rect.left;
    const yPos = e.clientY - rect.top;
    px.set(xPos);
    py.set(yPos);
    mouseX.set(xPos / rect.width);
    mouseY.set(yPos / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    px.set(-320);
    py.set(-320);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1100,
        transformStyle: 'preserve-3d'
      }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.22, ease: EASE_INDUSTRIAL }}
      className={`relative group ${className}`}
    >
      {/* Layer 1: Pointer-tracked radial specular spotlight */}
      <motion.div
        style={{ background: spotlightBg }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
      />
      {/* Layer 2: Anisotropic brushed-metal diagonal sheen */}
      <motion.div
        style={{ background: anisotropicSheen }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
      />
      {/* Layer 3: Chamfered 1px metallic rim-light reflection */}
      <motion.div
        style={{
          background: rimHighlight,
          padding: '1px',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude'
        }}
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
      />
      {children}
    </motion.div>
  );
};

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING_MAGNETIC);
  const springY = useSpring(y, SPRING_MAGNETIC);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.14);
    y.set(dy * 0.18);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.965 }}
      className={`relative overflow-hidden group/btn ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-20 -translate-x-full group-hover/btn:translate-x-[420%] transition-transform duration-700 ease-out"
      />
      {children}
    </motion.button>
  );
};

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  suffix = '',
  prefix = '',
  duration = 1100
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frameId: number;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {displayValue.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

export const BlueprintBackdrop: React.FC<{ className?: string; intensity?: number }> = ({
  className = '',
  intensity = 1.0
}) => (
  <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
    <IndustrialShaderCanvas intensity={intensity} />
    <div className="absolute inset-0 blueprint-grid opacity-35 mix-blend-screen" />
    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/40 to-transparent" />
  </div>
);
