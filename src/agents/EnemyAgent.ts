import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState, GameStatus } from '../core/GameState';
import type { Enemy, Position } from '../core/Types';
import { ColorMap } from '../utils/ColorMap';

export class EnemyAgent extends Agent {
  private enemies: Map<string, Enemy> = new Map();
  private spawnTimer: number = 0;
  private baseSpawnInterval: number = 2000; // milliseconds
  private baseEnemySpeed: number = 50; // pixels per second
  private spawnRadius: number = 600; // pixels from player (scaled for 1200x800)

  initialize(): void {
    this.subscribe('ENEMY_KILLED', (event) => {
      const enemyId = event.data as string;
      this.removeEnemy(enemyId);
    });
  }

  private spawnEnemy(): void {
    const cluster = this.gameState.getCluster();
    const corePos = cluster.core;

    // Spawn at random position around the player
    const angle = Math.random() * Math.PI * 2;
    const distance = this.spawnRadius + Math.random() * 100;
    
    const spawnPos: Position = {
      x: corePos.x + Math.cos(angle) * distance,
      y: corePos.y + Math.sin(angle) * distance
    };

    const enemy: Enemy = {
      id: `enemy-${Date.now()}-${Math.random()}`,
      type: 'ENEMY' as any,
      position: spawnPos,
      color: ColorMap.SEEKER,
      speed: this.baseEnemySpeed,
      target: { ...corePos },
      health: 1,
      maxHealth: 1
    };

    this.enemies.set(enemy.id, enemy);
    this.emit('ENEMY_SPAWNED', enemy);
  }

  removeEnemy(enemyId: string): void {
    this.enemies.delete(enemyId);
    this.emit('ENTITY_REMOVED', enemyId);
  }

  update(deltaTime: number): void {
    const status = this.gameState.getStatus();
    if (status !== GameStatus.PLAYING) {
      return;
    }

    // Spawn enemies
    this.spawnTimer += deltaTime * 1000;
    const spawnInterval = Math.max(500, this.baseSpawnInterval - this.gameState.getLevel() * 50);
    
    if (this.spawnTimer >= spawnInterval) {
      this.spawnTimer = 0;
      this.spawnEnemy();
    }

    // Update enemy AI (move towards player core)
    const cluster = this.gameState.getCluster();
    const corePos = cluster.core;

    this.enemies.forEach(enemy => {
      // Update target to current core position
      enemy.target = { ...corePos };

      // Calculate direction to core
      const dx = corePos.x - enemy.position.x;
      const dy = corePos.y - enemy.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 0) {
        // Normalize direction
        const dirX = dx / distance;
        const dirY = dy / distance;

        // Move towards core
        enemy.position.x += dirX * enemy.speed * deltaTime;
        enemy.position.y += dirY * enemy.speed * deltaTime;

        // Update velocity for rendering
        enemy.velocity = {
          x: dirX * enemy.speed,
          y: dirY * enemy.speed
        };
      }
    });
  }

  getEnemies(): Enemy[] {
    return Array.from(this.enemies.values());
  }

  getEnemy(enemyId: string): Enemy | undefined {
    return this.enemies.get(enemyId);
  }

  destroy(): void {
    this.enemies.clear();
  }
}

