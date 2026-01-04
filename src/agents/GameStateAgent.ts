import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState, GameStatus } from '../core/GameState';

export class GameStateAgent extends Agent {
  initialize(): void {
    // Subscribe to game events
    this.subscribe('GAME_START', () => this.handleGameStart());
    this.subscribe('GAME_PAUSE', () => this.handleGamePause());
    this.subscribe('GAME_RESUME', () => this.handleGameResume());
    this.subscribe('GAME_OVER', () => this.handleGameOver());
    this.subscribe('LEVEL_UP', () => this.handleLevelUp());
    this.subscribe('LEVEL_UP_COMPLETE', () => this.handleLevelUpComplete());
  }

  private handleGameStart(): void {
    this.gameState.reset();
    this.gameState.setStatus(GameStatus.PLAYING);
    this.gameState.setCluster({
      core: { x: 0, y: 0 },
      modules: [],
      size: 1
    });
  }

  private handleGamePause(): void {
    if (this.gameState.getStatus() === GameStatus.PLAYING) {
      this.gameState.setStatus(GameStatus.PAUSED);
    }
  }

  private handleGameResume(): void {
    if (this.gameState.getStatus() === GameStatus.PAUSED) {
      this.gameState.setStatus(GameStatus.PLAYING);
    }
  }

  private handleGameOver(): void {
    this.gameState.setStatus(GameStatus.GAME_OVER);
  }

  private handleLevelUp(): void {
    this.gameState.setStatus(GameStatus.LEVEL_UP);
  }

  private handleLevelUpComplete(): void {
    this.gameState.setStatus(GameStatus.PLAYING);
  }

  update(deltaTime: number): void {
    // Game state agent doesn't need per-frame updates
    // It responds to events only
  }

  destroy(): void {
    // No cleanup needed
  }
}

