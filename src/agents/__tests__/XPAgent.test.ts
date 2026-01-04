import { describe, it, expect, beforeEach, vi } from 'vitest';
import { XPAgent } from '../XPAgent';
import { EventBus } from '../../core/EventBus';
import { GameState } from '../../core/GameState';
import type { Position, Fragment } from '../../core/Types';

describe('XPAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let agent: XPAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    agent = new XPAgent(eventBus, gameState);
    agent.initialize();
    gameState.setCluster({
      core: { x: 0, y: 0 },
      modules: [],
      size: 1
    });
  });

  describe('initialize', () => {
    it('should subscribe to enemy killed events', () => {
      const position: Position = { x: 100, y: 100 };
      eventBus.emit('ENEMY_KILLED', position);
      
      const fragments = agent.getFragments();
      expect(fragments.length).toBe(1);
    });
  });

  describe('spawnFragment', () => {
    it('should create fragment at enemy position', () => {
      const position: Position = { x: 100, y: 100 };
      agent['spawnFragment'](position);
      
      const fragments = agent.getFragments();
      expect(fragments.length).toBe(1);
      expect(fragments[0].position).toEqual(position);
    });

    it('should emit FRAGMENT event', () => {
      const handler = vi.fn();
      eventBus.subscribe('FRAGMENT', handler);
      
      const position: Position = { x: 100, y: 100 };
      agent['spawnFragment'](position);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should create fragment with correct properties', () => {
      const position: Position = { x: 100, y: 100 };
      agent['spawnFragment'](position);
      
      const fragments = agent.getFragments();
      const fragment = fragments[0];
      
      expect(fragment.type).toBe('FRAGMENT');
      expect(fragment.value).toBe(1);
      expect(fragment.collected).toBe(false);
    });
  });

  describe('collectFragment', () => {
    it('should add XP to game state', () => {
      const fragment: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 5, y: 0 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      
      agent['fragments'].set('fragment1', fragment);
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      
      agent['collectFragment']('fragment1');
      
      expect(gameState.getXP()).toBe(1);
    });

    it('should remove fragment after collection', () => {
      const fragment: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 5, y: 0 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      
      agent['fragments'].set('fragment1', fragment);
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      
      agent['collectFragment']('fragment1');
      
      expect(agent.getFragments().length).toBe(0);
    });

    it('should emit ENTITY_REMOVED event', () => {
      const handler = vi.fn();
      eventBus.subscribe('ENTITY_REMOVED', handler);
      
      const fragment: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 5, y: 0 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      
      agent['fragments'].set('fragment1', fragment);
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      
      agent['collectFragment']('fragment1');
      
      expect(handler).toHaveBeenCalled();
    });

    it('should trigger level up when XP threshold reached', () => {
      const handler = vi.fn();
      eventBus.subscribe('LEVEL_UP', handler);
      
      gameState.setXPToNextLevel(1);
      const fragment: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 5, y: 0 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      
      agent['fragments'].set('fragment1', fragment);
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      
      agent['collectFragment']('fragment1');
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('handleLevelUp', () => {
    it('should increment level', () => {
      gameState.setLevel(1);
      gameState.addXP(10);
      gameState.setXPToNextLevel(10);
      
      agent['handleLevelUp']();
      
      expect(gameState.getLevel()).toBe(2);
    });

    it('should reset XP and increase threshold', () => {
      gameState.addXP(10);
      gameState.setXPToNextLevel(10);
      
      agent['handleLevelUp']();
      
      expect(gameState.getXP()).toBe(0);
      expect(gameState.getXPToNextLevel()).toBeGreaterThan(10);
    });

    it('should emit LEVEL_UP event', () => {
      const handler = vi.fn();
      eventBus.subscribe('LEVEL_UP', handler);
      
      gameState.setLevel(1);
      gameState.addXP(10);
      gameState.setXPToNextLevel(10);
      
      agent['handleLevelUp']();
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('getCollectionRadius', () => {
    it('should return base radius plus reach stat', () => {
      gameState.updateStats({ reach: 100 });
      
      const radius = agent['getCollectionRadius']();
      expect(radius).toBe(50 + 100); // base + reach
    });
  });

  describe('update', () => {
    it('should collect fragments within collection radius', () => {
      const fragment: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 5, y: 0 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      
      agent['fragments'].set('fragment1', fragment);
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      gameState.updateStats({ reach: 100 });
      
      agent.update(0.016);
      
      expect(agent.getFragments().length).toBe(0);
      expect(gameState.getXP()).toBe(1);
    });

    it('should orbit fragments within reach but not close enough', () => {
      const fragment: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 30, y: 0 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      
      agent['fragments'].set('fragment1', fragment);
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      gameState.updateStats({ reach: 100 });
      
      const initialPos = { ...fragment.position };
      agent.update(0.016);
      
      // Position should change (orbiting)
      expect(fragment.position.x).not.toBe(initialPos.x);
    });

    it('should not collect fragments outside collection radius', () => {
      const fragment: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 1000, y: 1000 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      
      agent['fragments'].set('fragment1', fragment);
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      
      agent.update(0.016);
      
      expect(agent.getFragments().length).toBe(1);
    });
  });

  describe('getFragments', () => {
    it('should return only uncollected fragments', () => {
      const fragment1: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 100, y: 100 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      const fragment2: Fragment = {
        id: 'fragment2',
        type: 'FRAGMENT',
        position: { x: 200, y: 200 },
        color: '#00FFFF',
        value: 1,
        collected: true
      };
      
      agent['fragments'].set('fragment1', fragment1);
      agent['fragments'].set('fragment2', fragment2);
      
      const fragments = agent.getFragments();
      expect(fragments.length).toBe(1);
      expect(fragments[0].id).toBe('fragment1');
    });
  });

  describe('destroy', () => {
    it('should clear all fragments', () => {
      const fragment: Fragment = {
        id: 'fragment1',
        type: 'FRAGMENT',
        position: { x: 100, y: 100 },
        color: '#00FFFF',
        value: 1,
        collected: false
      };
      
      agent['fragments'].set('fragment1', fragment);
      agent.destroy();
      
      expect(agent.getFragments().length).toBe(0);
    });
  });
});

