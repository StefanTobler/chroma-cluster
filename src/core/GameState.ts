import type { GameStats, Cluster, LevelUpChoice } from './Types';

export enum GameStatus {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  LEVEL_UP = 'LEVEL_UP',
  GAME_OVER = 'GAME_OVER'
}

export class GameState {
  private status: GameStatus = GameStatus.MENU;
  private stats: GameStats = {
    velocity: 1.0,
    reach: 50,
    stability: 0.5,
    density: 1.0
  };
  private cluster: Cluster = {
    core: { x: 0, y: 0 },
    modules: [],
    size: 1
  };
  private level: number = 1;
  private xp: number = 0;
  private xpToNextLevel: number = 10;
  private levelUpChoices: LevelUpChoice[] = [];
  private invincibleUntil: number = 0;

  getStatus(): GameStatus {
    return this.status;
  }

  setStatus(status: GameStatus): void {
    this.status = status;
  }

  getStats(): GameStats {
    return { ...this.stats };
  }

  updateStats(updates: Partial<GameStats>): void {
    this.stats = { ...this.stats, ...updates };
  }

  getCluster(): Cluster {
    return {
      ...this.cluster,
      modules: [...this.cluster.modules]
    };
  }

  setCluster(cluster: Cluster): void {
    this.cluster = cluster;
  }

  getLevel(): number {
    return this.level;
  }

  setLevel(level: number): void {
    this.level = level;
  }

  getXP(): number {
    return this.xp;
  }

  addXP(amount: number): void {
    this.xp += amount;
  }

  getXPToNextLevel(): number {
    return this.xpToNextLevel;
  }

  setXPToNextLevel(amount: number): void {
    this.xpToNextLevel = amount;
  }

  getLevelUpChoices(): LevelUpChoice[] {
    return [...this.levelUpChoices];
  }

  setLevelUpChoices(choices: LevelUpChoice[]): void {
    this.levelUpChoices = choices;
  }

  isInvincible(): boolean {
    return Date.now() < this.invincibleUntil;
  }

  setInvincible(duration: number): void {
    this.invincibleUntil = Date.now() + duration;
  }

  reset(): void {
    this.status = GameStatus.MENU;
    this.stats = {
      velocity: 1.0,
      reach: 50,
      stability: 0.5,
      density: 1.0
    };
    this.cluster = {
      core: { x: 0, y: 0 },
      modules: [],
      size: 1
    };
    this.level = 1;
    this.xp = 0;
    this.xpToNextLevel = 10;
    this.levelUpChoices = [];
    this.invincibleUntil = 0;
  }
}

