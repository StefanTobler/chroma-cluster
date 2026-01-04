import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState, GameStatus } from '../core/GameState';
import type { LevelUpChoice } from '../core/Types';

export class UIAgent extends Agent {
  private container: HTMLElement;
  private levelUpModal: HTMLElement | null = null;
  private statsOverlay: HTMLElement | null = null;

  constructor(eventBus: EventBus, gameState: GameState, container: HTMLElement) {
    super(eventBus, gameState);
    this.container = container;
  }

  initialize(): void {
    this.createStatsOverlay();
    this.createLevelUpModal();

    this.subscribe('LEVEL_UP_CHOICES_READY', (event) => {
      const choices = event.data as LevelUpChoice[];
      this.showLevelUpModal(choices);
    });

    this.subscribe('LEVEL_UP_COMPLETE', () => {
      this.hideLevelUpModal();
    });

    this.subscribe('GAME_OVER', () => {
      this.showGameOver();
    });
  }

  private createStatsOverlay(): void {
    this.statsOverlay = document.createElement('div');
    this.statsOverlay.id = 'stats-overlay';
    this.statsOverlay.style.cssText = `
      position: absolute;
      top: 10px;
      left: 10px;
      color: #00FFFF;
      font-family: monospace;
      font-size: 12px;
      z-index: 100;
      background: rgba(0, 0, 0, 0.5);
      padding: 10px;
      border: 1px solid #00FFFF;
    `;
    this.container.appendChild(this.statsOverlay);
  }

  private createLevelUpModal(): void {
    this.levelUpModal = document.createElement('div');
    this.levelUpModal.id = 'level-up-modal';
    this.levelUpModal.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.9);
      border: 2px solid #00FFFF;
      padding: 20px;
      z-index: 1000;
      display: none;
    `;
    this.container.appendChild(this.levelUpModal);
  }

  private showLevelUpModal(choices: LevelUpChoice[]): void {
    if (!this.levelUpModal) return;

    this.levelUpModal.innerHTML = '';
    this.levelUpModal.style.display = 'block';

    const title = document.createElement('h2');
    title.textContent = 'Level Up!';
    title.style.cssText = 'color: #00FFFF; margin-bottom: 20px; text-align: center;';
    this.levelUpModal.appendChild(title);

    const choicesContainer = document.createElement('div');
    choicesContainer.style.cssText = 'display: flex; gap: 20px; justify-content: center;';

    choices.forEach((choice, index) => {
      const choiceElement = document.createElement('div');
      choiceElement.style.cssText = `
        width: 80px;
        height: 80px;
        background: ${choice.color};
        border: 2px solid #00FFFF;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        transition: transform 0.2s;
      `;

      choiceElement.onmouseenter = () => {
        choiceElement.style.transform = 'scale(1.1)';
      };
      choiceElement.onmouseleave = () => {
        choiceElement.style.transform = 'scale(1)';
      };

      choiceElement.onclick = () => {
        this.emit('LEVEL_UP_SELECTED', choice);
      };

      const label = document.createElement('div');
      label.textContent = `${index + 1}`;
      label.style.cssText = 'color: white; font-weight: bold;';
      choiceElement.appendChild(label);

      const desc = document.createElement('div');
      desc.textContent = choice.description;
      desc.style.cssText = 'font-size: 10px; color: #00FFFF; margin-top: 5px; text-align: center;';
      choiceElement.appendChild(desc);

      choicesContainer.appendChild(choiceElement);
    });

    this.levelUpModal.appendChild(choicesContainer);

    // Also allow keyboard selection (1, 2, 3)
    const keyHandler = (e: KeyboardEvent) => {
      const key = parseInt(e.key);
      if (key >= 1 && key <= choices.length) {
        this.emit('LEVEL_UP_SELECTED', choices[key - 1]);
        window.removeEventListener('keydown', keyHandler);
      }
    };
    window.addEventListener('keydown', keyHandler);
  }

  private hideLevelUpModal(): void {
    if (this.levelUpModal) {
      this.levelUpModal.style.display = 'none';
    }
  }

  private showGameOver(): void {
    const gameOverDiv = document.createElement('div');
    gameOverDiv.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.9);
      border: 2px solid #FF4444;
      padding: 40px;
      z-index: 1000;
      text-align: center;
    `;

    const title = document.createElement('h1');
    title.textContent = 'GAME OVER';
    title.style.cssText = 'color: #FF4444; margin-bottom: 20px;';
    gameOverDiv.appendChild(title);

    const level = document.createElement('p');
    level.textContent = `Level: ${this.gameState.getLevel()}`;
    level.style.cssText = 'color: #00FFFF; margin-bottom: 10px;';
    gameOverDiv.appendChild(level);

    const restart = document.createElement('button');
    restart.textContent = 'Restart (R)';
    restart.style.cssText = `
      background: #00FF88;
      color: black;
      border: none;
      padding: 10px 20px;
      cursor: pointer;
      font-size: 16px;
      margin-top: 20px;
    `;
    restart.onclick = () => {
      this.emit('GAME_START');
      gameOverDiv.remove();
    };
    gameOverDiv.appendChild(restart);

    this.container.appendChild(gameOverDiv);

    // Also allow R key to restart
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'r') {
        this.emit('GAME_START');
        gameOverDiv.remove();
        window.removeEventListener('keydown', keyHandler);
      }
    };
    window.addEventListener('keydown', keyHandler);
  }

  update(deltaTime: number): void {
    // Update stats overlay
    if (this.statsOverlay) {
      const stats = this.gameState.getStats();
      const cluster = this.gameState.getCluster();
      
      this.statsOverlay.innerHTML = `
        <div>Level: ${this.gameState.getLevel()}</div>
        <div>XP: ${this.gameState.getXP()}/${this.gameState.getXPToNextLevel()}</div>
        <div>Modules: ${cluster.size}</div>
        <div>Velocity: ${stats.velocity.toFixed(2)}</div>
        <div>Reach: ${stats.reach.toFixed(0)}</div>
        <div>Stability: ${stats.stability.toFixed(2)}</div>
        <div>Density: ${stats.density.toFixed(2)}</div>
      `;
    }
  }

  destroy(): void {
    if (this.levelUpModal) {
      this.levelUpModal.remove();
    }
    if (this.statsOverlay) {
      this.statsOverlay.remove();
    }
  }
}

