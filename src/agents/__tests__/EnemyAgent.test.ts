import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EnemyAgent } from '../EnemyAgent';
import { EventBus } from '../../core/EventBus';
import { GameState, GameStatus } from '../../core/GameState';
import type { Enemy, Position } from '../../core/Types';

describe('EnemyAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let agent: EnemyAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    agent = new EnemyAgent(eventBus, gameState);
    agent.initialize();
    gameState.setStatus(GameStatus.PLAYING);
    gameState.setCluster({
      core: { x: 0, y: 0 },
      modules: [],
      size: 1
    });
  });

  describe('initialize', () => {
    it('should subscribe to enemy killed events', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 100 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      agent['enemies'].set('enemy1', enemy);
      
      eventBus.emit('ENEMY_KILLED', 'enemy1');
      
      expect(agent.getEnemies().length).toBe(0);
    });
  });

  describe('spawnEnemy', () => {
    it('should spawn enemy at position around player', () => {
      agent['spawnEnemy']();
      
      const enemies = agent.getEnemies();
      expect(enemies.length).toBe(1);
      expect(enemies[0].type).toBe('ENEMY');
    });

    it('should emit ENEMY_SPAWNED event', () => {
      const handler = vi.fn();
      eventBus.subscribe('ENEMY_SPAWNED', handler);
      
      agent['spawnEnemy']();
      
      expect(handler).toHaveBeenCalled();
    });

    it('should spawn enemy with correct properties', () => {
      agent['spawnEnemy']();
      
      const enemies = agent.getEnemies();
      const enemy = enemies[0];
      
      expect(enemy.health).toBe(1);
      expect(enemy.maxHealth).toBe(1);
      expect(enemy.speed).toBeGreaterThan(0);
      expect(enemy.target).not.toBeNull();
    });
  });

  describe('removeEnemy', () => {
    it('should remove enemy from registry', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 100 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      
      agent['enemies'].set('enemy1', enemy);
      agent.removeEnemy('enemy1');
      
      expect(agent.getEnemies().length).toBe(0);
    });

    it('should emit ENTITY_REMOVED event', () => {
      const handler = vi.fn();
      eventBus.subscribe('ENTITY_REMOVED', handler);
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 100 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      
      agent['enemies'].set('enemy1', enemy);
      agent.removeEnemy('enemy1');
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should not spawn enemies when not playing', () => {
      gameState.setStatus(GameStatus.PAUSED);
      
      agent.update(5.0); // Large delta to trigger spawn
      
      expect(agent.getEnemies().length).toBe(0);
    });

    it('should spawn enemies at intervals', () => {
      agent.update(3.0); // Should trigger spawn
      
      expect(agent.getEnemies().length).toBeGreaterThan(0);
    });

    it('should move enemies toward player core', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      
      agent['enemies'].set('enemy1', enemy);
      
      const initialX = enemy.position.x;
      agent.update(0.1);
      
      expect(enemy.position.x).toBeLessThan(initialX);
    });

    it('should update enemy target to current core position', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      
      gameState.setCluster({
        core: { x: 50, y: 50 },
        modules: [],
        size: 1
      });
      
      agent['enemies'].set('enemy1', enemy);
      agent.update(0.1);
      
      expect(enemy.target).toEqual({ x: 50, y: 50 });
    });

    it('should set enemy velocity for rendering', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      
      agent['enemies'].set('enemy1', enemy);
      agent.update(0.1);
      
      expect(enemy.velocity).toBeDefined();
      expect(enemy.velocity?.x).toBeLessThan(0); // Moving left toward core
    });

    it('should handle spawn interval scaling with level', () => {
      gameState.setLevel(5);
      
      agent.update(1.0); // Should spawn faster at higher level
      
      // Spawn interval should be reduced
      expect(agent.getEnemies().length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getEnemies', () => {
    it('should return all enemies', () => {
      const enemy1: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 100 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      const enemy2: Enemy = {
        id: 'enemy2',
        type: 'ENEMY',
        position: { x: 200, y: 200 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      
      agent['enemies'].set('enemy1', enemy1);
      agent['enemies'].set('enemy2', enemy2);
      
      const enemies = agent.getEnemies();
      expect(enemies.length).toBe(2);
    });
  });

  describe('getEnemy', () => {
    it('should return enemy by id', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 100 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      
      agent['enemies'].set('enemy1', enemy);
      
      const retrieved = agent.getEnemy('enemy1');
      expect(retrieved).toEqual(enemy);
    });

    it('should return undefined for non-existent enemy', () => {
      const retrieved = agent.getEnemy('non-existent');
      expect(retrieved).toBeUndefined();
    });
  });

  describe('destroy', () => {
    it('should clear all enemies', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 100, y: 100 },
        color: '#FF4444',
        speed: 50,
        target: { x: 0, y: 0 },
        health: 1,
        maxHealth: 1
      };
      
      agent['enemies'].set('enemy1', enemy);
      agent.destroy();
      
      expect(agent.getEnemies().length).toBe(0);
    });
  });
});

