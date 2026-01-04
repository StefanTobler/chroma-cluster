import type { GameEvent, GameEventType } from './Types';

type EventHandler = (event: GameEvent) => void;

export class EventBus {
  private handlers: Map<GameEventType, Set<EventHandler>> = new Map();

  subscribe(eventType: GameEventType, handler: EventHandler): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }
    this.handlers.get(eventType)!.add(handler);

    // Return unsubscribe function
    return () => {
      const handlers = this.handlers.get(eventType);
      if (handlers) {
        handlers.delete(handler);
      }
    };
  }

  emit(eventType: GameEventType, data?: unknown): void {
    const event: GameEvent = {
      type: eventType,
      data,
      timestamp: Date.now()
    };

    const handlers = this.handlers.get(eventType);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(event);
        } catch (error) {
          console.error(`Error in event handler for ${eventType}:`, error);
        }
      });
    }
  }

  unsubscribe(eventType: GameEventType, handler: EventHandler): void {
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  clear(): void {
    this.handlers.clear();
  }
}

