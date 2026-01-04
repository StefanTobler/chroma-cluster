import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameState, GameStatus } from '../GameState';
import type { GameStats, Cluster, LevelUpChoice } from '../Types';

describe('GameState', () => {
  let gameState: GameState;

  beforeEach(() => {
    gameState = new GameState();
  });

  describe('status management', () => {
    it('should have MENU as default status', () => {
      expect(gameState.getStatus()).toBe(GameStatus.MENU);
    });

    it('should set and get status', () => {
      gameState.setStatus(GameStatus.PLAYING);
      expect(gameState.getStatus()).toBe(GameStatus.PLAYING);
      
      gameState.setStatus(GameStatus.PAUSED);
      expect(gameState.getStatus()).toBe(GameStatus.PAUSED);
      
      gameState.setStatus(GameStatus.GAME_OVER);
      expect(gameState.getStatus()).toBe(GameStatus.GAME_OVER);
    });
  });

  describe('stats management', () => {
    it('should have default stats', () => {
      const stats = gameState.getStats();
      expect(stats).toEqual({
        velocity: 1.0,
        reach: 50,
        stability: 0.5,
        density: 1.0
      });
    });

    it('should update stats partially', () => {
      gameState.updateStats({ velocity: 2.0 });
      const stats = gameState.getStats();
      
      expect(stats.velocity).toBe(2.0);
      expect(stats.reach).toBe(50); // Should remain unchanged
      expect(stats.stability).toBe(0.5);
      expect(stats.density).toBe(1.0);
    });

    it('should update multiple stats at once', () => {
      gameState.updateStats({
        velocity: 2.0,
        reach: 100,
        stability: 1.0
      });
      
      const stats = gameState.getStats();
      expect(stats.velocity).toBe(2.0);
      expect(stats.reach).toBe(100);
      expect(stats.stability).toBe(1.0);
      expect(stats.density).toBe(1.0);
    });

    it('should return a copy of stats', () => {
      const stats1 = gameState.getStats();
      gameState.updateStats({ velocity: 2.0 });
      const stats2 = gameState.getStats();
      
      expect(stats1.velocity).toBe(1.0);
      expect(stats2.velocity).toBe(2.0);
    });
  });

  describe('cluster management', () => {
    it('should have default cluster', () => {
      const cluster = gameState.getCluster();
      expect(cluster).toEqual({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
    });

    it('should set and get cluster', () => {
      const newCluster: Cluster = {
        core: { x: 100, y: 200 },
        modules: [],
        size: 1
      };
      
      gameState.setCluster(newCluster);
      const cluster = gameState.getCluster();
      
      expect(cluster.core).toEqual({ x: 100, y: 200 });
      expect(cluster.size).toBe(1);
    });

    it('should return a copy of cluster', () => {
      const cluster1 = gameState.getCluster();
      const cluster2 = gameState.getCluster();
      
      // Should be different objects
      expect(cluster1).not.toBe(cluster2);
      expect(cluster1.modules).not.toBe(cluster2.modules);
      
      // Modifying cluster1 should not affect cluster2
      cluster1.size = 999;
      expect(cluster2.size).toBe(1);
    });

    it('should return a copy of modules array', () => {
      const cluster1 = gameState.getCluster();
      cluster1.modules.push({
        id: 'test',
        type: 'WEAPON' as any,
        position: { x: 0, y: 0 },
        level: 1,
        color: '#FF0055'
      });
      
      const cluster2 = gameState.getCluster();
      expect(cluster2.modules.length).toBe(0); // Should not be affected
    });
  });

  describe('level management', () => {
    it('should have default level of 1', () => {
      expect(gameState.getLevel()).toBe(1);
    });

    it('should set and get level', () => {
      gameState.setLevel(5);
      expect(gameState.getLevel()).toBe(5);
    });
  });

  describe('XP management', () => {
    it('should have default XP of 0', () => {
      expect(gameState.getXP()).toBe(0);
    });

    it('should add XP', () => {
      gameState.addXP(10);
      expect(gameState.getXP()).toBe(10);
      
      gameState.addXP(5);
      expect(gameState.getXP()).toBe(15);
    });

    it('should handle negative XP', () => {
      gameState.addXP(10);
      gameState.addXP(-5);
      expect(gameState.getXP()).toBe(5);
    });

    it('should handle zero XP', () => {
      gameState.addXP(0);
      expect(gameState.getXP()).toBe(0);
    });
  });

  describe('XP to next level', () => {
    it('should have default XP to next level of 10', () => {
      expect(gameState.getXPToNextLevel()).toBe(10);
    });

    it('should set and get XP to next level', () => {
      gameState.setXPToNextLevel(20);
      expect(gameState.getXPToNextLevel()).toBe(20);
    });
  });

  describe('level up choices', () => {
    it('should have empty level up choices by default', () => {
      const choices = gameState.getLevelUpChoices();
      expect(choices).toEqual([]);
    });

    it('should set and get level up choices', () => {
      const choices: LevelUpChoice[] = [
        { type: 'WEAPON' as any, color: '#FF0055', description: 'Weapon' }
      ];
      
      gameState.setLevelUpChoices(choices);
      const retrieved = gameState.getLevelUpChoices();
      
      expect(retrieved).toEqual(choices);
    });

    it('should return a copy of level up choices', () => {
      const choices: LevelUpChoice[] = [
        { type: 'WEAPON' as any, color: '#FF0055', description: 'Weapon' }
      ];
      
      gameState.setLevelUpChoices(choices);
      const retrieved = gameState.getLevelUpChoices();
      retrieved.push({ type: 'THRUSTER' as any, color: '#00FF88', description: 'Thruster' });
      
      const retrieved2 = gameState.getLevelUpChoices();
      expect(retrieved2.length).toBe(1); // Should not be affected
    });
  });

  describe('invincibility', () => {
    it('should not be invincible by default', () => {
      expect(gameState.isInvincible()).toBe(false);
    });

    it('should be invincible after setting invincibility', () => {
      const mockNow = 1000;
      vi.spyOn(Date, 'now').mockReturnValue(mockNow);
      
      gameState.setInvincible(1000);
      expect(gameState.isInvincible()).toBe(true);
      
      vi.spyOn(Date, 'now').mockReturnValue(mockNow + 500);
      expect(gameState.isInvincible()).toBe(true);
      
      vi.spyOn(Date, 'now').mockReturnValue(mockNow + 1001);
      expect(gameState.isInvincible()).toBe(false);
      
      vi.restoreAllMocks();
    });

    it('should handle zero duration invincibility', () => {
      const mockNow = 1000;
      vi.spyOn(Date, 'now').mockReturnValue(mockNow);
      
      gameState.setInvincible(0);
      expect(gameState.isInvincible()).toBe(false);
      
      vi.restoreAllMocks();
    });
  });

  describe('reset', () => {
    it('should reset all state to defaults', () => {
      gameState.setStatus(GameStatus.PLAYING);
      gameState.setLevel(5);
      gameState.addXP(100);
      gameState.updateStats({ velocity: 2.0 });
      gameState.setCluster({
        core: { x: 100, y: 200 },
        modules: [],
        size: 1
      });
      
      gameState.reset();
      
      expect(gameState.getStatus()).toBe(GameStatus.MENU);
      expect(gameState.getLevel()).toBe(1);
      expect(gameState.getXP()).toBe(0);
      expect(gameState.getXPToNextLevel()).toBe(10);
      expect(gameState.getStats()).toEqual({
        velocity: 1.0,
        reach: 50,
        stability: 0.5,
        density: 1.0
      });
      expect(gameState.getCluster()).toEqual({
        core: { x: 0, y: 0 },
        modules: [],
        size: 1
      });
      expect(gameState.getLevelUpChoices()).toEqual([]);
      expect(gameState.isInvincible()).toBe(false);
    });
  });
});

