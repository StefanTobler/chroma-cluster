import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { InputAgent } from '../InputAgent';
import { EventBus } from '../../core/EventBus';
import { GameState, GameStatus } from '../../core/GameState';
import type { Position } from '../../core/Types';

describe('InputAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let canvas: HTMLCanvasElement;
  let agent: InputAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    document.body.appendChild(canvas);
    agent = new InputAgent(eventBus, gameState, canvas);
    agent.initialize();
  });

  afterEach(() => {
    agent.cleanup();
    document.body.removeChild(canvas);
  });

  describe('initialize', () => {
    it('should set up event listeners', () => {
      // Test that handlers are set up by checking if events are handled
      gameState.setStatus(GameStatus.PLAYING);
      
      const keyEvent = new KeyboardEvent('keydown', { key: 'w' });
      window.dispatchEvent(keyEvent);
      
      // Need to call update to process the key
      agent.update(0.016);
      
      // Movement vector should be updated
      const vector = agent.getMovementVector();
      expect(vector.x).toBe(0);
      expect(vector.y).toBeGreaterThan(0);
    });
  });

  describe('keyboard input', () => {
    beforeEach(() => {
      gameState.setStatus(GameStatus.PLAYING);
    });

    it('should handle W key for upward movement', () => {
      const keyEvent = new KeyboardEvent('keydown', { key: 'w' });
      window.dispatchEvent(keyEvent);
      
      agent.update(0.016);
      const vector = agent.getMovementVector();
      
      expect(vector.y).toBeGreaterThan(0);
      expect(vector.x).toBe(0);
    });

    it('should handle S key for downward movement', () => {
      const keyEvent = new KeyboardEvent('keydown', { key: 's' });
      window.dispatchEvent(keyEvent);
      
      agent.update(0.016);
      const vector = agent.getMovementVector();
      
      expect(vector.y).toBeLessThan(0);
      expect(vector.x).toBe(0);
    });

    it('should handle A key for leftward movement', () => {
      const keyEvent = new KeyboardEvent('keydown', { key: 'a' });
      window.dispatchEvent(keyEvent);
      
      agent.update(0.016);
      const vector = agent.getMovementVector();
      
      expect(vector.x).toBeLessThan(0);
      expect(vector.y).toBe(0);
    });

    it('should handle D key for rightward movement', () => {
      const keyEvent = new KeyboardEvent('keydown', { key: 'd' });
      window.dispatchEvent(keyEvent);
      
      agent.update(0.016);
      const vector = agent.getMovementVector();
      
      expect(vector.x).toBeGreaterThan(0);
      expect(vector.y).toBe(0);
    });

    it('should handle arrow keys', () => {
      const upEvent = new KeyboardEvent('keydown', { key: 'ArrowUp' });
      window.dispatchEvent(upEvent);
      
      agent.update(0.016);
      const vector = agent.getMovementVector();
      expect(vector.y).toBeGreaterThan(0);
    });

    it('should normalize diagonal movement', () => {
      const wEvent = new KeyboardEvent('keydown', { key: 'w' });
      const dEvent = new KeyboardEvent('keydown', { key: 'd' });
      window.dispatchEvent(wEvent);
      window.dispatchEvent(dEvent);
      
      agent.update(0.016);
      const vector = agent.getMovementVector();
      
      const length = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
      expect(length).toBeCloseTo(1, 2);
    });

    it('should handle key release', () => {
      const keyDown = new KeyboardEvent('keydown', { key: 'w' });
      const keyUp = new KeyboardEvent('keyup', { key: 'w' });
      
      window.dispatchEvent(keyDown);
      agent.update(0.016);
      expect(agent.getMovementVector().y).toBeGreaterThan(0);
      
      window.dispatchEvent(keyUp);
      agent.update(0.016);
      expect(agent.getMovementVector().y).toBe(0);
    });
  });

  describe('pause/unpause', () => {
    it('should pause game on Escape key when playing', () => {
      gameState.setStatus(GameStatus.PLAYING);
      const handler = vi.fn();
      eventBus.subscribe('GAME_PAUSE', handler);
      
      const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
      window.dispatchEvent(escapeEvent);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should resume game on Escape key when paused', () => {
      gameState.setStatus(GameStatus.PAUSED);
      const handler = vi.fn();
      eventBus.subscribe('GAME_RESUME', handler);
      
      const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
      window.dispatchEvent(escapeEvent);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should pause game on Space key when playing', () => {
      gameState.setStatus(GameStatus.PLAYING);
      const handler = vi.fn();
      eventBus.subscribe('GAME_PAUSE', handler);
      
      const spaceEvent = new KeyboardEvent('keydown', { key: ' ' });
      window.dispatchEvent(spaceEvent);
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('mouse input', () => {
    it('should track mouse position', () => {
      const rect = canvas.getBoundingClientRect();
      const mouseEvent = new MouseEvent('mousemove', {
        clientX: rect.left + 600,
        clientY: rect.top + 400
      });
      
      canvas.dispatchEvent(mouseEvent);
      
      const mousePos = agent.getMousePosition();
      expect(mousePos.x).toBeCloseTo(0, 1);
      expect(mousePos.y).toBeCloseTo(0, 1);
    });

    it('should handle click in LEVEL_UP state', () => {
      gameState.setStatus(GameStatus.LEVEL_UP);
      const handler = vi.fn();
      eventBus.subscribe('LEVEL_UP_SELECTION', handler);
      
      const clickEvent = new MouseEvent('click', {
        clientX: 100,
        clientY: 200
      });
      
      canvas.dispatchEvent(clickEvent);
      
      expect(handler).toHaveBeenCalled();
    });
  });

  describe('movement vector', () => {
    it('should zero movement vector when not playing', () => {
      gameState.setStatus(GameStatus.PAUSED);
      
      const keyEvent = new KeyboardEvent('keydown', { key: 'w' });
      window.dispatchEvent(keyEvent);
      
      agent.update(0.016);
      const vector = agent.getMovementVector();
      
      expect(vector.x).toBe(0);
      expect(vector.y).toBe(0);
    });

    it('should emit movement event when moving', () => {
      gameState.setStatus(GameStatus.PLAYING);
      const handler = vi.fn();
      eventBus.subscribe('PLAYER_MOVE', handler);
      
      const keyEvent = new KeyboardEvent('keydown', { key: 'w' });
      window.dispatchEvent(keyEvent);
      
      agent.update(0.016);
      
      expect(handler).toHaveBeenCalled();
    });

    it('should not emit movement event when not moving', () => {
      gameState.setStatus(GameStatus.PLAYING);
      const handler = vi.fn();
      eventBus.subscribe('PLAYER_MOVE', handler);
      
      agent.update(0.016);
      
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('isKeyPressed', () => {
    it('should return true when key is pressed', () => {
      const keyEvent = new KeyboardEvent('keydown', { key: 'w' });
      window.dispatchEvent(keyEvent);
      
      expect(agent.isKeyPressed('w')).toBe(true);
      expect(agent.isKeyPressed('W')).toBe(true); // Case insensitive
    });

    it('should return false when key is not pressed', () => {
      expect(agent.isKeyPressed('w')).toBe(false);
    });
  });

  describe('getMovementVector', () => {
    it('should return a copy of movement vector', () => {
      gameState.setStatus(GameStatus.PLAYING);
      const keyEvent = new KeyboardEvent('keydown', { key: 'w' });
      window.dispatchEvent(keyEvent);
      agent.update(0.016);
      
      const vector1 = agent.getMovementVector();
      const vector2 = agent.getMovementVector();
      
      expect(vector1).toEqual(vector2);
      expect(vector1).not.toBe(vector2); // Should be different objects
    });
  });

  describe('getMousePosition', () => {
    it('should return a copy of mouse position', () => {
      const mousePos1 = agent.getMousePosition();
      const mousePos2 = agent.getMousePosition();
      
      expect(mousePos1).toEqual(mousePos2);
      expect(mousePos1).not.toBe(mousePos2); // Should be different objects
    });
  });
});

