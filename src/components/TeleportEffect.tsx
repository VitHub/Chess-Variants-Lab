import React from 'react';
import { motion } from 'motion/react';

interface TeleportEffectProps {
  x: number; // percentage (0..100)
  y: number; // percentage (0..100)
}

export const TeleportEffect: React.FC<TeleportEffectProps> = ({ x, y }) => {
  const portalRays = Array.from({ length: 8 });

  return (
    <div
      className="aria-hidden pointer-events-none absolute z-30 flex items-center justify-center"
      style={{ left: `${x}%`, top: `${y}%`, width: '12.5%', height: '12.5%' }}
    >
      {/* Expanding Warp Portal Rings */}
      <motion.div
        initial={{ scale: 0.1, opacity: 0.9, rotate: 0 }}
        animate={{ scale: 2.2, opacity: 0, rotate: 180 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="absolute h-full w-full rounded-full border-2 border-cyan-400 shadow-[0_0_24px_#22d3ee]"
      />
      <motion.div
        initial={{ scale: 0.2, opacity: 1, rotate: 0 }}
        animate={{ scale: 1.8, opacity: 0, rotate: -180 }}
        transition={{ duration: 0.55, ease: 'easeOut', delay: 0.05 }}
        className="absolute h-full w-full rounded-full border-2 border-indigo-400 shadow-[0_0_18px_#818cf8]"
      />

      {/* Core Dimensional Glow Vortex */}
      <motion.div
        initial={{ scale: 0.1, opacity: 1 }}
        animate={{ scale: 1.4, opacity: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="absolute h-full w-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-500 blur-sm"
      />

      {/* Radial Portal Beams */}
      {portalRays.map((_, i) => {
        const angle = (i * 360) / portalRays.length;
        const rad = (angle * Math.PI) / 180;
        const dist = 32 + Math.random() * 15;
        const dx = Math.cos(rad) * dist;
        const dy = Math.sin(rad) * dist;

        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, scale: 1.2, opacity: 1 }}
            animate={{ x: dx, y: dy, scale: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="absolute h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9]"
          />
        );
      })}
    </div>
  );
};
