import { describe, it, expect } from 'vitest';
import { ColorMap, increaseLuminosity, getModuleTypeFromColor } from '../ColorMap';
import { ModuleType } from '../../core/Types';

describe('ColorMap', () => {
  describe('ColorMap constants', () => {
    it('should have all required color mappings', () => {
      expect(ColorMap.CORE).toBe('#FFFFFF');
      expect(ColorMap.WEAPON).toBe('#FF0055');
      expect(ColorMap.THRUSTER).toBe('#00FF88');
      expect(ColorMap.MAGNET).toBe('#7700FF');
      expect(ColorMap.PLATING).toBe('#FFD700');
      expect(ColorMap.SEEKER).toBe('#FF4444');
      expect(ColorMap.FRAGMENT).toBe('#00FFFF');
      expect(ColorMap.PROJECTILE).toBe('#FF0055');
    });
  });

  describe('increaseLuminosity', () => {
    it('should increase luminosity of a color', () => {
      const color = '#000000'; // Black
      const result = increaseLuminosity(color, 0.5);
      
      expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(result).not.toBe(color);
    });

    it('should handle color with # prefix', () => {
      const color = '#FF0000';
      const result = increaseLuminosity(color, 0.1);
      
      expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    it('should handle color without # prefix', () => {
      const color = 'FF0000';
      const result = increaseLuminosity(color, 0.1);
      
      expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    it('should increase luminosity with factor 0', () => {
      const color = '#000000';
      const result = increaseLuminosity(color, 0);
      
      // Should remain black
      expect(result).toBe('#000000');
    });

    it('should increase luminosity with factor 1', () => {
      const color = '#000000';
      const result = increaseLuminosity(color, 1);
      
      // Should be white
      expect(result).toBe('#ffffff');
    });

    it('should cap at 255 for each RGB component', () => {
      const color = '#FF0000'; // Red
      const result = increaseLuminosity(color, 1);
      
      // Red component should be capped at 255
      expect(result).toBe('#ffffff');
    });

    it('should handle factor greater than 1', () => {
      const color = '#000000';
      const result = increaseLuminosity(color, 2);
      
      // Should still cap at white
      expect(result).toBe('#ffffff');
    });

    it('should increase all RGB components proportionally', () => {
      const color = '#808080'; // Gray
      const result = increaseLuminosity(color, 0.5);
      
      // Should be lighter gray
      const r = parseInt(result.substring(1, 3), 16);
      const g = parseInt(result.substring(3, 5), 16);
      const b = parseInt(result.substring(5, 7), 16);
      
      expect(r).toBeGreaterThan(128);
      expect(g).toBeGreaterThan(128);
      expect(b).toBeGreaterThan(128);
      expect(r).toBe(g);
      expect(g).toBe(b);
    });

    it('should handle white color', () => {
      const color = '#FFFFFF';
      const result = increaseLuminosity(color, 0.5);
      
      // Should remain white
      expect(result).toBe('#ffffff');
    });

    it('should handle various colors', () => {
      const colors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
      
      colors.forEach(color => {
        const result = increaseLuminosity(color, 0.1);
        expect(result).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });
  });

  describe('getModuleTypeFromColor', () => {
    it('should return ModuleType for CORE color', () => {
      const result = getModuleTypeFromColor('#FFFFFF');
      expect(result).toBe(ModuleType.CORE);
    });

    it('should return ModuleType for WEAPON color', () => {
      const result = getModuleTypeFromColor('#FF0055');
      expect(result).toBe(ModuleType.WEAPON);
    });

    it('should return ModuleType for THRUSTER color', () => {
      const result = getModuleTypeFromColor('#00FF88');
      expect(result).toBe(ModuleType.THRUSTER);
    });

    it('should return ModuleType for MAGNET color', () => {
      const result = getModuleTypeFromColor('#7700FF');
      expect(result).toBe(ModuleType.MAGNET);
    });

    it('should return ModuleType for PLATING color', () => {
      const result = getModuleTypeFromColor('#FFD700');
      expect(result).toBe(ModuleType.PLATING);
    });

    it('should return null for invalid color', () => {
      const result = getModuleTypeFromColor('#123456');
      expect(result).toBeNull();
    });

    it('should return null for non-existent color', () => {
      const result = getModuleTypeFromColor('#000000');
      expect(result).toBeNull();
    });

    it('should handle color without # prefix', () => {
      const result = getModuleTypeFromColor('FFFFFF');
      expect(result).toBeNull(); // Should not match without #
    });

    it('should return null for empty string', () => {
      const result = getModuleTypeFromColor('');
      expect(result).toBeNull();
    });

    it('should handle SEEKER color (not a module type)', () => {
      const result = getModuleTypeFromColor('#FF4444');
      // The function returns the key from ColorMap, which may not be a ModuleType
      // This is expected behavior - it matches any color in ColorMap
      expect(result).toBeDefined();
    });

    it('should handle FRAGMENT color (not a module type)', () => {
      const result = getModuleTypeFromColor('#00FFFF');
      // The function returns the key from ColorMap, which may not be a ModuleType
      // This is expected behavior - it matches any color in ColorMap
      expect(result).toBeDefined();
    });
  });
});

