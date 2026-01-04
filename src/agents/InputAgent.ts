import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';
import { GameStatus } from '../core/GameState';
import type { Position } from '../core/Types';

export class InputAgent extends Agent {
  private keys: Set<string> = new Set();
  private mousePosition: Position = { x: 0, y: 0 };
  private movementVector: Position = { x: 0, y: 0 };
  private canvas: HTMLCanvasElement;

  constructor(eventBus: EventBus, gameState: GameState, canvas: HTMLCanvasElement) {
    super(eventBus, gameState);
    this.canvas = canvas;
  }

  initialize(): void {
    // Keyboard events
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));

    // Mouse events
    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('click', (e) => this.handleClick(e));

    // Prevent context menu
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private handleKeyDown(event: KeyboardEvent): void {
    this.keys.add(event.key.toLowerCase());

    // Handle pause/unpause
    if (event.key === 'Escape' || event.key === ' ') {
      const status = this.gameState.getStatus();
      if (status === GameStatus.PLAYING) {
        this.emit('GAME_PAUSE');
      } else if (status === GameStatus.PAUSED) {
        this.emit('GAME_RESUME');
      }
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    this.keys.delete(event.key.toLowerCase());
  }

  private handleMouseMove(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Convert to game coordinates (centered at canvas center)
    this.mousePosition = {
      x: x - this.canvas.width / 2,
      y: -(y - this.canvas.height / 2) // Flip Y axis
    };
  }

  private handleClick(event: MouseEvent): void {
    // Handle level-up selection if in level-up state
    if (this.gameState.getStatus() === GameStatus.LEVEL_UP) {
      // This will be handled by UIAgent, but we emit the click event
      this.emit('LEVEL_UP_SELECTION', { x: event.clientX, y: event.clientY });
    }
  }

  update(deltaTime: number): void {
    if (this.gameState.getStatus() !== GameStatus.PLAYING) {
      this.movementVector = { x: 0, y: 0 };
      return;
    }

    // Calculate movement vector from keyboard input
    let dx = 0;
    let dy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) {
      dy += 1;
    }
    if (this.keys.has('s') || this.keys.has('arrowdown')) {
      dy -= 1;
    }
    if (this.keys.has('a') || this.keys.has('arrowleft')) {
      dx -= 1;
    }
    if (this.keys.has('d') || this.keys.has('arrowright')) {
      dx += 1;
    }

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
      const length = Math.sqrt(dx * dx + dy * dy);
      dx /= length;
      dy /= length;
    }

    this.movementVector = { x: dx, y: dy };

    // Emit movement event
    if (dx !== 0 || dy !== 0) {
      this.emit('PLAYER_MOVE', this.movementVector);
    }
  }

  getMovementVector(): Position {
    return { ...this.movementVector };
  }

  getMousePosition(): Position {
    return { ...this.mousePosition };
  }

  isKeyPressed(key: string): boolean {
    return this.keys.has(key.toLowerCase());
  }

  destroy(): void {
    // Event listeners will be cleaned up when window is closed
    // In a production app, you'd want to explicitly remove them
  }
}

