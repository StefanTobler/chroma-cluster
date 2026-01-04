import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';
import { ModuleType } from '../core/Types';
import type { Module, LevelUpChoice } from '../core/Types';
import { ColorMap, increaseLuminosity } from '../utils/ColorMap';

interface ModuleStats {
  velocity: number;
  reach: number;
  stability: number;
  damage?: number;
  cooldown?: number;
}

export class ModuleSystemAgent extends Agent {
  private moduleRegistry: Map<string, Module> = new Map();
  private weaponCount: number = 0;
  private readonly MAX_WEAPONS = 2;

  initialize(): void {
    this.subscribe('MODULE_ADDED', (event) => {
      const module = event.data as Module;
      this.registerModule(module);
    });

    this.subscribe('MODULE_UPGRADED', (event) => {
      const module = event.data as Module;
      this.upgradeModule(module);
    });
  }

  private registerModule(module: Module): void {
    this.moduleRegistry.set(module.id, module);
    
    if (module.type === ModuleType.WEAPON) {
      this.weaponCount++;
    }
  }

  private upgradeModule(module: Module): void {
    const existing = this.moduleRegistry.get(module.id);
    if (!existing) {
      this.registerModule(module);
      return;
    }

    // Increase level
    existing.level++;
    
    // Increase color luminosity
    const luminosityIncrease = 0.1 * existing.level;
    existing.color = increaseLuminosity(existing.color, luminosityIncrease);

    this.moduleRegistry.set(module.id, existing);
  }

  getModuleCount(type: ModuleType): number {
    let count = 0;
    this.moduleRegistry.forEach(module => {
      if (module.type === type) {
        count++;
      }
    });
    return count;
  }

  hasModule(type: ModuleType): boolean {
    for (const module of this.moduleRegistry.values()) {
      if (module.type === type) {
        return true;
      }
    }
    return false;
  }

  getModule(type: ModuleType): Module | null {
    for (const module of this.moduleRegistry.values()) {
      if (module.type === type) {
        return module;
      }
    }
    return null;
  }

  getAllModules(): Module[] {
    return Array.from(this.moduleRegistry.values());
  }

  getWeaponModules(): Module[] {
    return Array.from(this.moduleRegistry.values()).filter(
      m => m.type === ModuleType.WEAPON
    );
  }

  canAddWeapon(): boolean {
    return this.weaponCount < this.MAX_WEAPONS;
  }

  generateLevelUpChoices(): LevelUpChoice[] {
    const choices: LevelUpChoice[] = [];
    const availableTypes: ModuleType[] = [];

    // If we have less than 2 weapons, weapons are available
    if (this.weaponCount < this.MAX_WEAPONS) {
      availableTypes.push(ModuleType.WEAPON);
    }

    // Always available stat modules
    availableTypes.push(ModuleType.THRUSTER, ModuleType.MAGNET, ModuleType.PLATING);

    // Select 3 random choices
    const selected: ModuleType[] = [];
    while (selected.length < 3 && availableTypes.length > 0) {
      const randomIndex = Math.floor(Math.random() * availableTypes.length);
      const selectedType = availableTypes[randomIndex];
      
      // If we already have 2 weapons, don't add more weapon choices
      if (selectedType === ModuleType.WEAPON && this.weaponCount >= this.MAX_WEAPONS) {
        availableTypes.splice(randomIndex, 1);
        continue;
      }

      selected.push(selectedType);
      availableTypes.splice(randomIndex, 1);
    }

    // Convert to LevelUpChoice format
    selected.forEach(type => {
      const hasModule = this.hasModule(type);
      const existingModule = hasModule ? this.getModule(type) : null;
      
      choices.push({
        type,
        color: existingModule ? existingModule.color : ColorMap[type as keyof typeof ColorMap],
        description: this.getModuleDescription(type, hasModule, existingModule?.level || 0)
      });
    });

    return choices;
  }

  private getModuleDescription(type: ModuleType, isUpgrade: boolean, level: number): string {
    const baseDescriptions: Record<ModuleType, string> = {
      [ModuleType.WEAPON]: 'Weapon Module - Fires projectiles',
      [ModuleType.THRUSTER]: 'Thruster - Increases movement speed',
      [ModuleType.MAGNET]: 'Magnet - Increases XP collection radius',
      [ModuleType.PLATING]: 'Plating - Armor (3 hits)',
      [ModuleType.CORE]: 'Core'
    };

    if (isUpgrade) {
      return `${baseDescriptions[type]} (Level ${level + 1})`;
    }
    return baseDescriptions[type];
  }

  calculateStats(): { velocity: number; reach: number; stability: number } {
    const baseStats = {
      velocity: 1.0,
      reach: 50,
      stability: 0.5
    };

    // Calculate stats based on modules
    this.moduleRegistry.forEach(module => {
      switch (module.type) {
        case ModuleType.THRUSTER:
          baseStats.velocity += 0.2 * module.level;
          break;
        case ModuleType.MAGNET:
          baseStats.reach += 20 * module.level;
          break;
        case ModuleType.PLATING:
          baseStats.stability += 0.1 * module.level;
          break;
      }
    });

    return baseStats;
  }

  update(deltaTime: number): void {
    // Update stats based on current modules
    const stats = this.calculateStats();
    this.gameState.updateStats(stats);
  }

  destroy(): void {
    this.moduleRegistry.clear();
    this.weaponCount = 0;
  }
}

