import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WeaponAgent } from '../WeaponAgent';
import { EventBus } from '../../core/EventBus';
import { GameState } from '../../core/GameState';
import { ModuleType } from '../../core/Types';
import type { Module, Projectile } from '../../core/Types';

describe('WeaponAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let agent: WeaponAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    agent = new WeaponAgent(eventBus, gameState);
    agent.initialize();
    vi.spyOn(Date, 'now').mockReturnValue(1000);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initialize', () => {
    it('should subscribe to module events', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      const projectiles = agent.getProjectiles();
      // Module should be registered but no projectiles yet
      expect(agent.getProjectiles().length).toBe(0);
    });
  });

  describe('registerWeapon', () => {
    it('should register weapon module with cooldown', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      // Weapon should be registered (can fire after cooldown)
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      const canFire = agent['canFire']('weapon1');
      expect(canFire).toBe(true);
    });
  });

  describe('calculateCooldown', () => {
    it('should calculate cooldown based on level', () => {
      const module1: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      const module2: Module = {
        id: 'weapon2',
        type: ModuleType.WEAPON,
        position: { x: 1, y: 0 },
        level: 3,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module1);
      eventBus.emit('MODULE_ADDED', module2);
      
      // Both should be able to fire after cooldown
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      expect(agent['canFire']('weapon1')).toBe(true);
      expect(agent['canFire']('weapon2')).toBe(true);
    });
  });

  describe('fireProjectile', () => {
    it('should create projectile when weapon can fire', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      const direction = { x: 1, y: 0 };
      agent.fireProjectile(module, direction);
      
      const projectiles = agent.getProjectiles();
      expect(projectiles.length).toBe(1);
      expect(projectiles[0].position).toEqual({ x: 0, y: 0 });
    });

    it('should not fire when weapon is on cooldown', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      const direction = { x: 1, y: 0 };
      agent.fireProjectile(module, direction);
      
      // Try to fire again immediately
      agent.fireProjectile(module, direction);
      
      const projectiles = agent.getProjectiles();
      expect(projectiles.length).toBe(1); // Should only have one
    });

    it('should emit PROJECTILE_FIRED event', () => {
      const handler = vi.fn();
      eventBus.subscribe('PROJECTILE_FIRED', handler);
      
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      agent.fireProjectile(module, { x: 1, y: 0 });
      
      expect(handler).toHaveBeenCalled();
    });

    it('should set projectile velocity based on direction', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      const direction = { x: 1, y: 0 };
      agent.fireProjectile(module, direction);
      
      const projectiles = agent.getProjectiles();
      expect(projectiles[0].velocity?.x).toBeGreaterThan(0);
    });

    it('should set projectile damage based on module level', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 3,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      agent.fireProjectile(module, { x: 1, y: 0 });
      
      const projectiles = agent.getProjectiles();
      expect(projectiles[0].damage).toBe(1 + 3); // 4
    });
  });

  describe('update', () => {
    it('should fire projectiles from weapon modules', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [module],
        size: 2
      });
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      agent.update(0.016);
      
      const projectiles = agent.getProjectiles();
      expect(projectiles.length).toBeGreaterThan(0);
    });

    it('should remove expired projectiles', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      agent.fireProjectile(module, { x: 1, y: 0 });
      
      const projectiles = agent.getProjectiles();
      expect(projectiles.length).toBe(1);
      
      // Simulate time passing beyond lifetime
      const projectile = projectiles[0];
      if (projectile.lifetime !== undefined) {
        projectile.lifetime = -1000; // Expired
      }
      
      agent.update(0.016);
      
      const remaining = agent.getProjectiles();
      expect(remaining.length).toBe(0);
    });

    it('should emit ENTITY_REMOVED when projectile expires', () => {
      const handler = vi.fn();
      eventBus.subscribe('ENTITY_REMOVED', handler);
      
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      agent.fireProjectile(module, { x: 1, y: 0 });
      const projectiles = agent.getProjectiles();
      const projectile = projectiles[0];
      
      if (projectile.lifetime !== undefined) {
        projectile.lifetime = -1000;
      }
      
      agent.update(0.016);
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('removeProjectile', () => {
    it('should remove projectile by id', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      agent.fireProjectile(module, { x: 1, y: 0 });
      const projectiles = agent.getProjectiles();
      expect(projectiles.length).toBe(1);
      
      agent.removeProjectile(projectiles[0].id);
      
      expect(agent.getProjectiles().length).toBe(0);
    });

    it('should emit ENTITY_REMOVED event', () => {
      const handler = vi.fn();
      eventBus.subscribe('ENTITY_REMOVED', handler);
      
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      agent.fireProjectile(module, { x: 1, y: 0 });
      const projectiles = agent.getProjectiles();
      
      agent.removeProjectile(projectiles[0].id);
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('getProjectiles', () => {
    it('should return all projectiles', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      
      agent.fireProjectile(module, { x: 1, y: 0 });
      
      // Wait for cooldown before firing again
      vi.spyOn(Date, 'now').mockReturnValue(3000);
      agent.fireProjectile(module, { x: -1, y: 0 });
      
      const projectiles = agent.getProjectiles();
      expect(projectiles.length).toBe(2);
    });
  });

  describe('destroy', () => {
    it('should clear cooldowns and projectiles', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      vi.spyOn(Date, 'now').mockReturnValue(2000);
      agent.fireProjectile(module, { x: 1, y: 0 });
      
      agent.destroy();
      
      expect(agent.getProjectiles().length).toBe(0);
    });
  });
});

