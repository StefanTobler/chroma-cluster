import * as THREE from 'three';
import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';
import type { Entity, Position } from '../core/Types';

interface TrailPoint {
  position: Position;
  opacity: number;
  color: string;
  timestamp: number;
}

export class RenderingAgent extends Agent {
  private scene!: THREE.Scene;
  private camera!: THREE.OrthographicCamera;
  private renderer!: THREE.WebGLRenderer;
  private canvas: HTMLCanvasElement;
  private pixelSize: number = 1;
  private trails: Map<string, TrailPoint[]> = new Map();
  private trailOpacity: number = 0.9;
  private entities: Map<string, THREE.Mesh> = new Map();

  constructor(eventBus: EventBus, gameState: GameState, canvas: HTMLCanvasElement) {
    super(eventBus, gameState);
    this.canvas = canvas;
  }

  initialize(): void {
    // Set up scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    // Set up camera (orthographic for 2D pixel-perfect rendering)
    // Use exact canvas dimensions for 1:1 pixel mapping
    const width = this.canvas.width;
    const height = this.canvas.height;

    // Orthographic camera matching exact canvas dimensions
    // Left, Right, Top, Bottom match canvas coordinates
    this.camera = new THREE.OrthographicCamera(
      -width / 2,   // left
      width / 2,    // right
      height / 2,   // top
      -height / 2,  // bottom
      0.1,
      1000
    );
    this.camera.position.z = 100;

    // Set up renderer with high DPI support
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance'
    });
    
    // Set renderer size to match canvas internal resolution
    // devicePixelRatio handles high DPI displays automatically
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap at 2x for performance

    // Subscribe to entity updates
    this.subscribe('MODULE_ADDED', () => this.updateClusterRender());
    this.subscribe('ENEMY_SPAWNED', (event) => this.addEntity(event.data as Entity));
    this.subscribe('PROJECTILE_FIRED', (event) => this.addEntity(event.data as Entity));
    this.subscribe('FRAGMENT', (event) => this.addEntity(event.data as Entity));
    this.subscribe('ENTITY_UPDATE', (event) => this.updateEntity(event.data as Entity));
    this.subscribe('ENTITY_REMOVED', (event) => this.removeEntity(event.data as string));
  }

  private createPixelMesh(color: string): THREE.Mesh {
    const geometry = new THREE.PlaneGeometry(this.pixelSize, this.pixelSize);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 1.0
    });
    return new THREE.Mesh(geometry, material);
  }

  addEntity(entity: Entity): void {
    if (this.entities.has(entity.id)) {
      return;
    }

    const mesh = this.createPixelMesh(entity.color);
    mesh.position.set(entity.position.x, entity.position.y, 0);
    this.scene.add(mesh);
    this.entities.set(entity.id, mesh);

    // Initialize trail
    this.trails.set(entity.id, []);
  }

  updateEntity(entity: Entity): void {
    const mesh = this.entities.get(entity.id);
    if (!mesh) {
      this.addEntity(entity);
      return;
    }

    // Update position
    mesh.position.set(entity.position.x, entity.position.y, 0);

    // Update color if changed
    const material = mesh.material as THREE.MeshBasicMaterial;
    if (material.color.getHexString() !== entity.color.replace('#', '')) {
      material.color.setHex(parseInt(entity.color.replace('#', ''), 16));
    }

    // Add to trail
    this.addTrailPoint(entity.id, entity.position, entity.color);
  }

  removeEntity(entityId: string): void {
    const mesh = this.entities.get(entityId);
    if (mesh) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      this.entities.delete(entityId);
    }
    this.trails.delete(entityId);
  }

  private addTrailPoint(entityId: string, position: Position, color: string): void {
    const trail = this.trails.get(entityId) || [];
    trail.push({
      position: { ...position },
      opacity: this.trailOpacity,
      color,
      timestamp: Date.now()
    });

    // Keep only recent trail points (last 10 frames worth)
    if (trail.length > 10) {
      trail.shift();
    }

    this.trails.set(entityId, trail);
  }

  private updateTrails(deltaTime: number): void {
    const now = Date.now();
    const fadeRate = 0.1; // Fade per frame

    this.trails.forEach((trail, entityId) => {
      // Update opacity of existing trail points
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].opacity -= fadeRate * deltaTime;
        if (trail[i].opacity <= 0) {
          trail.splice(i, 1);
        }
      }
    });
  }

  private renderTrails(): void {
    // Trails are rendered as part of the update cycle
    // We store trail points but render them as part of the main render pass
    // For performance, we could use instanced rendering, but for now we'll keep it simple
  }

  private updateClusterRender(): void {
    const cluster = this.gameState.getCluster();
    
    // Remove old cluster meshes
    this.entities.forEach((mesh, id) => {
      if (id.startsWith('module-') || id === 'core') {
        this.removeEntity(id);
      }
    });

    // Render core
    const coreEntity: Entity = {
      id: 'core',
      type: 'CORE' as any,
      position: cluster.core,
      color: '#FFFFFF'
    };
    this.addEntity(coreEntity);

    // Render modules
    cluster.modules.forEach(module => {
      const moduleEntity: Entity = {
        id: `module-${module.id}`,
        type: 'MODULE' as any,
        position: module.position,
        color: module.color
      };
      this.addEntity(moduleEntity);
    });
  }

  update(deltaTime: number): void {
    this.updateTrails(deltaTime);
    this.renderer.render(this.scene, this.camera);
  }

  destroy(): void {
    // Clean up all entities
    this.entities.forEach((mesh) => {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    });
    this.entities.clear();
    this.trails.clear();

    if (this.renderer) {
      this.renderer.dispose();
    }
  }

  resize(width: number, height: number): void {
    if (!this.camera || !this.renderer) return;

    // Update camera to match new dimensions (1:1 pixel mapping)
    this.camera.left = -width / 2;
    this.camera.right = width / 2;
    this.camera.top = height / 2;
    this.camera.bottom = -height / 2;
    this.camera.updateProjectionMatrix();

    // Update renderer size (internal resolution)
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
}

