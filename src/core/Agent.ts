import { EventBus } from './EventBus';
import { GameState } from './GameState';
import type { GameEvent, GameEventType } from './Types';

export abstract class Agent {
  protected eventBus: EventBus;
  protected gameState: GameState;
  private unsubscribeFunctions: (() => void)[] = [];

  constructor(eventBus: EventBus, gameState: GameState) {
    this.eventBus = eventBus;
    this.gameState = gameState;
  }

  protected subscribe(eventType: GameEventType, handler: (event: GameEvent) => void): void {
    const unsubscribe = this.eventBus.subscribe(eventType, handler);
    this.unsubscribeFunctions.push(unsubscribe);
  }

  protected emit(eventType: GameEventType, data?: unknown): void {
    this.eventBus.emit(eventType, data);
  }

  abstract initialize(): void;
  abstract update(deltaTime: number): void;
  abstract destroy(): void;

  cleanup(): void {
    this.unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
    this.unsubscribeFunctions = [];
    this.destroy();
  }
}

