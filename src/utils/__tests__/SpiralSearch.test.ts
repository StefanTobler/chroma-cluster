import { describe, it, expect, beforeEach } from 'vitest';
import { SpiralSearch } from '../SpiralSearch';
import type { Position } from '../../core/Types';

describe('SpiralSearch', () => {
  describe('findNextAdjacentSlot', () => {
    it('should find adjacent slot when cluster is empty', () => {
      const search = new SpiralSearch();
      const corePosition: Position = { x: 0, y: 0 };
      const slot = search.findNextAdjacentSlot(corePosition, []);
      
      expect(slot).not.toBeNull();
      expect(slot).toHaveProperty('x');
      expect(slot).toHaveProperty('y');
      
      // Should be adjacent to core
      if (slot) {
        const dx = Math.abs(slot.x - corePosition.x);
        const dy = Math.abs(slot.y - corePosition.y);
        expect(dx).toBeLessThanOrEqual(1);
        expect(dy).toBeLessThanOrEqual(1);
        expect(dx + dy).toBeGreaterThan(0); // Not the same position
      }
    });

    it('should find slot adjacent to core when modules exist', () => {
      const corePosition: Position = { x: 0, y: 0 };
      const existingModules: Position[] = [
        { x: 1, y: 0 } // Right of core
      ];
      
      const search = new SpiralSearch([corePosition, ...existingModules]);
      const slot = search.findNextAdjacentSlot(corePosition, existingModules);
      
      expect(slot).not.toBeNull();
      if (slot) {
        // Should not be the same as existing module
        expect(slot).not.toEqual(existingModules[0]);
        // Should be adjacent to core or existing module
        const isAdjacentToCore = 
          Math.abs(slot.x - corePosition.x) <= 1 && 
          Math.abs(slot.y - corePosition.y) <= 1;
        const isAdjacentToModule = 
          Math.abs(slot.x - existingModules[0].x) <= 1 && 
          Math.abs(slot.y - existingModules[0].y) <= 1;
        expect(isAdjacentToCore || isAdjacentToModule).toBe(true);
      }
    });

    it('should find slot when multiple modules exist', () => {
      const corePosition: Position = { x: 0, y: 0 };
      const existingModules: Position[] = [
        { x: 1, y: 0 },  // Right
        { x: -1, y: 0 }, // Left
        { x: 0, y: 1 }   // Up
      ];
      
      const search = new SpiralSearch([corePosition, ...existingModules]);
      const slot = search.findNextAdjacentSlot(corePosition, existingModules);
      
      expect(slot).not.toBeNull();
      if (slot) {
        // Should not match any existing position
        expect(slot).not.toEqual(corePosition);
        existingModules.forEach(module => {
          expect(slot).not.toEqual(module);
        });
      }
    });

    it('should use spiral expansion when no direct adjacent slots', () => {
      const corePosition: Position = { x: 0, y: 0 };
      // Fill all 8 adjacent positions
      const existingModules: Position[] = [
        { x: 1, y: 0 },   // Right
        { x: -1, y: 0 },  // Left
        { x: 0, y: 1 },   // Up
        { x: 0, y: -1 },  // Down
        { x: 1, y: 1 },   // Top-right
        { x: -1, y: 1 },  // Top-left
        { x: 1, y: -1 },  // Bottom-right
        { x: -1, y: -1 }  // Bottom-left
      ];
      
      const search = new SpiralSearch([corePosition, ...existingModules]);
      const slot = search.findNextAdjacentSlot(corePosition, existingModules);
      
      expect(slot).not.toBeNull();
      if (slot) {
        // Should be at distance 2 from core (next ring)
        const distance = Math.sqrt(
          Math.pow(slot.x - corePosition.x, 2) + 
          Math.pow(slot.y - corePosition.y, 2)
        );
        expect(distance).toBeGreaterThan(1);
        expect(distance).toBeLessThanOrEqual(2);
      }
    });

    it('should find slot even in dense clusters', () => {
      // Create a dense cluster
      const corePosition: Position = { x: 0, y: 0 };
      const existingModules: Position[] = [];
      
      // Fill positions in a moderate radius
      for (let x = -10; x <= 10; x++) {
        for (let y = -10; y <= 10; y++) {
          if (x !== 0 || y !== 0) {
            existingModules.push({ x, y });
          }
        }
      }
      
      const search = new SpiralSearch([corePosition, ...existingModules]);
      const slot = search.findNextAdjacentSlot(corePosition, existingModules);
      
      // Should still find a slot (spiral expansion will find one)
      expect(slot).not.toBeNull();
      if (slot) {
        // Should be at distance > 10 from core
        const distance = Math.sqrt(slot.x * slot.x + slot.y * slot.y);
        expect(distance).toBeGreaterThan(10);
      }
    });

    it('should handle positions with different coordinates', () => {
      const corePosition: Position = { x: 100, y: 200 };
      const existingModules: Position[] = [
        { x: 101, y: 200 }
      ];
      
      const search = new SpiralSearch([corePosition, ...existingModules]);
      const slot = search.findNextAdjacentSlot(corePosition, existingModules);
      
      expect(slot).not.toBeNull();
      if (slot) {
        expect(slot).not.toEqual(corePosition);
        expect(slot).not.toEqual(existingModules[0]);
      }
    });
  });

  describe('position tracking', () => {
    it('should track occupied positions correctly', () => {
      const occupied: Position[] = [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 0, y: 1 }
      ];
      
      const search = new SpiralSearch(occupied);
      const slot = search.findNextAdjacentSlot({ x: 0, y: 0 }, [
        { x: 1, y: 0 },
        { x: 0, y: 1 }
      ]);
      
      expect(slot).not.toBeNull();
      if (slot) {
        // Should not be any of the occupied positions
        occupied.forEach(pos => {
          expect(slot).not.toEqual(pos);
        });
      }
    });

    it('should update occupied positions on each call', () => {
      const corePosition: Position = { x: 0, y: 0 };
      const search = new SpiralSearch();
      
      // First call
      const slot1 = search.findNextAdjacentSlot(corePosition, []);
      expect(slot1).not.toBeNull();
      
      // Second call with first slot now occupied
      if (slot1) {
        const slot2 = search.findNextAdjacentSlot(corePosition, [slot1]);
        expect(slot2).not.toBeNull();
        if (slot2) {
          expect(slot2).not.toEqual(slot1);
        }
      }
    });
  });
});

