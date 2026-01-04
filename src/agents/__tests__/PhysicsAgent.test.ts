import { describe, it, expect, beforeEach } from 'vitest';
import { PhysicsAgent } from '../PhysicsAgent';
import { EventBus } from '../../core/EventBus';
import { GameState } from '../../core/GameState';
import type { Entity, Position } from '../../core/Types';

describe('PhysicsAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let agent: PhysicsAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    agent = new PhysicsAgent(eventBus, gameState);
    agent.initialize();
  });

  describe('initialize', () => {
    it('should subscribe to entity lifecycle events', () => {
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      eventBus.emit('ENEMY_SPAWNED', entity);
      
      const retrieved = agent.getEntity('test-entity');
      expect(retrieved).toEqual(entity);
    });
  });

  describe('addEntity', () => {
    it('should add entity to registry', () => {
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      
      const retrieved = agent.getEntity('test-entity');
      expect(retrieved).toEqual(entity);
    });

    it('should handle multiple entities', () => {
      const entity1: Entity = {
        id: 'entity1',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      const entity2: Entity = {
        id: 'entity2',
        type: 'PROJECTILE',
        position: { x: 10, y: 10 },
        color: '#FF0055'
      };
      
      agent.addEntity(entity1);
      agent.addEntity(entity2);
      
      expect(agent.getAllEntities().length).toBe(2);
    });
  });

  describe('removeEntity', () => {
    it('should remove entity from registry', () => {
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      agent.removeEntity('test-entity');
      
      const retrieved = agent.getEntity('test-entity');
      expect(retrieved).toBeUndefined();
    });

    it('should handle removing non-existent entity', () => {
      expect(() => {
        agent.removeEntity('non-existent');
      }).not.toThrow();
    });
  });

  describe('updateEntity', () => {
    it('should update existing entity', () => {
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      entity.position = { x: 100, y: 200 };
      agent.updateEntity(entity);
      
      const retrieved = agent.getEntity('test-entity');
      expect(retrieved?.position).toEqual({ x: 100, y: 200 });
    });
  });

  describe('getEntity', () => {
    it('should return entity by id', () => {
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      const retrieved = agent.getEntity('test-entity');
      
      expect(retrieved).toEqual(entity);
    });

    it('should return undefined for non-existent entity', () => {
      const retrieved = agent.getEntity('non-existent');
      expect(retrieved).toBeUndefined();
    });
  });

  describe('getAllEntities', () => {
    it('should return all entities', () => {
      const entity1: Entity = {
        id: 'entity1',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      const entity2: Entity = {
        id: 'entity2',
        type: 'PROJECTILE',
        position: { x: 10, y: 10 },
        color: '#FF0055'
      };
      
      agent.addEntity(entity1);
      agent.addEntity(entity2);
      
      const all = agent.getAllEntities();
      expect(all.length).toBe(2);
      expect(all).toContainEqual(entity1);
      expect(all).toContainEqual(entity2);
    });

    it('should return empty array when no entities', () => {
      const all = agent.getAllEntities();
      expect(all).toEqual([]);
    });
  });

  describe('checkCollision', () => {
    it('should detect collision when positions are close', () => {
      const pos1: Position = { x: 0, y: 0 };
      const pos2: Position = { x: 0.3, y: 0.3 };
      
      const result = agent.checkCollision(pos1, pos2, 0.5);
      expect(result).toBe(true);
    });

    it('should not detect collision when positions are far', () => {
      const pos1: Position = { x: 0, y: 0 };
      const pos2: Position = { x: 10, y: 10 };
      
      const result = agent.checkCollision(pos1, pos2, 0.5);
      expect(result).toBe(false);
    });

    it('should use custom threshold', () => {
      const pos1: Position = { x: 0, y: 0 };
      const pos2: Position = { x: 1, y: 0 };
      
      const result = agent.checkCollision(pos1, pos2, 2);
      expect(result).toBe(true);
    });
  });

  describe('checkEntityCollision', () => {
    it('should check collision between two entities', () => {
      const entity1: Entity = {
        id: 'entity1',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      const entity2: Entity = {
        id: 'entity2',
        type: 'PROJECTILE',
        position: { x: 0.3, y: 0.3 },
        color: '#FF0055'
      };
      
      const result = agent.checkEntityCollision(entity1, entity2);
      expect(result).toBe(true);
    });
  });

  describe('getEntitiesInRadius', () => {
    it('should return entities within radius', () => {
      const center: Position = { x: 0, y: 0 };
      const entity1: Entity = {
        id: 'entity1',
        type: 'ENEMY',
        position: { x: 5, y: 0 },
        color: '#FF4444'
      };
      const entity2: Entity = {
        id: 'entity2',
        type: 'ENEMY',
        position: { x: 100, y: 100 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity1);
      agent.addEntity(entity2);
      
      const results = agent.getEntitiesInRadius(center, 10);
      expect(results.length).toBe(1);
      expect(results[0]).toEqual(entity1);
    });

    it('should return empty array when no entities in radius', () => {
      const center: Position = { x: 0, y: 0 };
      const entity: Entity = {
        id: 'entity1',
        type: 'ENEMY',
        position: { x: 100, y: 100 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      
      const results = agent.getEntitiesInRadius(center, 10);
      expect(results).toEqual([]);
    });
  });

  describe('updateEntityPosition', () => {
    it('should update entity position based on velocity', () => {
      const entity: Entity = {
        id: 'test-entity',
        type: 'PROJECTILE',
        position: { x: 0, y: 0 },
        color: '#FF0055',
        velocity: { x: 10, y: 20 }
      };
      
      agent.addEntity(entity);
      agent.updateEntityPosition(entity, 1.0); // 1 second
      
      expect(entity.position.x).toBe(10);
      expect(entity.position.y).toBe(20);
    });

    it('should not update position if entity has no velocity', () => {
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      agent.updateEntityPosition(entity, 1.0);
      
      expect(entity.position.x).toBe(0);
      expect(entity.position.y).toBe(0);
    });
  });

  describe('distance', () => {
    it('should calculate distance between two positions', () => {
      const pos1: Position = { x: 0, y: 0 };
      const pos2: Position = { x: 3, y: 4 };
      
      const dist = agent.distance(pos1, pos2);
      expect(dist).toBe(5); // 3-4-5 triangle
    });

    it('should return 0 for same position', () => {
      const pos: Position = { x: 10, y: 20 };
      
      const dist = agent.distance(pos, pos);
      expect(dist).toBe(0);
    });
  });

  describe('normalize', () => {
    it('should normalize a vector', () => {
      const vector: Position = { x: 3, y: 4 };
      const normalized = agent.normalize(vector);
      
      const length = Math.sqrt(normalized.x * normalized.x + normalized.y * normalized.y);
      expect(length).toBeCloseTo(1, 5);
    });

    it('should return zero vector for zero vector', () => {
      const vector: Position = { x: 0, y: 0 };
      const normalized = agent.normalize(vector);
      
      expect(normalized).toEqual({ x: 0, y: 0 });
    });
  });

  describe('direction', () => {
    it('should calculate direction vector from one position to another', () => {
      const from: Position = { x: 0, y: 0 };
      const to: Position = { x: 3, y: 4 };
      
      const direction = agent.direction(from, to);
      const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
      
      expect(length).toBeCloseTo(1, 5);
      expect(direction.x).toBeGreaterThan(0);
      expect(direction.y).toBeGreaterThan(0);
    });
  });

  describe('update', () => {
    it('should update all entities with velocity', () => {
      const entity: Entity = {
        id: 'test-entity',
        type: 'PROJECTILE',
        position: { x: 0, y: 0 },
        color: '#FF0055',
        velocity: { x: 10, y: 20 }
      };
      
      agent.addEntity(entity);
      agent.update(1.0);
      
      const updated = agent.getEntity('test-entity');
      expect(updated?.position.x).toBe(10);
      expect(updated?.position.y).toBe(20);
    });
  });

  describe('destroy', () => {
    it('should clear all entities', () => {
      agent.addEntity({
        id: 'entity1',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      });
      
      agent.destroy();
      
      expect(agent.getAllEntities().length).toBe(0);
    });
  });
});

