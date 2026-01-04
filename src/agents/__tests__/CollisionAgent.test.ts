import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CollisionAgent } from '../CollisionAgent';
import { EventBus } from '../../core/EventBus';
import { GameState, GameStatus } from '../../core/GameState';
import { ModuleType } from '../../core/Types';
import type { Projectile, Enemy } from '../../core/Types';

describe('CollisionAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let agent: CollisionAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    agent = new CollisionAgent(eventBus, gameState);
    agent.initialize();
    gameState.setStatus(GameStatus.PLAYING);
  });

  describe('initialize', () => {
    it('should subscribe to module added events for plating', () => {
      const module = {
        id: 'plating1',
        type: ModuleType.PLATING
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      // Plating should be registered
      expect(agent['platingHealth'].has('plating1')).toBe(true);
    });
  });

  describe('checkProjectileEnemyCollision', () => {
    it('should detect collision when positions are close', () => {
      const projectile: Projectile = {
        id: 'proj1',
        type: 'PROJECTILE',
        position: { x: 0, y: 0 },
        color: '#FF0055',
        damage: 1,
        lifetime: 1000
      };
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 0.5, y: 0.5 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const result = agent['checkProjectileEnemyCollision'](projectile, enemy);
      expect(result).toBe(true);
    });

    it('should not detect collision when positions are far', () => {
      const projectile: Projectile = {
        id: 'proj1',
        type: 'PROJECTILE',
        position: { x: 0, y: 0 },
        color: '#FF0055',
        damage: 1,
        lifetime: 1000
      };
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 10, y: 10 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const result = agent['checkProjectileEnemyCollision'](projectile, enemy);
      expect(result).toBe(false);
    });
  });

  describe('checkEnemyClusterCollision', () => {
    it('should detect core hit', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const clusterPositions = [
        { x: 0, y: 0, id: 'core' }
      ];
      
      const result = agent['checkEnemyClusterCollision'](enemy, clusterPositions);
      expect(result.hit).toBe(true);
      expect(result.isCore).toBe(true);
    });

    it('should detect module hit', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 1, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const clusterPositions = [
        { x: 0, y: 0, id: 'core' },
        { x: 1, y: 0, id: 'module1', type: ModuleType.WEAPON }
      ];
      
      const result = agent['checkEnemyClusterCollision'](enemy, clusterPositions);
      expect(result.hit).toBe(true);
      expect(result.moduleId).toBe('module1');
      expect(result.isCore).toBe(false);
    });

    it('should not detect collision when far', () => {
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 10, y: 10 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const clusterPositions = [
        { x: 0, y: 0, id: 'core' }
      ];
      
      const result = agent['checkEnemyClusterCollision'](enemy, clusterPositions);
      expect(result.hit).toBe(false);
    });
  });

  describe('processProjectileEnemyCollision', () => {
    it('should damage enemy on collision', () => {
      const projectile: Projectile = {
        id: 'proj1',
        type: 'PROJECTILE',
        position: { x: 0, y: 0 },
        color: '#FF0055',
        damage: 1,
        lifetime: 1000
      };
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 0.5, y: 0.5 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 2,
        maxHealth: 2
      };
      
      agent.processProjectileEnemyCollision(projectile, enemy);
      
      expect(enemy.health).toBe(1);
    });

    it('should kill enemy when health reaches zero', () => {
      const handler = vi.fn();
      eventBus.subscribe('ENEMY_KILLED', handler);
      
      const projectile: Projectile = {
        id: 'proj1',
        type: 'PROJECTILE',
        position: { x: 0, y: 0 },
        color: '#FF0055',
        damage: 1,
        lifetime: 1000
      };
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 0.5, y: 0.5 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      agent.processProjectileEnemyCollision(projectile, enemy);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should emit PROJECTILE_HIT event', () => {
      const handler = vi.fn();
      eventBus.subscribe('PROJECTILE_HIT', handler);
      
      const projectile: Projectile = {
        id: 'proj1',
        type: 'PROJECTILE',
        position: { x: 0, y: 0 },
        color: '#FF0055',
        damage: 1,
        lifetime: 1000
      };
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 0.5, y: 0.5 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      agent.processProjectileEnemyCollision(projectile, enemy);
      
      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          data: 'proj1'
        })
      );
    });

    it('should not process same collision twice', () => {
      const projectile: Projectile = {
        id: 'proj1',
        type: 'PROJECTILE',
        position: { x: 0, y: 0 },
        color: '#FF0055',
        damage: 1,
        lifetime: 1000
      };
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 0.5, y: 0.5 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 2,
        maxHealth: 2
      };
      
      agent.processProjectileEnemyCollision(projectile, enemy);
      const healthAfterFirst = enemy.health;
      
      agent.processProjectileEnemyCollision(projectile, enemy);
      
      expect(enemy.health).toBe(healthAfterFirst); // Should not change
    });
  });

  describe('processEnemyClusterCollision', () => {
    it('should emit GAME_OVER on core hit', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_OVER', handler);
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const clusterPositions = [
        { x: 0, y: 0, id: 'core' }
      ];
      
      agent.processEnemyClusterCollision(enemy, clusterPositions);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should handle plating hit', () => {
      const module = {
        id: 'plating1',
        type: ModuleType.PLATING
      };
      eventBus.emit('MODULE_ADDED', module);
      
      const handler = vi.fn();
      eventBus.subscribe('PLATING_HIT', handler);
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 1, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const clusterPositions = [
        { x: 0, y: 0, id: 'core' },
        { x: 1, y: 0, id: 'plating1', type: ModuleType.PLATING }
      ];
      
      agent.processEnemyClusterCollision(enemy, clusterPositions);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should destroy plating after 3 hits', () => {
      const module = {
        id: 'plating1',
        type: ModuleType.PLATING
      };
      eventBus.emit('MODULE_ADDED', module);
      
      const handler = vi.fn();
      eventBus.subscribe('MODULE_DESTROYED', handler);
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 1, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const clusterPositions = [
        { x: 0, y: 0, id: 'core' },
        { x: 1, y: 0, id: 'plating1', type: ModuleType.PLATING }
      ];
      
      // Hit 3 times
      for (let i = 0; i < 3; i++) {
        agent.processEnemyClusterCollision(enemy, clusterPositions);
      }
      
      expect(handler).toHaveBeenCalled();
    });

    it('should set invincibility frames on module hit', () => {
      gameState.updateStats({ stability: 1.0 });
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 1, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const clusterPositions = [
        { x: 0, y: 0, id: 'core' },
        { x: 1, y: 0, id: 'module1', type: ModuleType.WEAPON }
      ];
      
      agent.processEnemyClusterCollision(enemy, clusterPositions);
      
      expect(gameState.isInvincible()).toBe(true);
    });

    it('should emit ENEMY_KILLED on cluster collision', () => {
      const handler = vi.fn();
      eventBus.subscribe('ENEMY_KILLED', handler);
      
      const enemy: Enemy = {
        id: 'enemy1',
        type: 'ENEMY',
        position: { x: 1, y: 0 },
        color: '#FF4444',
        speed: 50,
        target: null,
        health: 1,
        maxHealth: 1
      };
      
      const clusterPositions = [
        { x: 0, y: 0, id: 'core' },
        { x: 1, y: 0, id: 'module1', type: ModuleType.WEAPON }
      ];
      
      agent.processEnemyClusterCollision(enemy, clusterPositions);
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should emit collision check events', () => {
      const handler = vi.fn();
      eventBus.subscribe('CHECK_COLLISIONS', handler);
      
      agent.update(0.016);
      
      expect(handler).toHaveBeenCalledTimes(2); // PROJECTILE_ENEMY and ENEMY_CLUSTER
    });

    it('should not check collisions when not playing', () => {
      gameState.setStatus(GameStatus.PAUSED);
      const handler = vi.fn();
      eventBus.subscribe('CHECK_COLLISIONS', handler);
      
      agent.update(0.016);
      
      expect(handler).not.toHaveBeenCalled();
    });

    it('should not check collisions when invincible', () => {
      vi.spyOn(Date, 'now').mockReturnValue(1000);
      gameState.setInvincible(1000);
      vi.spyOn(Date, 'now').mockReturnValue(1500);
      
      const handler = vi.fn();
      eventBus.subscribe('CHECK_COLLISIONS', handler);
      
      agent.update(0.016);
      
      expect(handler).not.toHaveBeenCalled();
      
      vi.restoreAllMocks();
    });
  });

  describe('destroy', () => {
    it('should clear plating health and collision pairs', () => {
      const module = {
        id: 'plating1',
        type: ModuleType.PLATING
      };
      eventBus.emit('MODULE_ADDED', module);
      
      agent.destroy();
      
      expect(agent['platingHealth'].size).toBe(0);
      expect(agent['collisionPairs'].size).toBe(0);
    });
  });
});

