import type { TargetAndTransition, Transition } from 'motion/react';
import type { AnimationPreset } from '../types/mindmap';

export interface MotionPresetConfig {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  exit: TargetAndTransition;
  transition: Transition;
  className?: string;
}

export function getMotionConfig(
  preset: AnimationPreset = 'cinematic',
  durationMs = 500
): MotionPresetConfig {
  const sec = Math.max(0.18, Math.min(2.0, durationMs / 1000));
  const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

  switch (preset) {
    case 'fade':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: sec, ease: 'easeOut' },
      };
    case 'slide':
      return {
        initial: { opacity: 0, x: 32 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -24 },
        transition: { duration: sec, ease: easeOutExpo },
      };
    case 'zoom':
      return {
        initial: { opacity: 0, scale: 0.88 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.94 },
        transition: { duration: sec, ease: easeOutExpo },
      };
    case 'blur':
      return {
        initial: { opacity: 0, filter: 'blur(10px)', y: 8 },
        animate: { opacity: 1, filter: 'blur(0px)', y: 0 },
        exit: { opacity: 0, filter: 'blur(6px)' },
        transition: { duration: sec, ease: easeOutExpo },
      };
    case 'scale':
      return {
        initial: { opacity: 0, scale: 0.94, y: 12 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.96 },
        transition: { duration: sec, ease: easeOutExpo },
      };
    case 'rotate':
      return {
        initial: { opacity: 0, rotate: -3, scale: 0.95 },
        animate: { opacity: 1, rotate: 0, scale: 1 },
        exit: { opacity: 0, rotate: 2 },
        transition: { duration: sec, ease: easeOutExpo },
      };
    case 'flip':
      return {
        initial: { opacity: 0, rotateX: 16, y: 12 },
        animate: { opacity: 1, rotateX: 0, y: 0 },
        exit: { opacity: 0, rotateX: -10 },
        transition: { duration: sec, ease: easeOutExpo },
      };
    case 'glitch':
      return {
        initial: { opacity: 0.4, x: -4 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0 },
        transition: { duration: sec * 0.8, ease: easeOutExpo },
        className: 'anim-glitch-enter',
      };
    case 'typewriter':
      return {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0 },
        transition: { duration: sec * 0.75, ease: easeOutExpo },
      };
    case 'particles':
      return {
        initial: { opacity: 0, scale: 0.92, y: 10 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.96 },
        transition: { duration: sec, ease: easeOutExpo },
      };
    case 'cinematic':
    default:
      return {
        initial: { opacity: 0, y: 18, scale: 0.97, filter: 'blur(4px)' },
        animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
        exit: { opacity: 0, y: -10, scale: 0.98 },
        transition: { duration: sec, ease: easeOutExpo },
      };
  }
}
