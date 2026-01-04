import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ModuleSystemAgent } from '../ModuleSystemAgent';
import { EventBus } from '../../core/EventBus';
import { GameState } from '../../core/GameState';
import { ModuleType } from '../../core/Types';
import type { Module } from '../../core/Types';

describe('ModuleSystemAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let agent: ModuleSystemAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    agent = new ModuleSystemAgent(eventBus, gameState);
    agent.initialize();
  });

  describe('initialize', () => {
    it('should subscribe to module events', () => {
      const module: Module = {
        id: 'test-module',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      expect(agent.getModuleCount(ModuleType.WEAPON)).toBe(1);
    });
  });

  describe('registerModule', () => {
    it('should register a new module', () => {
      const module: Module = {
        id: 'test-module',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      expect(agent.hasModule(ModuleType.WEAPON)).toBe(true);
      expect(agent.getModuleCount(ModuleType.WEAPON)).toBe(1);
    });

    it('should increment weapon count for weapon modules', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      expect(agent.getModuleCount(ModuleType.WEAPON)).toBe(1);
      expect(agent.canAddWeapon()).toBe(true);
    });
  });

  describe('upgradeModule', () => {
    it('should upgrade existing module level', () => {
      const module: Module = {
        id: 'test-module',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      eventBus.emit('MODULE_UPGRADED', module);
      
      const upgraded = agent.getModule(ModuleType.WEAPON);
      expect(upgraded?.level).toBe(2);
    });

    it('should increase color luminosity on upgrade', () => {
      const module: Module = {
        id: 'test-module',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      const originalColor = agent.getModule(ModuleType.WEAPON)?.color;
      
      eventBus.emit('MODULE_UPGRADED', module);
      const upgradedColor = agent.getModule(ModuleType.WEAPON)?.color;
      
      expect(upgradedColor).not.toBe(originalColor);
    });

    it('should register module if it does not exist when upgrading', () => {
      const module: Module = {
        id: 'test-module',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_UPGRADED', module);
      
      expect(agent.hasModule(ModuleType.WEAPON)).toBe(true);
    });
  });

  describe('getModuleCount', () => {
    it('should return 0 for non-existent module type', () => {
      expect(agent.getModuleCount(ModuleType.WEAPON)).toBe(0);
    });

    it('should return correct count for module type', () => {
      const module1: Module = {
        id: 'thruster1',
        type: ModuleType.THRUSTER,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#00FF88'
      };
      const module2: Module = {
        id: 'thruster2',
        type: ModuleType.THRUSTER,
        position: { x: 1, y: 0 },
        level: 1,
        color: '#00FF88'
      };
      
      eventBus.emit('MODULE_ADDED', module1);
      eventBus.emit('MODULE_ADDED', module2);
      
      expect(agent.getModuleCount(ModuleType.THRUSTER)).toBe(2);
    });
  });

  describe('hasModule', () => {
    it('should return false for non-existent module', () => {
      expect(agent.hasModule(ModuleType.WEAPON)).toBe(false);
    });

    it('should return true for existing module', () => {
      const module: Module = {
        id: 'test-module',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      expect(agent.hasModule(ModuleType.WEAPON)).toBe(true);
    });
  });

  describe('getModule', () => {
    it('should return null for non-existent module', () => {
      expect(agent.getModule(ModuleType.WEAPON)).toBeNull();
    });

    it('should return module for existing type', () => {
      const module: Module = {
        id: 'test-module',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      const retrieved = agent.getModule(ModuleType.WEAPON);
      expect(retrieved).not.toBeNull();
      expect(retrieved?.id).toBe('test-module');
    });
  });

  describe('getAllModules', () => {
    it('should return empty array when no modules', () => {
      expect(agent.getAllModules()).toEqual([]);
    });

    it('should return all modules', () => {
      const module1: Module = {
        id: 'module1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      const module2: Module = {
        id: 'module2',
        type: ModuleType.THRUSTER,
        position: { x: 1, y: 0 },
        level: 1,
        color: '#00FF88'
      };
      
      eventBus.emit('MODULE_ADDED', module1);
      eventBus.emit('MODULE_ADDED', module2);
      
      const all = agent.getAllModules();
      expect(all.length).toBe(2);
    });
  });

  describe('getWeaponModules', () => {
    it('should return only weapon modules', () => {
      const weapon: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      const thruster: Module = {
        id: 'thruster1',
        type: ModuleType.THRUSTER,
        position: { x: 1, y: 0 },
        level: 1,
        color: '#00FF88'
      };
      
      eventBus.emit('MODULE_ADDED', weapon);
      eventBus.emit('MODULE_ADDED', thruster);
      
      const weapons = agent.getWeaponModules();
      expect(weapons.length).toBe(1);
      expect(weapons[0].type).toBe(ModuleType.WEAPON);
    });
  });

  describe('canAddWeapon', () => {
    it('should return true when weapon count is less than max', () => {
      expect(agent.canAddWeapon()).toBe(true);
    });

    it('should return true when weapon count is 1', () => {
      const module: Module = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      expect(agent.canAddWeapon()).toBe(true);
    });

    it('should return false when weapon count reaches max', () => {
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
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module1);
      eventBus.emit('MODULE_ADDED', module2);
      
      expect(agent.canAddWeapon()).toBe(false);
    });
  });

  describe('generateLevelUpChoices', () => {
    it('should generate 3 choices', () => {
      const choices = agent.generateLevelUpChoices();
      expect(choices.length).toBe(3);
    });

    it('should include weapons when weapon count is less than max', () => {
      const choices = agent.generateLevelUpChoices();
      const hasWeapon = choices.some(c => c.type === ModuleType.WEAPON);
      expect(hasWeapon).toBe(true);
    });

    it('should not include weapons when weapon count is at max', () => {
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
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module1);
      eventBus.emit('MODULE_ADDED', module2);
      
      const choices = agent.generateLevelUpChoices();
      const hasWeapon = choices.some(c => c.type === ModuleType.WEAPON);
      expect(hasWeapon).toBe(false);
    });

    it('should mark existing modules as upgrades', () => {
      const module: Module = {
        id: 'thruster1',
        type: ModuleType.THRUSTER,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#00FF88'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      const choices = agent.generateLevelUpChoices();
      const thrusterChoice = choices.find(c => c.type === ModuleType.THRUSTER);
      expect(thrusterChoice).toBeDefined();
      expect(thrusterChoice?.description).toContain('Level 2');
    });
  });

  describe('calculateStats', () => {
    it('should calculate stats based on modules', () => {
      const thruster: Module = {
        id: 'thruster1',
        type: ModuleType.THRUSTER,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#00FF88'
      };
      
      eventBus.emit('MODULE_ADDED', thruster);
      
      const stats = agent.calculateStats();
      expect(stats.velocity).toBeGreaterThan(1.0);
    });
  });

  describe('update', () => {
    it('should update game state stats', () => {
      const thruster: Module = {
        id: 'thruster1',
        type: ModuleType.THRUSTER,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#00FF88'
      };
      
      eventBus.emit('MODULE_ADDED', thruster);
      agent.update(0.016);
      
      const stats = gameState.getStats();
      expect(stats.velocity).toBeGreaterThan(1.0);
    });
  });

  describe('destroy', () => {
    it('should clear module registry', () => {
      const module: Module = {
        id: 'test-module',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      expect(agent.getAllModules().length).toBe(1);
      
      agent.destroy();
      
      expect(agent.getAllModules().length).toBe(0);
      expect(agent.canAddWeapon()).toBe(true);
    });
  });
});

