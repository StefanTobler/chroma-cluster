import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState, GameStatus } from '../core/GameState';
import { ModuleType } from '../core/Types';
import type { Entity, Projectile, Enemy } from '../core/Types';

interface PlatingHealth {
  moduleId: string;
  health: number;
  maxHealth: number;
}

export class CollisionAgent extends Agent {
  private platingHealth: Map<string, PlatingHealth> = new Map();
  private collisionPairs: Set<string> = new Set(); // Track collisions to prevent duplicate processing

  initialize(): void {
    this.subscribe('MODULE_ADDED', (event) => {
      const module = event.data as { id: string; type: ModuleType };
      if (module.type === ModuleType.PLATING) {
        this.platingHealth.set(module.id, {
          moduleId: module.id,
          health: 3,
          maxHealth: 3
        });
      }
    });

    this.subscribe('MODULE_UPGRADED', (event) => {
      const module = event.data as { id: string; type: ModuleType };
      if (module.type === ModuleType.PLATING) {
        const health = this.platingHealth.get(module.id);
        if (health) {
          health.maxHealth = 3 + module.level;
          health.health = health.maxHealth;
        }
      }
    });
  }

  private getCollisionKey(id1: string, id2: string): string {
    return id1 < id2 ? `${id1}-${id2}` : `${id2}-${id1}`;
  }

  private checkProjectileEnemyCollision(projectile: Projectile, enemy: Enemy): boolean {
    const dx = projectile.position.x - enemy.position.x;
    const dy = projectile.position.y - enemy.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < 1.0; // Pixel-perfect collision
  }

  private checkEnemyClusterCollision(enemy: Enemy, clusterPositions: Array<{ x: number; y: number; id?: string; type?: ModuleType }>): { hit: boolean; moduleId?: string; isCore?: boolean } {
    for (const pos of clusterPositions) {
      const dx = enemy.position.x - pos.x;
      const dy = enemy.position.y - pos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < 1.0) {
        if (pos.id === 'core' || !pos.id) {
          return { hit: true, isCore: true };
        } else {
          return { hit: true, moduleId: pos.id, isCore: false };
        }
      }
    }
    return { hit: false };
  }

  update(deltaTime: number): void {
    const status = this.gameState.getStatus();
    if (status !== GameStatus.PLAYING || this.gameState.isInvincible()) {
      return;
    }

    // Clear collision pairs from last frame
    this.collisionPairs.clear();

    // Get all entities from other agents via events
    // For now, we'll need to query them directly or they'll emit their entities
    // This is a simplified version - in production, you'd have a better entity registry

    // Check projectile-enemy collisions
    this.emit('CHECK_COLLISIONS', { type: 'PROJECTILE_ENEMY' });

    // Check enemy-cluster collisions
    this.emit('CHECK_COLLISIONS', { type: 'ENEMY_CLUSTER' });
  }

  /**
   * Process collision between projectile and enemy
   */
  processProjectileEnemyCollision(projectile: Projectile, enemy: Enemy): void {
    const key = this.getCollisionKey(projectile.id, enemy.id);
    if (this.collisionPairs.has(key)) {
      return; // Already processed
    }

    if (this.checkProjectileEnemyCollision(projectile, enemy)) {
      this.collisionPairs.add(key);

      // Damage enemy
      if (enemy.health !== undefined) {
        enemy.health -= projectile.damage;
        
        if (enemy.health <= 0) {
          // Enemy killed
          this.emit('ENEMY_KILLED', enemy.position);
        }
      }

      // Remove projectile
      this.emit('PROJECTILE_HIT', projectile.id);
    }
  }

  /**
   * Process collision between enemy and cluster
   */
  processEnemyClusterCollision(enemy: Enemy, clusterPositions: Array<{ x: number; y: number; id?: string; type?: ModuleType }>): void {
    const collision = this.checkEnemyClusterCollision(enemy, clusterPositions);
    
    if (!collision.hit) {
      return;
    }

    if (collision.isCore) {
      // Core hit - game over
      this.emit('CORE_HIT', null);
      this.emit('GAME_OVER', null);
    } else if (collision.moduleId) {
      // Module hit
      const module = clusterPositions.find(p => p.id === collision.moduleId);
      
      if (module?.type === ModuleType.PLATING) {
        // Plating hit
        this.handlePlatingHit(collision.moduleId);
      } else {
        // Other module hit - remove it
        this.emit('MODULE_DESTROYED', collision.moduleId);
      }

      // Set invincibility frames
      const stats = this.gameState.getStats();
      this.gameState.setInvincible(stats.stability * 1000);

      // Remove enemy
      this.emit('ENEMY_KILLED', enemy.position);
    }
  }

  private handlePlatingHit(moduleId: string): void {
    const health = this.platingHealth.get(moduleId);
    if (!health) {
      return;
    }

    health.health--;
    
    if (health.health <= 0) {
      // Plating destroyed
      this.platingHealth.delete(moduleId);
      this.emit('MODULE_DESTROYED', moduleId);
    } else {
      this.emit('PLATING_HIT', { moduleId, health: health.health });
    }
  }

  destroy(): void {
    this.platingHealth.clear();
    this.collisionPairs.clear();
  }
}

