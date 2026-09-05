import React from 'react';
import { Piece, PieceColor, PieceType } from '../types';
import { getPieceStack } from '../utils/chessRules';

interface DiskPieceProps {
  piece: Piece;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  customWhiteColor?: string;
  customWhiteStroke?: string;
  customBlackColor?: string;
  customBlackStroke?: string;
  isInspecting?: boolean;
}

export const DiskPiece: React.FC<DiskPieceProps> = ({
  piece,
  size = 'md',
  className = '',
  customWhiteColor,
  customWhiteStroke,
  customBlackColor,
  customBlackStroke,
  isInspecting = false,
}) => {
  const stack = getPieceStack(piece);
  const stackHeight = stack.length;
  const topPiece = stack[stack.length - 1] || piece;
  const isWhite = topPiece.color === 'w';

  // Size dimensions
  const diameterClasses = {
    sm: 'w-7 h-7 sm:w-8 sm:h-8 text-[11px]',
    md: 'w-9 h-9 sm:w-11 sm:h-11 text-xs',
    lg: 'w-12 h-12 sm:w-14 sm:h-14 text-sm',
  }[size];

  // Colors
  const whiteFace = customWhiteColor || '#f8fafc';
  const whiteRim = '#cbd5e1';
  const whiteShadow = 'rgba(0, 0, 0, 0.35)';
  const whiteIconColor = customWhiteStroke || '#0f172a';

  const blackFace = customBlackColor || '#1e293b';
  const blackRim = '#0f172a';
  const blackShadow = 'rgba(0, 0, 0, 0.55)';
  const blackIconColor = customBlackStroke || '#f1f5f9';

  const renderIcon = (type: PieceType, iconColor: string) => {
    switch (type) {
      case 'p':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" style={{ color: iconColor }}>
            <circle cx="12" cy="7" r="3.2" />
            <path d="M9 13c0-1.6 1.3-3 3-3s3 1.4 3 3v2H9v-2z" />
            <rect x="7" y="16.5" width="10" height="2.5" rx="1.2" />
            <rect x="5.5" y="19" width="13" height="2.2" rx="1" />
          </svg>
        );
      case 'r':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" style={{ color: iconColor }}>
            <path d="M5 5h3v3h2V5h4v3h2V5h3v5H5V5z" />
            <path d="M7 10h10v6H7z" />
            <path d="M5 16h14v2H5z" />
            <rect x="4" y="18.5" width="16" height="3" rx="1" />
          </svg>
        );
      case 'n':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" style={{ color: iconColor }}>
            <path d="M19 19H5v-2h2c0-2.5 1-4 3-5.5-1-.5-1.5-1.5-1.5-2.5 0-2 2-4 5-4 1.5 0 2.5.5 3 1.5.5 1 .5 2 0 3.5l1.5 1.5c1 1 1 3.5 1 5.5v2.5zM12 8c.6 0 1-.4 1-1s-.4-1-1-1-1 .4-1 1 .4 1 1 1z" />
          </svg>
        );
      case 'b':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" style={{ color: iconColor }}>
            <circle cx="12" cy="4" r="1.5" />
            <path d="M12 6.5C9.5 6.5 7.5 9 7.5 12c0 2.5 1.8 4.5 3.5 5.5v1h2v-1c1.7-1 3.5-3 3.5-5.5 0-3-2-5.5-4.5-5.5z" />
            <path d="M11 10.5l2 3M13 10.5l-2 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="6" y="19" width="12" height="2.5" rx="1" />
          </svg>
        );
      case 'q':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" style={{ color: iconColor }}>
            <circle cx="4.5" cy="8" r="1.3" />
            <circle cx="8.5" cy="5.5" r="1.3" />
            <circle cx="12" cy="4.5" r="1.4" />
            <circle cx="15.5" cy="5.5" r="1.3" />
            <circle cx="19.5" cy="8" r="1.3" />
            <path d="M5 10l2 6h10l2-6-3.5 3L12 7l-3.5 6L5 10z" />
            <rect x="6" y="17.5" width="12" height="2" rx="0.8" />
            <rect x="5" y="20" width="14" height="2" rx="0.8" />
          </svg>
        );
      case 'k':
        return (
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" style={{ color: iconColor }}>
            <path d="M11 2h2v2h2v2h-2v2h-2V6H9V4h2V2z" />
            <path d="M8 9c-2 0-3 1.5-3 3.5 0 2 1.5 3.5 3 4.5v1.5h8V17c1.5-1 3-2.5 3-4.5 0-2-1-3.5-3-3.5-1.5 0-2.5.8-3 1.8C10.5 9.8 9.5 9 8 9z" />
            <rect x="6" y="19" width="12" height="2.5" rx="1" />
          </svg>
        );
    }
  };

  // Stack layers rendering (Stack & Crack layered disk effect)
  // We render up to 4 visual physical disk layers underneath the top disk
  const visibleLayers = Math.min(stackHeight, 5);

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* 3D Physical Stacking Under-Rims (Stack & Crack Style) */}
      {visibleLayers > 1 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {Array.from({ length: visibleLayers - 1 }).map((_, idx) => {
            const layerPiece = stack[idx];
            const isLayerWhite = layerPiece.color === 'w';
            const offset = (visibleLayers - 1 - idx) * 3; // 3px step per disk layer

            return (
              <div
                key={`disk-rim-${idx}`}
                className={`absolute rounded-full border shadow-sm transition-all duration-200 ${diameterClasses}`}
                style={{
                  transform: `translateY(${offset}px) scale(${1 - offset * 0.015})`,
                  backgroundColor: isLayerWhite ? '#e2e8f0' : '#0f172a',
                  borderColor: isLayerWhite ? '#94a3b8' : '#334155',
                  boxShadow: `0 ${offset + 2}px 6px rgba(0,0,0,0.35)`,
                  zIndex: idx + 1,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Top Disk Face (Checker Piece) */}
      <div
        className={`relative z-10 flex items-center justify-center rounded-full border-2 transition-transform duration-150 active:scale-95 ${diameterClasses}`}
        style={{
          backgroundColor: isWhite ? whiteFace : blackFace,
          borderColor: isWhite ? whiteRim : blackRim,
          boxShadow: `0 4px 10px ${isWhite ? whiteShadow : blackShadow}, inset 0 2px 4px rgba(255,255,255,${
            isWhite ? '0.6' : '0.15'
          }), inset 0 -3px 4px rgba(0,0,0,${isWhite ? '0.15' : '0.4'})`,
        }}
      >
        {/* Inner concentric ring for classic tournament checker disk look */}
        <div
          className="absolute inset-1 rounded-full border border-dashed opacity-30 pointer-events-none"
          style={{ borderColor: isWhite ? '#475569' : '#94a3b8' }}
        />

        {/* Piece Icon */}
        <div className="relative z-10 flex items-center justify-center">
          {renderIcon(topPiece.type, isWhite ? whiteIconColor : blackIconColor)}
        </div>
      </div>

      {/* Stack Height Count Badge (Stack & Crack Style) */}
      {stackHeight > 1 && (
        <div
          className="absolute -top-1.5 -right-1.5 z-20 flex h-4 min-w-[16px] sm:h-5 sm:min-w-[20px] items-center justify-center rounded-full px-1 font-mono text-[9px] sm:text-[10px] font-black shadow-lg border"
          style={{
            backgroundColor: isWhite ? '#0284c7' : '#f59e0b',
            color: '#ffffff',
            borderColor: isWhite ? '#38bdf8' : '#fbbf24',
          }}
          title={`Stack of ${stackHeight} pieces (${stack.map((p) => p.type.toUpperCase()).join(' on ')})`}
        >
          {stackHeight}
        </div>
      )}
    </div>
  );
};
