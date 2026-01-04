import type { Position } from '../core/Types';

/**
 * Spiral search algorithm to find the first available adjacent slot
 * starting from the core position and expanding outward
 */
export class SpiralSearch {
  private occupied: Set<string> = new Set();

  constructor(occupiedPositions: Position[] = []) {
    occupiedPositions.forEach(pos => {
      this.occupied.add(this.positionKey(pos));
    });
  }

  private positionKey(pos: Position): string {
    return `${pos.x},${pos.y}`;
  }

  private isOccupied(pos: Position): boolean {
    return this.occupied.has(this.positionKey(pos));
  }

  private getAdjacentPositions(center: Position): Position[] {
    return [
      { x: center.x + 1, y: center.y },     // Right
      { x: center.x - 1, y: center.y },     // Left
      { x: center.x, y: center.y + 1 },      // Up
      { x: center.x, y: center.y - 1 },      // Down
      { x: center.x + 1, y: center.y + 1 },  // Top-right
      { x: center.x - 1, y: center.y + 1 },  // Top-left
      { x: center.x + 1, y: center.y - 1 },  // Bottom-right
      { x: center.x - 1, y: center.y - 1 }   // Bottom-left
    ];
  }

  /**
   * Find the first available adjacent position using spiral search
   * @param corePosition The core position to start from
   * @param existingModules Array of existing module positions
   * @returns The first available adjacent position, or null if none found
   */
  findNextAdjacentSlot(corePosition: Position, existingModules: Position[]): Position | null {
    // Update occupied set
    this.occupied.clear();
    this.occupied.add(this.positionKey(corePosition));
    existingModules.forEach(pos => {
      this.occupied.add(this.positionKey(pos));
    });

    // Start with direct neighbors of core
    const directNeighbors = this.getAdjacentPositions(corePosition);
    for (const neighbor of directNeighbors) {
      if (!this.isOccupied(neighbor)) {
        return neighbor;
      }
    }

    // If no direct neighbors available, expand search
    // Check neighbors of existing modules
    const allOccupied = [corePosition, ...existingModules];
    const checked = new Set<string>();
    
    for (const occupied of allOccupied) {
      const neighbors = this.getAdjacentPositions(occupied);
      for (const neighbor of neighbors) {
        const key = this.positionKey(neighbor);
        if (!checked.has(key) && !this.isOccupied(neighbor)) {
          checked.add(key);
          return neighbor;
        }
      }
    }

    // If still no slot found, do a spiral expansion from core
    return this.spiralExpand(corePosition);
  }

  private spiralExpand(start: Position): Position | null {
    const directions = [
      { x: 1, y: 0 },   // Right
      { x: 0, y: 1 },   // Up
      { x: -1, y: 0 },  // Left
      { x: 0, y: -1 }   // Down
    ];

    let radius = 1;
    const maxRadius = 50; // Safety limit

    while (radius < maxRadius) {
      let x = start.x + radius;
      let y = start.y;
      let dirIndex = 0;

      // Spiral around the start position
      for (let side = 0; side < 4; side++) {
        const dir = directions[dirIndex];
        for (let i = 0; i < radius * 2; i++) {
          if (!this.isOccupied({ x, y })) {
            return { x, y };
          }
          x += dir.x;
          y += dir.y;
        }
        dirIndex = (dirIndex + 1) % 4;
      }

      radius++;
    }

    return null; // No available slot found
  }
}

