import { describe, it, expect } from 'vitest';
import { ModuleType, EntityType } from '../Types';

describe('Types', () => {
  describe('ModuleType enum', () => {
    it('should have all required module types', () => {
      expect(ModuleType.CORE).toBe('#FFFFFF');
      expect(ModuleType.WEAPON).toBe('#FF0055');
      expect(ModuleType.THRUSTER).toBe('#00FF88');
      expect(ModuleType.MAGNET).toBe('#7700FF');
      expect(ModuleType.PLATING).toBe('#FFD700');
    });

    it('should have unique values', () => {
      const values = Object.values(ModuleType);
      const uniqueValues = new Set(values);
      expect(values.length).toBe(uniqueValues.size);
    });
  });

  describe('EntityType enum', () => {
    it('should have all required entity types', () => {
      expect(EntityType.CORE).toBe('CORE');
      expect(EntityType.MODULE).toBe('MODULE');
      expect(EntityType.WEAPON).toBe('WEAPON');
      expect(EntityType.ENEMY).toBe('ENEMY');
      expect(EntityType.PROJECTILE).toBe('PROJECTILE');
      expect(EntityType.FRAGMENT).toBe('FRAGMENT');
    });

    it('should have unique values', () => {
      const values = Object.values(EntityType);
      const uniqueValues = new Set(values);
      expect(values.length).toBe(uniqueValues.size);
    });
  });
});

