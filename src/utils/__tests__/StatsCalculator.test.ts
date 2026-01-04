import { describe, it, expect } from 'vitest';
import { StatsCalculator } from '../StatsCalculator';
import { ModuleType } from '../../core/Types';
import type { Cluster, Module, GameStats } from '../../core/Types';

describe('StatsCalculator', () => {
  describe('calculateStats', () => {
    it('should return base stats for empty cluster', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const stats = StatsCalculator.calculateStats(cluster, []);
      
      expect(stats).toEqual({
        velocity: 1.0,
        reach: 50,
        stability: 0.5,
        density: 1.0
      });
    });

    it('should calculate density based on cluster size', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 5
      };
      
      const stats = StatsCalculator.calculateStats(cluster, []);
      
      expect(stats.density).toBe(1 + (5 - 1) * 0.1); // 1.4
    });

    it('should calculate stats for THRUSTER module', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'thruster1',
          type: ModuleType.THRUSTER,
          position: { x: 1, y: 0 },
          level: 1,
          color: '#00FF88'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.velocity).toBe(1.0 + 0.2 * 1); // 1.2
      expect(stats.reach).toBe(50);
      expect(stats.stability).toBe(0.5);
    });

    it('should calculate stats for THRUSTER with higher level', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'thruster1',
          type: ModuleType.THRUSTER,
          position: { x: 1, y: 0 },
          level: 3,
          color: '#00FF88'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.velocity).toBe(1.0 + 0.2 * 3); // 1.6
    });

    it('should calculate stats for MAGNET module', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'magnet1',
          type: ModuleType.MAGNET,
          position: { x: 1, y: 0 },
          level: 1,
          color: '#7700FF'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.reach).toBe(50 + 20 * 1); // 70
      expect(stats.velocity).toBe(1.0);
    });

    it('should calculate stats for MAGNET with higher level', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'magnet1',
          type: ModuleType.MAGNET,
          position: { x: 1, y: 0 },
          level: 2,
          color: '#7700FF'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.reach).toBe(50 + 20 * 2); // 90
    });

    it('should calculate stats for PLATING module', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'plating1',
          type: ModuleType.PLATING,
          position: { x: 1, y: 0 },
          level: 1,
          color: '#FFD700'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.stability).toBe(0.5 + 0.1 * 1); // 0.6
      expect(stats.velocity).toBe(1.0);
    });

    it('should calculate stats for PLATING with higher level', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'plating1',
          type: ModuleType.PLATING,
          position: { x: 1, y: 0 },
          level: 4,
          color: '#FFD700'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.stability).toBe(0.5 + 0.1 * 4); // 0.9
    });

    it('should calculate stats for multiple modules of same type', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'thruster1',
          type: ModuleType.THRUSTER,
          position: { x: 1, y: 0 },
          level: 1,
          color: '#00FF88'
        },
        {
          id: 'thruster2',
          type: ModuleType.THRUSTER,
          position: { x: -1, y: 0 },
          level: 2,
          color: '#00FF88'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.velocity).toBe(1.0 + 0.2 * 1 + 0.2 * 2); // 1.6
    });

    it('should calculate stats for combination of different module types', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'thruster1',
          type: ModuleType.THRUSTER,
          position: { x: 1, y: 0 },
          level: 1,
          color: '#00FF88'
        },
        {
          id: 'magnet1',
          type: ModuleType.MAGNET,
          position: { x: -1, y: 0 },
          level: 2,
          color: '#7700FF'
        },
        {
          id: 'plating1',
          type: ModuleType.PLATING,
          position: { x: 0, y: 1 },
          level: 1,
          color: '#FFD700'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.velocity).toBe(1.0 + 0.2 * 1); // 1.2
      expect(stats.reach).toBe(50 + 20 * 2); // 90
      expect(stats.stability).toBe(0.5 + 0.1 * 1); // 0.6
    });

    it('should ignore WEAPON modules in stat calculation', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      };
      
      const modules: Module[] = [
        {
          id: 'weapon1',
          type: ModuleType.WEAPON,
          position: { x: 1, y: 0 },
          level: 1,
          color: '#FF0055'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      // Weapon should not affect stats
      expect(stats.velocity).toBe(1.0);
      expect(stats.reach).toBe(50);
      expect(stats.stability).toBe(0.5);
    });

    it('should combine density with module stats', () => {
      const cluster: Cluster = {
        core: { x: 0, y: 0 },
        modules: [],
        size: 3
      };
      
      const modules: Module[] = [
        {
          id: 'thruster1',
          type: ModuleType.THRUSTER,
          position: { x: 1, y: 0 },
          level: 1,
          color: '#00FF88'
        }
      ];
      
      const stats = StatsCalculator.calculateStats(cluster, modules);
      
      expect(stats.density).toBe(1 + (3 - 1) * 0.1); // 1.2
      expect(stats.velocity).toBe(1.0 + 0.2 * 1); // 1.2
    });
  });
});

