import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';
import { ModuleType } from '../core/Types';
import type { Module, Projectile, Position } from '../core/Types';
import { ColorMap } from '../utils/ColorMap';

interface WeaponCooldown {
  moduleId: string;
  lastFired: number;
  cooldown: number;
}

export class WeaponAgent extends Agent {
  private cooldowns: Map<string, WeaponCooldown> = new Map();
  private projectiles: Map<string, Projectile> = new Map();
  private baseCooldown: number = 1000; // milliseconds
  private projectileSpeed: number = 200; // pixels per second
  private projectileLifetime: number = 3000; // milliseconds

  initialize(): void {
    this.subscribe('MODULE_ADDED', (event) => {
      const module = event.data as Module;
      if (module.type === ModuleType.WEAPON) {
        this.registerWeapon(module);
      }
    });

    this.subscribe('MODULE_UPGRADED', (event) => {
      const module = event.data as Module;
      if (module.type === ModuleType.WEAPON) {
        this.updateWeaponCooldown(module);
      }
    });
  }

  private registerWeapon(module: Module): void {
    const cooldown = this.calculateCooldown(module.level);
    this.cooldowns.set(module.id, {
      moduleId: module.id,
      lastFired: 0,
      cooldown
    });
  }

  private updateWeaponCooldown(module: Module): void {
    const existing = this.cooldowns.get(module.id);
    if (existing) {
      existing.cooldown = this.calculateCooldown(module.level);
    }
  }

  private calculateCooldown(level: number): number {
    // Higher level = faster firing (lower cooldown)
    return Math.max(200, this.baseCooldown - (level * 100));
  }

  private canFire(moduleId: string): boolean {
    const cooldown = this.cooldowns.get(moduleId);
    if (!cooldown) return false;

    return Date.now() - cooldown.lastFired >= cooldown.cooldown;
  }

  fireProjectile(module: Module, direction: Position): void {
    if (!this.canFire(module.id)) {
      return;
    }

    // Update cooldown
    const cooldown = this.cooldowns.get(module.id);
    if (cooldown) {
      cooldown.lastFired = Date.now();
    }

    // Create projectile
    const projectile: Projectile = {
      id: `projectile-${Date.now()}-${Math.random()}`,
      type: 'PROJECTILE' as any,
      position: { ...module.position },
      color: ColorMap.PROJECTILE,
      velocity: {
        x: direction.x * this.projectileSpeed,
        y: direction.y * this.projectileSpeed
      },
      damage: 1 + module.level,
      lifetime: this.projectileLifetime
    };

    this.projectiles.set(projectile.id, projectile);
    this.emit('PROJECTILE_FIRED', projectile);
  }

  update(deltaTime: number): void {
    const cluster = this.gameState.getCluster();
    const weaponModules = cluster.modules.filter(m => m.type === ModuleType.WEAPON);

    // Fire projectiles from each weapon
    weaponModules.forEach(module => {
      if (this.canFire(module.id)) {
        // Fire in random direction (or towards nearest enemy)
        const angle = Math.random() * Math.PI * 2;
        const direction: Position = {
          x: Math.cos(angle),
          y: Math.sin(angle)
        };
        this.fireProjectile(module, direction);
      }
    });

    // Update projectiles
    const now = Date.now();
    const toRemove: string[] = [];

    this.projectiles.forEach((projectile, id) => {
      // Check lifetime
      if (projectile.lifetime !== undefined) {
        projectile.lifetime -= deltaTime * 1000;
        if (projectile.lifetime <= 0) {
          toRemove.push(id);
        }
      }
    });

    // Remove expired projectiles
    toRemove.forEach(id => {
      this.projectiles.delete(id);
      this.emit('ENTITY_REMOVED', id);
    });
  }

  getProjectiles(): Projectile[] {
    return Array.from(this.projectiles.values());
  }

  removeProjectile(projectileId: string): void {
    this.projectiles.delete(projectileId);
    this.emit('ENTITY_REMOVED', projectileId);
  }

  destroy(): void {
    this.cooldowns.clear();
    this.projectiles.clear();
  }
}

