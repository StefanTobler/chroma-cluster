import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameStateAgent } from '../GameStateAgent';
import { EventBus } from '../../core/EventBus';
import { GameState, GameStatus } from '../../core/GameState';

describe('GameStateAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let agent: GameStateAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    agent = new GameStateAgent(eventBus, gameState);
    agent.initialize();
  });

  describe('initialize', () => {
    it('should subscribe to game events', () => {
      expect(gameState.getStatus()).toBe(GameStatus.MENU);
      
      eventBus.emit('GAME_START');
      expect(gameState.getStatus()).toBe(GameStatus.PLAYING);
    });
  });

  describe('handleGameStart', () => {
    it('should reset game state and set status to PLAYING', () => {
      gameState.setLevel(5);
      gameState.addXP(100);
      
      eventBus.emit('GAME_START');
      
      expect(gameState.getStatus()).toBe(GameStatus.PLAYING);
      expect(gameState.getLevel()).toBe(1);
      expect(gameState.getXP()).toBe(0);
      expect(gameState.getCluster()).toEqual({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
    });
  });

  describe('handleGamePause', () => {
    it('should pause game when status is PLAYING', () => {
      gameState.setStatus(GameStatus.PLAYING);
      
      eventBus.emit('GAME_PAUSE');
      
      expect(gameState.getStatus()).toBe(GameStatus.PAUSED);
    });

    it('should not pause game when status is not PLAYING', () => {
      gameState.setStatus(GameStatus.MENU);
      
      eventBus.emit('GAME_PAUSE');
      
      expect(gameState.getStatus()).toBe(GameStatus.MENU);
    });
  });

  describe('handleGameResume', () => {
    it('should resume game when status is PAUSED', () => {
      gameState.setStatus(GameStatus.PAUSED);
      
      eventBus.emit('GAME_RESUME');
      
      expect(gameState.getStatus()).toBe(GameStatus.PLAYING);
    });

    it('should not resume game when status is not PAUSED', () => {
      gameState.setStatus(GameStatus.MENU);
      
      eventBus.emit('GAME_RESUME');
      
      expect(gameState.getStatus()).toBe(GameStatus.MENU);
    });
  });

  describe('handleGameOver', () => {
    it('should set status to GAME_OVER', () => {
      gameState.setStatus(GameStatus.PLAYING);
      
      eventBus.emit('GAME_OVER');
      
      expect(gameState.getStatus()).toBe(GameStatus.GAME_OVER);
    });
  });

  describe('handleLevelUp', () => {
    it('should set status to LEVEL_UP', () => {
      gameState.setStatus(GameStatus.PLAYING);
      
      eventBus.emit('LEVEL_UP');
      
      expect(gameState.getStatus()).toBe(GameStatus.LEVEL_UP);
    });
  });

  describe('handleLevelUpComplete', () => {
    it('should set status back to PLAYING', () => {
      gameState.setStatus(GameStatus.LEVEL_UP);
      
      eventBus.emit('LEVEL_UP_COMPLETE');
      
      expect(gameState.getStatus()).toBe(GameStatus.PLAYING);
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

  describe('cleanup', () => {
    it('should unsubscribe from events', () => {
      eventBus.emit('GAME_START');
      expect(gameState.getStatus()).toBe(GameStatus.PLAYING);
      
      agent.cleanup();
      
      gameState.setStatus(GameStatus.MENU);
      eventBus.emit('GAME_START');
      // Should not change status because agent is cleaned up
      expect(gameState.getStatus()).toBe(GameStatus.MENU);
    });
  });
});

