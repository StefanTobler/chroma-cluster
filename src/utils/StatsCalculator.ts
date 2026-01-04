import type { GameStats, Cluster, Module } from '../core/Types';
import { ModuleType } from '../core/Types';

/**
 * Calculate game stats based on cluster and modules
 */
export class StatsCalculator {
  static calculateStats(cluster: Cluster, modules: Module[]): GameStats {
    const baseStats: GameStats = {
      velocity: 1.0,
      reach: 50,
      stability: 0.5,
      density: 1.0
    };

    // Calculate density based on cluster size
    baseStats.density = 1 + (cluster.size - 1) * 0.1;

    // Calculate stats from modules
    modules.forEach(module => {
      switch (module.type) {
        case ModuleType.THRUSTER:
          baseStats.velocity += 0.2 * module.level;
          break;
        case ModuleType.MAGNET:
          baseStats.reach += 20 * module.level;
          break;
        case ModuleType.PLATING:
          baseStats.stability += 0.1 * module.level;
          break;
      }
    });

    return baseStats;
  }
}

