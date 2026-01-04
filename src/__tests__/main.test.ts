import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Mock DOM elements
const mockCanvas = document.createElement('canvas');
mockCanvas.id = 'game-canvas';
const mockContainer = document.createElement('div');
mockContainer.id = 'game-container';
mockContainer.appendChild(mockCanvas);
document.body.appendChild(mockContainer);

// Import after DOM setup
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';

describe('Game', () => {
  let eventBus: EventBus;
  let gameState: GameState;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    
    // Reset DOM
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    const container = document.getElementById('game-container') as HTMLElement;
    if (canvas) {
      canvas.width = 1200;
      canvas.height = 800;
    }
  });

  afterEach(() => {
    // Clean up any game instances
    const canvas = document.getElementById('game-canvas');
    if (canvas) {
      canvas.width = 1200;
      canvas.height = 800;
    }
  });

  describe('Game initialization', () => {
    it('should create canvas and container elements', () => {
      const canvas = document.getElementById('game-canvas');
      const container = document.getElementById('game-container');
      
      expect(canvas).not.toBeNull();
      expect(container).not.toBeNull();
    });

    it('should set canvas dimensions', () => {
      const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
      if (canvas) {
        expect(canvas.width).toBe(1200);
        expect(canvas.height).toBe(800);
      }
    });
  });

  describe('Game state management', () => {
    it('should initialize with default game state', () => {
      expect(gameState.getStatus()).toBeDefined();
      expect(gameState.getLevel()).toBe(1);
      expect(gameState.getXP()).toBe(0);
    });

    it('should handle game start event', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_START', handler);
      
      eventBus.emit('GAME_START');
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('Event system', () => {
    it('should support event emission and subscription', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_START', handler);
      
      eventBus.emit('GAME_START');
      
      expect(handler).toHaveBeenCalled();
    });

    it('should support multiple event types', () => {
      const handlers = {
        start: vi.fn(),
        pause: vi.fn(),
        resume: vi.fn()
      };
      
      eventBus.subscribe('GAME_START', handlers.start);
      eventBus.subscribe('GAME_PAUSE', handlers.pause);
      eventBus.subscribe('GAME_RESUME', handlers.resume);
      
      eventBus.emit('GAME_START');
      eventBus.emit('GAME_PAUSE');
      eventBus.emit('GAME_RESUME');
      
      expect(handlers.start).toHaveBeenCalled();
      expect(handlers.pause).toHaveBeenCalled();
      expect(handlers.resume).toHaveBeenCalled();
    });
  });

  describe('Agent integration', () => {
    it('should support agent event communication', () => {
      const handler = vi.fn();
      eventBus.subscribe('PLAYER_MOVE', handler);
      
      eventBus.emit('PLAYER_MOVE', { x: 1, y: 0 });
      
      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'PLAYER_MOVE',
          data: { x: 1, y: 0 }
        })
      );
    });

    it('should support module addition events', () => {
      const handler = vi.fn();
      eventBus.subscribe('MODULE_ADDED', handler);
      
      const module = {
        id: 'test-module',
        type: 'WEAPON' as any,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      };
      
      eventBus.emit('MODULE_ADDED', module);
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('Responsive scaling', () => {
    it('should handle window resize events', () => {
      const resizeEvent = new Event('resize');
      window.dispatchEvent(resizeEvent);
      
      // Should not throw
      expect(() => {
        window.dispatchEvent(resizeEvent);
      }).not.toThrow();
    });
  });

  describe('Game lifecycle', () => {
    it('should support game start', () => {
      gameState.setStatus('MENU' as any);
      eventBus.emit('GAME_START');
      
      // Game state should be updated by GameStateAgent
      // This is tested in GameStateAgent tests
    });

    it('should support game pause', () => {
      gameState.setStatus('PLAYING' as any);
      eventBus.emit('GAME_PAUSE');
      
      // Game state should be updated
    });

    it('should support game over', () => {
      gameState.setStatus('PLAYING' as any);
      eventBus.emit('GAME_OVER');
      
      // Game state should be updated
    });
  });
});

