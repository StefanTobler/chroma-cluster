import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';
import { ModuleType } from '../core/Types';
import type { Fragment, Position } from '../core/Types';
import { ColorMap } from '../utils/ColorMap';

export class XPAgent extends Agent {
  private fragments: Map<string, Fragment> = new Map();
  private baseFragmentValue: number = 1;
  private orbitSpeed: number = 100; // pixels per second
  private collectionRadius: number = 50; // base radius (scaled appropriately for 1200x800)

  initialize(): void {
    this.subscribe('ENEMY_KILLED', (event) => {
      const enemyPosition = event.data as Position;
      this.spawnFragment(enemyPosition);
    });
  }

  private spawnFragment(position: Position): void {
    const fragment: Fragment = {
      id: `fragment-${Date.now()}-${Math.random()}`,
      type: 'FRAGMENT' as any,
      position: { ...position },
      color: ColorMap.FRAGMENT,
      value: this.baseFragmentValue,
      collected: false
    };

    this.fragments.set(fragment.id, fragment);
    this.emit('FRAGMENT', fragment);
  }

  private collectFragment(fragmentId: string): void {
    const fragment = this.fragments.get(fragmentId);
    if (!fragment || fragment.collected) {
      return;
    }

    fragment.collected = true;
    
    // Add XP to game state
    this.gameState.addXP(fragment.value);
    
    // Check for level up
    if (this.gameState.getXP() >= this.gameState.getXPToNextLevel()) {
      this.handleLevelUp();
    }

    // Remove fragment
    this.fragments.delete(fragmentId);
    this.emit('ENTITY_REMOVED', fragmentId);
  }

  private handleLevelUp(): void {
    const currentXP = this.gameState.getXP();
    const xpToNext = this.gameState.getXPToNextLevel();
    
    // Level up
    const newLevel = this.gameState.getLevel() + 1;
    this.gameState.setLevel(newLevel);
    
    // Reset XP and increase requirement
    const remainingXP = currentXP - xpToNext;
    this.gameState.addXP(-xpToNext);
    this.gameState.setXPToNextLevel(Math.floor(xpToNext * 1.5));

    // Emit level up event
    this.emit('LEVEL_UP', { level: newLevel });
  }

  private getCollectionRadius(): number {
    const stats = this.gameState.getStats();
    return this.collectionRadius + stats.reach;
  }

  update(deltaTime: number): void {
    const cluster = this.gameState.getCluster();
    const corePos = cluster.core;
    const collectionRadius = this.getCollectionRadius();

    this.fragments.forEach((fragment, id) => {
      if (fragment.collected) {
        return;
      }

      // Calculate distance to core
      const dx = corePos.x - fragment.position.x;
      const dy = corePos.y - fragment.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance <= collectionRadius) {
        // Within collection range - orbit or collect
        if (distance < 10) {
          // Very close - collect immediately
          this.collectFragment(id);
          return;
        } else {
          // Orbit around player
          const angle = Math.atan2(dy, dx);
          const orbitRadius = Math.min(distance, collectionRadius * 0.8);
          
          // Move in orbit
          const orbitAngle = angle + (this.orbitSpeed * deltaTime / orbitRadius);
          fragment.position.x = corePos.x + Math.cos(orbitAngle) * orbitRadius;
          fragment.position.y = corePos.y + Math.sin(orbitAngle) * orbitRadius;

          // Gradually pull in
          const pullSpeed = 50; // pixels per second
          if (distance > 20) {
            const pullX = (dx / distance) * pullSpeed * deltaTime;
            const pullY = (dy / distance) * pullSpeed * deltaTime;
            fragment.position.x += pullX;
            fragment.position.y += pullY;
          }
        }
      }
    });
  }

  getFragments(): Fragment[] {
    return Array.from(this.fragments.values()).filter(f => !f.collected);
  }

  destroy(): void {
    this.fragments.clear();
  }
}

