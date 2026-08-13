import React from 'react';
import { motion } from 'motion/react';

interface CaptureEffectProps {
  x: number; // percentage or px
  y: number;
}

export const CaptureEffect: React.FC<CaptureEffectProps> = ({ x, y }) => {
  const particles = Array.from({ length: 12 });

  return (
    <div
      className="aria-hidden pointer-events-none absolute z-30 flex items-center justify-center"
      style={{ left: `${x}%`, top: `${y}%`, width: '12.5%', height: '12.5%' }}
    >
      {/* Radial Shockwave Ring */}
      <motion.div
        initial={{ scale: 0.2, opacity: 1, borderWidth: '6px' }}
        animate={{ scale: 2.2, opacity: 0, borderWidth: '0px' }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="absolute h-full w-full rounded-full border-amber-400 shadow-[0_0_20px_#f59e0b]"
      />

      {/* Core Flash */}
      <motion.div
        initial={{ scale: 0.1, opacity: 0.9 }}
        animate={{ scale: 1.5, opacity: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="absolute h-full w-full rounded-full bg-gradient-to-r from-amber-300 via-orange-500 to-red-500 blur-sm"
      />

      {/* Radial Spark Particles */}
      {particles.map((_, i) => {
        const angle = (i * 360) / particles.length;
        const rad = (angle * Math.PI) / 180;
        const dist = 35 + Math.random() * 20;
        const dx = Math.cos(rad) * dist;
        const dy = Math.sin(rad) * dist;

        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: dx, y: dy, scale: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="absolute h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fbbf24]"
          />
        );
      })}
    </div>
  );
};
