import { Agent } from '../core/Agent';
import { EventBus } from '../core/EventBus';
import { GameState } from '../core/GameState';
import type { Module, Position, Cluster } from '../core/Types';
import { SpiralSearch } from '../utils/SpiralSearch';

export class PlayerClusterAgent extends Agent {
  private baseVelocity: number = 100; // pixels per second

  initialize(): void {
    // Initialize core position
    const cluster = this.gameState.getCluster();
    cluster.core = { x: 0, y: 0 };
    this.gameState.setCluster(cluster);

    // Subscribe to movement events
    this.subscribe('PLAYER_MOVE', (event) => {
      const movementVector = event.data as Position;
      this.handleMovement(movementVector);
    });

    // Subscribe to module addition
    this.subscribe('MODULE_ADDED', (event) => {
      const module = event.data as Module;
      this.addModule(module);
    });
  }

  private handleMovement(movementVector: Position): void {
    const cluster = this.gameState.getCluster();
    const stats = this.gameState.getStats();
    
    // Calculate base movement
    const baseSpeed = this.baseVelocity * stats.velocity;
    
    // Apply density penalty (larger clusters move slower)
    const densityFactor = 1 - (stats.density - 1) * 0.1; // 10% reduction per density point
    const speed = baseSpeed * Math.max(0.5, densityFactor); // Minimum 50% speed

    // Calculate new position
    const deltaTime = 0.016; // Approximate frame time
    const dx = movementVector.x * speed * deltaTime;
    const dy = movementVector.y * speed * deltaTime;

    // Apply density drift (larger clusters have slight momentum)
    const driftFactor = stats.density * 0.05;
    const driftX = dx * (1 + driftFactor);
    const driftY = dy * (1 + driftFactor);

    // Update core position
    cluster.core.x += driftX;
    cluster.core.y += driftY;

    // Update all module positions relative to core
    // For now, modules maintain their relative positions
    // In a more complex system, we'd recalculate based on grid adjacency
    this.gameState.setCluster(cluster);

    // Emit cluster update
    this.emit('CLUSTER_UPDATED', cluster);
  }

  addModule(module: Module): void {
    const cluster = this.gameState.getCluster();
    
    // Find next adjacent slot using spiral search
    const existingPositions = cluster.modules.map(m => m.position);
    const spiralSearch = new SpiralSearch([cluster.core, ...existingPositions]);
    
    const slot = spiralSearch.findNextAdjacentSlot(cluster.core, existingPositions);
    if (!slot) {
      console.warn('No available slot for new module');
      return;
    }

    // Set module position
    module.position = slot;
    
    // Add module to cluster
    cluster.modules.push(module);
    cluster.size = cluster.modules.length + 1; // +1 for core

    // Update density based on cluster size
    const newDensity = 1 + (cluster.size - 1) * 0.1; // 0.1 density per module
    this.gameState.updateStats({ density: newDensity });

    this.gameState.setCluster(cluster);
    this.emit('CLUSTER_UPDATED', cluster);
  }

  getCluster(): Cluster {
    return this.gameState.getCluster();
  }

  getCorePosition(): Position {
    return this.gameState.getCluster().core;
  }

  getModulePositions(): Position[] {
    const cluster = this.gameState.getCluster();
    return [cluster.core, ...cluster.modules.map(m => m.position)];
  }

  update(deltaTime: number): void {
    // Player cluster agent updates are event-driven
    // Movement is handled in handleMovement
  }

  destroy(): void {
    // No cleanup needed
  }
}

