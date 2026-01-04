import { ModuleType } from '../core/Types';

/**
 * Color mapping utility for entity types
 */
export const ColorMap = {
  CORE: '#FFFFFF',
  WEAPON: '#FF0055',
  THRUSTER: '#00FF88',
  MAGNET: '#7700FF',
  PLATING: '#FFD700',
  SEEKER: '#FF4444',
  FRAGMENT: '#00FFFF',
  PROJECTILE: '#FF0055'
} as const;

/**
 * Increase color luminosity for upgrades
 * @param color Hex color string
 * @param factor Luminosity increase factor (0-1)
 * @returns New hex color string with increased luminosity
 */
export function increaseLuminosity(color: string, factor: number): string {
  // Remove # if present
  const hex = color.replace('#', '');
  
  // Convert to RGB
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Increase luminosity
  const newR = Math.min(255, Math.floor(r + (255 - r) * factor));
  const newG = Math.min(255, Math.floor(g + (255 - g) * factor));
  const newB = Math.min(255, Math.floor(b + (255 - b) * factor));

  // Convert back to hex
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

/**
 * Get module type from color
 */
export function getModuleTypeFromColor(color: string): ModuleType | null {
  const entries = Object.entries(ColorMap) as [string, string][];
  for (const [type, mapColor] of entries) {
    if (mapColor === color) {
      return type as ModuleType;
    }
  }
  return null;
}

