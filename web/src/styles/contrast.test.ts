import { describe, it, expect } from 'vitest';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}

function sRgbToLinear(c: number): number {
  const norm = c / 255;
  return norm <= 0.04045 ? norm / 12.92 : Math.pow((norm + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * sRgbToLinear(r) + 0.7152 * sRgbToLinear(g) + 0.0722 * sRgbToLinear(b);
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Design Tokens Contrast Compliance (WCAG AA >= 4.5:1)', () => {
  const CREAM = '#FFF9EF';
  const WHITE = '#FFFFFF';
  const PRIMARY = '#006B62';
  const ACCENT_TEXT = '#B45309';
  const INK = '#173B3A';
  const DANGER = '#B42318';

  it('verifies Primary text on Cream background exceeds 4.5:1', () => {
    const ratio = contrastRatio(PRIMARY, CREAM);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('verifies White text on Primary button exceeds 4.5:1', () => {
    const ratio = contrastRatio(WHITE, PRIMARY);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('verifies Ink text on Cream background exceeds 4.5:1', () => {
    const ratio = contrastRatio(INK, CREAM);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('verifies Accent text on Cream background exceeds 4.5:1', () => {
    const ratio = contrastRatio(ACCENT_TEXT, CREAM);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('verifies Danger text on White background exceeds 4.5:1', () => {
    const ratio = contrastRatio(DANGER, WHITE);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('verifies Accent Headline text on Cream background exceeds 3.0:1 for large text', () => {
    const ACCENT_HEADLINE = '#D97706';
    const ratio = contrastRatio(ACCENT_HEADLINE, CREAM);
    expect(ratio).toBeGreaterThanOrEqual(3.0);
  });

  it('verifies Saffron fails for text on Cream as documented and is restricted to shapes/icons', () => {
    const SAFFRON = '#F59E0B';
    const ratio = contrastRatio(SAFFRON, CREAM);
    expect(ratio).toBeLessThan(4.5); // Documented rule: use ACCENT_TEXT for text
  });
});
