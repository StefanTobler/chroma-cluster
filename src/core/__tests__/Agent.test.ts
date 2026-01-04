import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Agent } from '../Agent';
import { EventBus } from '../EventBus';
import { GameState } from '../GameState';

// Create a concrete implementation for testing
class TestAgent extends Agent {
  public initializeCalled = false;
  public updateCalled = false;
  public destroyCalled = false;
  public lastDeltaTime = 0;

  initialize(): void {
    this.initializeCalled = true;
  }

  update(deltaTime: number): void {
    this.updateCalled = true;
    this.lastDeltaTime = deltaTime;
  }

  destroy(): void {
    this.destroyCalled = true;
  }
}

describe('Agent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let agent: TestAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    agent = new TestAgent(eventBus, gameState);
  });

  describe('constructor', () => {
    it('should initialize with eventBus and gameState', () => {
      expect(agent).toBeInstanceOf(Agent);
      expect(agent['eventBus']).toBe(eventBus);
      expect(agent['gameState']).toBe(gameState);
    });
  });

  describe('subscribe', () => {
    it('should subscribe to events via eventBus', () => {
      const handler = vi.fn();
      agent['subscribe']('GAME_START', handler);
      
      eventBus.emit('GAME_START');
      
      expect(handler).toHaveBeenCalledTimes(1);
    });

    it('should track subscriptions for cleanup', () => {
      const handler = vi.fn();
      agent['subscribe']('GAME_START', handler);
      agent['subscribe']('GAME_OVER', handler);
      
      // Should have 2 subscriptions tracked
      expect(agent['unsubscribeFunctions'].length).toBe(2);
    });
  });

  describe('emit', () => {
    it('should emit events via eventBus', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_START', handler);
      
      agent['emit']('GAME_START', { test: 'data' });
      
      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'GAME_START',
          data: { test: 'data' }
        })
      );
    });
  });

  describe('cleanup', () => {
    it('should call destroy and unsubscribe all handlers', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      
      agent['subscribe']('GAME_START', handler1);
      agent['subscribe']('GAME_OVER', handler2);
      
      agent.cleanup();
      
      expect(agent.destroyCalled).toBe(true);
      
      // Handlers should be unsubscribed
      eventBus.emit('GAME_START');
      eventBus.emit('GAME_OVER');
      
      expect(handler1).not.toHaveBeenCalled();
      expect(handler2).not.toHaveBeenCalled();
    });

    it('should clear unsubscribe functions after cleanup', () => {
      agent['subscribe']('GAME_START', vi.fn());
      expect(agent['unsubscribeFunctions'].length).toBeGreaterThan(0);
      
      agent.cleanup();
      
      expect(agent['unsubscribeFunctions'].length).toBe(0);
    });

    it('should handle multiple cleanups gracefully', () => {
      agent['subscribe']('GAME_START', vi.fn());
      
      agent.cleanup();
      expect(agent.destroyCalled).toBe(true);
      
      agent.destroyCalled = false;
      agent.cleanup(); // Should not throw
      expect(agent.destroyCalled).toBe(true);
    });
  });

  describe('abstract methods', () => {
    it('should require initialize implementation', () => {
      expect(() => {
        agent.initialize();
      }).not.toThrow();
      expect(agent.initializeCalled).toBe(true);
    });

    it('should require update implementation', () => {
      expect(() => {
        agent.update(0.016);
      }).not.toThrow();
      expect(agent.updateCalled).toBe(true);
      expect(agent.lastDeltaTime).toBe(0.016);
    });

    it('should require destroy implementation', () => {
      expect(() => {
        agent.destroy();
      }).not.toThrow();
      expect(agent.destroyCalled).toBe(true);
    });
  });

  describe('abstract class', () => {
    it('should require concrete implementation', () => {
      // TypeScript prevents direct instantiation at compile time
      // At runtime, abstract classes can be instantiated, but this is a design pattern
      // We test that concrete implementations work correctly
      expect(agent).toBeInstanceOf(Agent);
      expect(agent).toBeInstanceOf(TestAgent);
    });
  });
});

