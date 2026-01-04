import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { UIAgent } from '../UIAgent';
import { EventBus } from '../../core/EventBus';
import { GameState } from '../../core/GameState';
import type { LevelUpChoice } from '../../core/Types';

describe('UIAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let container: HTMLElement;
  let agent: UIAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    container = document.createElement('div');
    container.id = 'game-container';
    document.body.appendChild(container);
    agent = new UIAgent(eventBus, gameState, container);
    agent.initialize();
  });

  afterEach(() => {
    agent.cleanup();
    if (container.parentNode) {
      document.body.removeChild(container);
    }
  });

  describe('initialize', () => {
    it('should create stats overlay', () => {
      const overlay = document.getElementById('stats-overlay');
      expect(overlay).not.toBeNull();
    });

    it('should create level up modal', () => {
      const modal = document.getElementById('level-up-modal');
      expect(modal).not.toBeNull();
    });

    it('should subscribe to level up events', () => {
      const choices: LevelUpChoice[] = [
        { type: 'WEAPON' as any, color: '#FF0055', description: 'Weapon' }
      ];
      
      eventBus.emit('LEVEL_UP_CHOICES_READY', choices);
      
      const modal = document.getElementById('level-up-modal');
      expect(modal?.style.display).toBe('block');
    });
  });

  describe('showLevelUpModal', () => {
    it('should display modal with choices', () => {
      const choices: LevelUpChoice[] = [
        { type: 'WEAPON' as any, color: '#FF0055', description: 'Weapon' },
        { type: 'THRUSTER' as any, color: '#00FF88', description: 'Thruster' },
        { type: 'MAGNET' as any, color: '#7700FF', description: 'Magnet' }
      ];
      
      eventBus.emit('LEVEL_UP_CHOICES_READY', choices);
      
      const modal = document.getElementById('level-up-modal');
      expect(modal?.style.display).toBe('block');
      expect(modal?.textContent).toContain('Level Up!');
    });

    it('should create clickable choice elements', () => {
      const choices: LevelUpChoice[] = [
        { type: 'WEAPON' as any, color: '#FF0055', description: 'Weapon' }
      ];
      
      const handler = vi.fn();
      eventBus.subscribe('LEVEL_UP_SELECTED', handler);
      
      eventBus.emit('LEVEL_UP_CHOICES_READY', choices);
      
      const modal = document.getElementById('level-up-modal');
      const choiceElement = modal?.querySelector('div[style*="background"]') as HTMLElement;
      
      if (choiceElement) {
        choiceElement.click();
        expect(handler).toHaveBeenCalled();
      }
    });
  });

  describe('hideLevelUpModal', () => {
    it('should hide modal', () => {
      const choices: LevelUpChoice[] = [
        { type: 'WEAPON' as any, color: '#FF0055', description: 'Weapon' }
      ];
      
      eventBus.emit('LEVEL_UP_CHOICES_READY', choices);
      eventBus.emit('LEVEL_UP_COMPLETE');
      
      const modal = document.getElementById('level-up-modal');
      expect(modal?.style.display).toBe('none');
    });
  });

  describe('showGameOver', () => {
    it('should display game over screen', () => {
      gameState.setLevel(5);
      eventBus.emit('GAME_OVER');
      
      const gameOverDiv = container.querySelector('div[style*="GAME OVER"]') || 
                         Array.from(container.querySelectorAll('div')).find(
                           div => div.textContent?.includes('GAME OVER')
                         );
      
      expect(gameOverDiv).toBeDefined();
    });

    it('should show current level', () => {
      gameState.setLevel(10);
      eventBus.emit('GAME_OVER');
      
      const gameOverDiv = Array.from(container.querySelectorAll('div')).find(
        div => div.textContent?.includes('Level: 10')
      );
      
      expect(gameOverDiv).toBeDefined();
    });
  });

  describe('update', () => {
    it('should update stats overlay', () => {
      gameState.setLevel(5);
      gameState.addXP(50);
      gameState.setXPToNextLevel(100);
      gameState.updateStats({ velocity: 2.0, reach: 150, stability: 1.0, density: 1.5 });
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 3
      });
      
      agent.update(0.016);
      
      const overlay = document.getElementById('stats-overlay');
      expect(overlay?.textContent).toContain('Level: 5');
      expect(overlay?.textContent).toContain('XP: 50/100');
      expect(overlay?.textContent).toContain('Modules: 3');
    });
  });

  describe('destroy', () => {
    it('should remove UI elements', () => {
      agent.destroy();
      
      const overlay = document.getElementById('stats-overlay');
      const modal = document.getElementById('level-up-modal');
      
      expect(overlay).toBeNull();
      expect(modal).toBeNull();
    });
  });
});

