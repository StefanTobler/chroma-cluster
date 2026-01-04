import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';
import type { Position, Entity } from '../core/Types';

export class PhysicsAgent extends Agent {
  private entities: Map<string, Entity> = new Map();

  initialize(): void {
    // Subscribe to entity lifecycle events
    this.subscribe('ENEMY_SPAWNED', (event) => {
      const entity = event.data as Entity;
      this.addEntity(entity);
    });

    this.subscribe('PROJECTILE_FIRED', (event) => {
      const entity = event.data as Entity;
      this.addEntity(entity);
    });

    this.subscribe('FRAGMENT', (event) => {
      const entity = event.data as Entity;
      this.addEntity(entity);
    });

    this.subscribe('ENTITY_REMOVED', (event) => {
      const entityId = event.data as string;
      this.removeEntity(entityId);
    });
  }

  addEntity(entity: Entity): void {
    this.entities.set(entity.id, entity);
  }

  removeEntity(entityId: string): void {
    this.entities.delete(entityId);
  }

  updateEntity(entity: Entity): void {
    this.entities.set(entity.id, entity);
  }

  getEntity(entityId: string): Entity | undefined {
    return this.entities.get(entityId);
  }

  getAllEntities(): Entity[] {
    return Array.from(this.entities.values());
  }

  /**
   * Check if two positions are colliding (pixel-perfect for 1x1 entities)
   */
  checkCollision(pos1: Position, pos2: Position, threshold: number = 0.5): boolean {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < threshold;
  }

  /**
   * Check collision between two entities
   */
  checkEntityCollision(entity1: Entity, entity2: Entity): boolean {
    return this.checkCollision(entity1.position, entity2.position);
  }

  /**
   * Get all entities within a radius of a position
   */
  getEntitiesInRadius(center: Position, radius: number): Entity[] {
    const results: Entity[] = [];
    
    this.entities.forEach(entity => {
      const dx = entity.position.x - center.x;
      const dy = entity.position.y - center.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance <= radius) {
        results.push(entity);
      }
    });

    return results;
  }

  /**
   * Update entity position based on velocity
   */
  updateEntityPosition(entity: Entity, deltaTime: number): void {
    if (!entity.velocity) return;

    entity.position.x += entity.velocity.x * deltaTime;
    entity.position.y += entity.velocity.y * deltaTime;
    
    this.updateEntity(entity);
  }

  /**
   * Calculate distance between two positions
   */
  distance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Normalize a vector
   */
  normalize(vector: Position): Position {
    const length = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
    if (length === 0) {
      return { x: 0, y: 0 };
    }
    return {
      x: vector.x / length,
      y: vector.y / length
    };
  }

  /**
   * Calculate direction vector from one position to another
   */
  direction(from: Position, to: Position): Position {
    return this.normalize({
      x: to.x - from.x,
      y: to.y - from.y
    });
  }

  update(deltaTime: number): void {
    // Update all entities with velocity
    this.entities.forEach(entity => {
      if (entity.velocity) {
        this.updateEntityPosition(entity, deltaTime);
      }
    });
  }

  destroy(): void {
    this.entities.clear();
  }
}

