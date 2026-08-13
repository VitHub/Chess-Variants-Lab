import { ThemeConfig, ThemeId } from '../types';

export const THEMES: Record<ThemeId, ThemeConfig> = {
  cyber: {
    id: 'cyber',
    name: 'Cyber Neon',
    lightSquare: '#2a2a36',
    darkSquare: '#1a1a22',
    accentSquare: '#ffb703',
    moveIndicator: 'rgba(255, 183, 3, 0.45)',
    border: '#333344',
    boardBg: '#12121a',
    tallyColor: '#ffd700', // High contrast yellow
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Forest',
    lightSquare: '#eeeed2',
    darkSquare: '#769656',
    accentSquare: '#f7c04a',
    moveIndicator: 'rgba(247, 192, 74, 0.5)',
    border: '#4d6935',
    boardBg: '#2d3b22',
    tallyColor: '#ff3366', // High contrast neon red
  },
  walnut: {
    id: 'walnut',
    name: 'Classic Walnut',
    lightSquare: '#f0d9b5',
    darkSquare: '#b58863',
    accentSquare: '#e29578',
    moveIndicator: 'rgba(226, 149, 120, 0.5)',
    border: '#8c5a3c',
    boardBg: '#4a2c1d',
    tallyColor: '#ffd700',
  },
  slate: {
    id: 'slate',
    name: 'Modern Slate',
    lightSquare: '#e2e8f0',
    darkSquare: '#64748b',
    accentSquare: '#38bdf8',
    moveIndicator: 'rgba(56, 189, 248, 0.5)',
    border: '#334155',
    boardBg: '#0f172a',
    tallyColor: '#f43f5e',
  },
};
