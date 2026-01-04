import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';
import { ModuleType } from '../core/Types';
import type { Module, LevelUpChoice } from '../core/Types';
import { ModuleSystemAgent } from './ModuleSystemAgent';

export class LevelUpAgent extends Agent {
  private moduleSystemAgent: ModuleSystemAgent;

  constructor(eventBus: EventBus, gameState: GameState, moduleSystemAgent: ModuleSystemAgent) {
    super(eventBus, gameState);
    this.moduleSystemAgent = moduleSystemAgent;
  }

  initialize(): void {
    this.subscribe('LEVEL_UP', () => {
      this.showLevelUpChoices();
    });

    this.subscribe('LEVEL_UP_SELECTED', (event) => {
      const choice = event.data as LevelUpChoice;
      this.applyLevelUpChoice(choice);
    });
  }

  private showLevelUpChoices(): void {
    const choices = this.moduleSystemAgent.generateLevelUpChoices();
    this.gameState.setLevelUpChoices(choices);
    this.emit('LEVEL_UP_CHOICES_READY', choices);
  }

  private applyLevelUpChoice(choice: LevelUpChoice): void {
    const hasModule = this.moduleSystemAgent.hasModule(choice.type);
    
    if (hasModule) {
      // Upgrade existing module
      const existingModule = this.moduleSystemAgent.getModule(choice.type);
      if (existingModule) {
        existingModule.level++;
        this.emit('MODULE_UPGRADED', existingModule);
      }
    } else {
      // Add new module
      // Check weapon limit
      if (choice.type === ModuleType.WEAPON && !this.moduleSystemAgent.canAddWeapon()) {
        console.warn('Cannot add more weapons - limit reached');
        this.emit('LEVEL_UP_COMPLETE');
        return;
      }

      const newModule: Module = {
        id: `module-${Date.now()}-${Math.random()}`,
        type: choice.type,
        position: { x: 0, y: 0 }, // Will be set by PlayerClusterAgent
        level: 1,
        color: choice.color
      };

      this.emit('MODULE_ADDED', newModule);
    }

    // Complete level up
    this.emit('LEVEL_UP_COMPLETE');
  }

  update(deltaTime: number): void {
    // Level up agent is event-driven
  }

  destroy(): void {
    // No cleanup needed
  }
}

