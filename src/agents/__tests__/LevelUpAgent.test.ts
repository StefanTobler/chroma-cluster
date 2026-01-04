import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LevelUpAgent } from '../LevelUpAgent';
import { ModuleSystemAgent } from '../ModuleSystemAgent';
import { EventBus } from '../../core/EventBus';
import { GameState } from '../../core/GameState';
import { ModuleType } from '../../core/Types';
import type { LevelUpChoice } from '../../core/Types';

describe('LevelUpAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let moduleSystemAgent: ModuleSystemAgent;
  let agent: LevelUpAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    moduleSystemAgent = new ModuleSystemAgent(eventBus, gameState);
    agent = new LevelUpAgent(eventBus, gameState, moduleSystemAgent);
    agent.initialize();
  });

  describe('initialize', () => {
    it('should subscribe to level up events', () => {
      const handler = vi.fn();
      eventBus.subscribe('LEVEL_UP_CHOICES_READY', handler);
      
      eventBus.emit('LEVEL_UP');
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('showLevelUpChoices', () => {
    it('should generate and set level up choices', () => {
      const handler = vi.fn();
      eventBus.subscribe('LEVEL_UP_CHOICES_READY', handler);
      
      eventBus.emit('LEVEL_UP');
      
      expect(handler).toHaveBeenCalled();
      const choices = gameState.getLevelUpChoices();
      expect(choices.length).toBe(3);
    });
  });

  describe('applyLevelUpChoice', () => {
    it('should upgrade existing module', () => {
      const module = {
        id: 'thruster1',
        type: ModuleType.THRUSTER,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#00FF88'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      const choice: LevelUpChoice = {
        type: ModuleType.THRUSTER,
        color: '#00FF88',
        description: 'Thruster'
      };
      
      const handler = vi.fn();
      eventBus.subscribe('MODULE_UPGRADED', handler);
      
      // Directly test the method
      agent['applyLevelUpChoice'](choice);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should add new module when not existing', () => {
      const choice: LevelUpChoice = {
        type: ModuleType.THRUSTER,
        color: '#00FF88',
        description: 'Thruster'
      };
      
      const handler = vi.fn();
      eventBus.subscribe('MODULE_ADDED', handler);
      
      eventBus.emit('LEVEL_UP_SELECTED', choice);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should enforce weapon limit', () => {
      // Add 2 weapons
      const weapon1 = {
        id: 'weapon1',
        type: ModuleType.WEAPON,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      const weapon2 = {
        id: 'weapon2',
        type: ModuleType.WEAPON,
        position: { x: 1, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', weapon1);
      eventBus.emit('MODULE_ADDED', weapon2);
      
      const choice: LevelUpChoice = {
        type: ModuleType.WEAPON,
        color: '#FF0055',
        description: 'Weapon'
      };
      
      const handler = vi.fn();
      eventBus.subscribe('LEVEL_UP_COMPLETE', handler);
      
      eventBus.emit('LEVEL_UP_SELECTED', choice);
      
      // Should complete without adding weapon
      expect(handler).toHaveBeenCalled();
    });

    it('should emit LEVEL_UP_COMPLETE after applying choice', () => {
      const choice: LevelUpChoice = {
        type: ModuleType.THRUSTER,
        color: '#00FF88',
        description: 'Thruster'
      };
      
      const handler = vi.fn();
      eventBus.subscribe('LEVEL_UP_COMPLETE', handler);
      
      eventBus.emit('LEVEL_UP_SELECTED', choice);
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should not throw when called', () => {
      expect(() => {
        agent.update(0.016);
      }).not.toThrow();
    });
  });

  describe('destroy', () => {
    it('should not throw when called', () => {
      expect(() => {
        agent.destroy();
      }).not.toThrow();
    });
  });
});

