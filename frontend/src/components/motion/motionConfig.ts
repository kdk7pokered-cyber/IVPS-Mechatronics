import { Variants } from 'framer-motion';

export const EASE_INDUSTRIAL: [number, number, number, number] = [0.19, 1, 0.22, 1];

export const SPRING_MECHATRONIC = {
  stiffness: 340,
  damping: 26,
  mass: 0.7
};

export const SPRING_MAGNETIC = {
  stiffness: 380,
  damping: 22
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 14, scale: 0.992, filter: 'blur(4px)' },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.38, ease: EASE_INDUSTRIAL }
  },
  exit: {
    opacity: 0,
    y: -8,
    filter: 'blur(2px)',
    transition: { duration: 0.18, ease: 'easeIn' }
  }
};
