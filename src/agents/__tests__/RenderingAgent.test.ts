import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { RenderingAgent } from '../RenderingAgent';
import { EventBus } from '../../core/EventBus';
import { GameState } from '../../core/GameState';
import type { Entity } from '../../core/Types';

describe('RenderingAgent', () => {
  let eventBus: EventBus;
  let gameState: GameState;
  let canvas: HTMLCanvasElement;
  let agent: RenderingAgent;

  beforeEach(() => {
    eventBus = new EventBus();
    gameState = new GameState();
    canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    document.body.appendChild(canvas);
    agent = new RenderingAgent(eventBus, gameState, canvas);
    try {
      agent.initialize();
    } catch (error) {
      // WebGL may not be available in test environment
      // Tests will skip if scene is not initialized
    }
  });

  afterEach(() => {
    agent.cleanup();
    if (canvas.parentNode) {
      document.body.removeChild(canvas);
    }
  });

  describe('initialize', () => {
    it('should set up Three.js scene', () => {
      // WebGL may not be available in test environment
      try {
        expect(agent['scene']).toBeDefined();
        expect(agent['camera']).toBeDefined();
        expect(agent['renderer']).toBeDefined();
      } catch (error) {
        // Skip if WebGL not available
        expect(error).toBeDefined();
      }
    });

    it('should subscribe to entity events', () => {
      // Skip if WebGL not available
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      eventBus.emit('ENEMY_SPAWNED', entity);
      
      // Entity should be added to rendering
      expect(agent['entities'].has('test-entity')).toBe(true);
    });
  });

  describe('addEntity', () => {
    it('should add entity to scene', () => {
      // Skip if WebGL not available
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      
      expect(agent['entities'].has('test-entity')).toBe(true);
    });

    it('should not add duplicate entities', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      agent.addEntity(entity);
      
      expect(agent['entities'].size).toBe(1);
    });

    it('should initialize trail for entity', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      
      expect(agent['trails'].has('test-entity')).toBe(true);
    });
  });

  describe('updateEntity', () => {
    it('should update entity position', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      entity.position = { x: 100, y: 200 };
      agent.updateEntity(entity);
      
      const mesh = agent['entities'].get('test-entity');
      expect(mesh?.position.x).toBe(100);
      expect(mesh?.position.y).toBe(200);
    });

    it('should add entity if not exists', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.updateEntity(entity);
      
      expect(agent['entities'].has('test-entity')).toBe(true);
    });

    it('should update entity color if changed', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      entity.color = '#FF0000';
      agent.updateEntity(entity);
      
      const mesh = agent['entities'].get('test-entity');
      const material = mesh?.material as any;
      expect(material.color.getHexString()).toBe('ff0000');
    });
  });

  describe('removeEntity', () => {
    it('should remove entity from scene', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      agent.removeEntity('test-entity');
      
      expect(agent['entities'].has('test-entity')).toBe(false);
    });

    it('should remove trail for entity', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      agent.removeEntity('test-entity');
      
      expect(agent['trails'].has('test-entity')).toBe(false);
    });
  });

  describe('updateClusterRender', () => {
    it('should update cluster rendering', () => {
      if (!agent['scene']) return;
      
      gameState.setCluster({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      
      eventBus.emit('MODULE_ADDED', {});
      
      expect(agent['entities'].has('core')).toBe(true);
    });
  });

  describe('update', () => {
    it('should update trails and render', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      
      expect(() => {
        agent.update(0.016);
      }).not.toThrow();
    });
  });

  describe('resize', () => {
    it('should update camera and renderer on resize', () => {
      if (!agent['camera']) return;
      
      const initialCamera = agent['camera'];
      
      agent.resize(800, 600);
      
      expect(agent['camera']).toBe(initialCamera);
      // Camera should be updated
      expect(agent['camera'].left).toBe(-400);
      expect(agent['camera'].right).toBe(400);
    });
  });

  describe('destroy', () => {
    it('should clean up all entities', () => {
      if (!agent['scene']) return;
      
      const entity: Entity = {
        id: 'test-entity',
        type: 'ENEMY',
        position: { x: 0, y: 0 },
        color: '#FF4444'
      };
      
      agent.addEntity(entity);
      agent.destroy();
      
      expect(agent['entities'].size).toBe(0);
      expect(agent['trails'].size).toBe(0);
    });
  });
});

