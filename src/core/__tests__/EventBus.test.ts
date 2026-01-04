import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EventBus } from '../EventBus';
import type { GameEventType } from '../Types';

describe('EventBus', () => {
  let eventBus: EventBus;

  beforeEach(() => {
    eventBus = new EventBus();
  });

  describe('subscribe', () => {
    it('should subscribe to events', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_START', handler);
      
      eventBus.emit('GAME_START');
      
      expect(handler).toHaveBeenCalledTimes(1);
    });

    it('should call multiple handlers for the same event', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      
      eventBus.subscribe('GAME_START', handler1);
      eventBus.subscribe('GAME_START', handler2);
      
      eventBus.emit('GAME_START');
      
      expect(handler1).toHaveBeenCalledTimes(1);
      expect(handler2).toHaveBeenCalledTimes(1);
    });

    it('should return unsubscribe function', () => {
      const handler = vi.fn();
      const unsubscribe = eventBus.subscribe('GAME_START', handler);
      
      eventBus.emit('GAME_START');
      expect(handler).toHaveBeenCalledTimes(1);
      
      unsubscribe();
      eventBus.emit('GAME_START');
      expect(handler).toHaveBeenCalledTimes(1); // Should not be called again
    });

    it('should handle unsubscribing non-existent handlers gracefully', () => {
      const handler = vi.fn();
      const unsubscribe = eventBus.subscribe('GAME_START', handler);
      
      unsubscribe();
      unsubscribe(); // Should not throw
      
      eventBus.emit('GAME_START');
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('emit', () => {
    it('should emit events with data', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_START', handler);
      
      const data = { level: 1 };
      eventBus.emit('GAME_START', data);
      
      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'GAME_START',
          data,
          timestamp: expect.any(Number)
        })
      );
    });

    it('should emit events without data', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_START', handler);
      
      eventBus.emit('GAME_START');
      
      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'GAME_START',
          data: undefined,
          timestamp: expect.any(Number)
        })
      );
    });

    it('should handle emitting with no handlers', () => {
      expect(() => {
        eventBus.emit('GAME_START' as GameEventType);
      }).not.toThrow();
    });

    it('should include timestamp in event', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_START', handler);
      
      const beforeTime = Date.now();
      eventBus.emit('GAME_START');
      const afterTime = Date.now();
      
      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          timestamp: expect.any(Number)
        })
      );
      
      const event = handler.mock.calls[0][0];
      expect(event.timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(event.timestamp).toBeLessThanOrEqual(afterTime);
    });

    it('should handle errors in event handlers gracefully', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const errorHandler = vi.fn(() => {
        throw new Error('Handler error');
      });
      const normalHandler = vi.fn();
      
      eventBus.subscribe('GAME_START', errorHandler);
      eventBus.subscribe('GAME_START', normalHandler);
      
      eventBus.emit('GAME_START');
      
      expect(errorHandler).toHaveBeenCalled();
      expect(normalHandler).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalled();
      
      consoleErrorSpy.mockRestore();
    });
  });

  describe('unsubscribe', () => {
    it('should unsubscribe handlers', () => {
      const handler = vi.fn();
      eventBus.subscribe('GAME_START', handler);
      
      eventBus.unsubscribe('GAME_START', handler);
      eventBus.emit('GAME_START');
      
      expect(handler).not.toHaveBeenCalled();
    });

    it('should handle unsubscribing non-existent handlers', () => {
      const handler = vi.fn();
      
      expect(() => {
        eventBus.unsubscribe('GAME_START', handler);
      }).not.toThrow();
    });
  });

  describe('clear', () => {
    it('should clear all handlers', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      
      eventBus.subscribe('GAME_START', handler1);
      eventBus.subscribe('GAME_OVER', handler2);
      
      eventBus.clear();
      
      eventBus.emit('GAME_START');
      eventBus.emit('GAME_OVER');
      
      expect(handler1).not.toHaveBeenCalled();
      expect(handler2).not.toHaveBeenCalled();
    });
  });
});

