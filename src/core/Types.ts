// Core type definitions for Chroma Cluster

export enum ModuleType {
  CORE = '#FFFFFF',
  WEAPON = '#FF0055',
  THRUSTER = '#00FF88',
  MAGNET = '#7700FF',
  PLATING = '#FFD700'
}

export enum EntityType {
  CORE = 'CORE',
  MODULE = 'MODULE',
  WEAPON = 'WEAPON',
  ENEMY = 'ENEMY',
  PROJECTILE = 'PROJECTILE',
  FRAGMENT = 'FRAGMENT'
}

export interface Position {
  x: number;
  y: number;
}

export interface Module {
  id: string;
  type: ModuleType;
  position: Position;
  level: number;
  color: string; // For luminosity upgrades
}

export interface Cluster {
  core: Position;
  modules: Module[];
  size: number;
}

export interface GameStats {
  velocity: number; // V
  reach: number; // R
  stability: number; // S (i-frames duration)
  density: number; // D (movement drift factor)
}

export interface Entity {
  id: string;
  type: EntityType;
  position: Position;
  color: string;
  velocity?: Position;
  health?: number;
  maxHealth?: number;
}

export interface Projectile extends Entity {
  damage: number;
  lifetime: number;
}

export interface Enemy extends Entity {
  speed: number;
  target: Position | null;
}

export interface Fragment extends Entity {
  value: number;
  collected: boolean;
}

export type GameEventType =
  | 'GAME_START'
  | 'GAME_PAUSE'
  | 'GAME_RESUME'
  | 'GAME_OVER'
  | 'LEVEL_UP'
  | 'MODULE_ADDED'
  | 'MODULE_UPGRADED'
  | 'ENEMY_SPAWNED'
  | 'ENEMY_KILLED'
  | 'PROJECTILE_FIRED'
  | 'COLLISION'
  | 'XP_COLLECTED'
  | 'CORE_HIT'
  | 'PLATING_HIT';

export interface GameEvent {
  type: GameEventType;
  data?: unknown;
  timestamp: number;
}

export interface LevelUpChoice {
  type: ModuleType;
  color: string;
  description: string;
}

