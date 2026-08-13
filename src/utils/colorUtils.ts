/**
 * Calculates the exact mathematical complementary color for a given hex color string.
 * Converts HEX -> HSL -> Shifts Hue by 180° -> Converts back to HEX.
 */
export function getComplementaryColor(hex: string): string {
  try {
    let c = hex.replace('#', '').trim();
    if (c.length === 3) {
      c = c.split('').map((x) => x + x).join('');
    }
    if (c.length !== 6) return '#06B6D4';

    const r = parseInt(c.substring(0, 2), 16) / 255;
    const g = parseInt(c.substring(2, 4), 16) / 255;
    const b = parseInt(c.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        case b:
          h = (r - g) / d + 4;
          break;
      }
      h /= 6;
    }

    // Shift Hue by 180 degrees (0.5 in 0..1 scale)
    const compH = (h + 0.5) % 1.0;

    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;

    const compR = Math.round(hue2rgb(p, q, compH + 1 / 3) * 255);
    const compG = Math.round(hue2rgb(p, q, compH) * 255);
    const compB = Math.round(hue2rgb(p, q, compH - 1 / 3) * 255);

    const toHex = (n: number) => n.toString(16).padStart(2, '0');
    return `#${toHex(compR)}${toHex(compG)}${toHex(compB)}`.toUpperCase();
  } catch (e) {
    return '#F59E0B';
  }
}

export interface PieceColorPreset {
  id: string;
  name: string;
  whiteColor: string;
  whiteStroke: string;
  blackColor: string;
  blackStroke: string;
}

export const PIECE_COLOR_PRESETS: PieceColorPreset[] = [
  {
    id: 'classic',
    name: 'Classic Staunton',
    whiteColor: '#FFFFFF',
    whiteStroke: '#111111',
    blackColor: '#121212',
    blackStroke: '#FFFFFF',
  },
  {
    id: 'amber_indigo',
    name: 'Amber Gold & Deep Indigo (Complementary)',
    whiteColor: '#F59E0B',
    whiteStroke: '#000000',
    blackColor: '#312E81',
    blackStroke: '#F59E0B',
  },
  {
    id: 'cyan_crimson',
    name: 'Electric Cyan & Crimson Red (Complementary)',
    whiteColor: '#06B6D4',
    whiteStroke: '#000000',
    blackColor: '#E11D48',
    blackStroke: '#FFFFFF',
  },
  {
    id: 'lime_violet',
    name: 'Vivid Lime & Deep Violet (Complementary)',
    whiteColor: '#84CC16',
    whiteStroke: '#000000',
    blackColor: '#7C3AED',
    blackStroke: '#FFFFFF',
  },
  {
    id: 'gold_obsidian',
    name: 'High-Contrast Gold & Obsidian',
    whiteColor: '#FFD700',
    whiteStroke: '#000000',
    blackColor: '#18181B',
    blackStroke: '#FFD700',
  },
  {
    id: 'peach_teal',
    name: 'Pastel Peach & Slate Teal (Complementary)',
    whiteColor: '#FFD1AC',
    whiteStroke: '#000000',
    blackColor: '#0F766E',
    blackStroke: '#FFFFFF',
  },
];
