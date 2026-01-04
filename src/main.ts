import { EventBus } from './core/EventBus';
import { GameState } from './core/GameState';
import { RenderingAgent } from './agents/RenderingAgent';
import { InputAgent } from './agents/InputAgent';
import { GameStateAgent } from './agents/GameStateAgent';
import { PlayerClusterAgent } from './agents/PlayerClusterAgent';
import { ModuleSystemAgent } from './agents/ModuleSystemAgent';
import { PhysicsAgent } from './agents/PhysicsAgent';
import { WeaponAgent } from './agents/WeaponAgent';
import { EnemyAgent } from './agents/EnemyAgent';
import { XPAgent } from './agents/XPAgent';
import { CollisionAgent } from './agents/CollisionAgent';
import { LevelUpAgent } from './agents/LevelUpAgent';
import { UIAgent } from './agents/UIAgent';
import type { WeaponAgent } from './agents/WeaponAgent';
import type { EnemyAgent } from './agents/EnemyAgent';
import type { XPAgent } from './agents/XPAgent';
import type { PlayerClusterAgent } from './agents/PlayerClusterAgent';

class Game {
  private eventBus: EventBus;
  private gameState: GameState;
  private agents: Array<{ agent: any; update: (dt: number) => void }> = [];
  private canvas: HTMLCanvasElement;
  private container: HTMLElement;
  private lastTime: number = 0;
  private running: boolean = false;

  private readonly GAME_WIDTH = 1200;
  private readonly GAME_HEIGHT = 800;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.container = document.getElementById('game-container') as HTMLElement;
    
    // Set canvas size to fixed game dimensions
    this.canvas.width = this.GAME_WIDTH;
    this.canvas.height = this.GAME_HEIGHT;

    // Initialize core systems
    this.eventBus = new EventBus();
    this.gameState = new GameState();

    // Initialize agents
    this.initializeAgents();

    // Set up responsive scaling
    this.setupResponsiveScaling();

    // Start game loop
    this.start();
  }

  private setupResponsiveScaling(): void {
    const updateScale = () => {
      const container = this.container;
      const canvas = this.canvas;
      
      // Get available space
      const maxWidth = window.innerWidth;
      const maxHeight = window.innerHeight;
      
      // Calculate scale to fit while maintaining aspect ratio
      // Scale down if needed, but never scale up beyond 1:1
      const scaleX = maxWidth / this.GAME_WIDTH;
      const scaleY = maxHeight / this.GAME_HEIGHT;
      const scale = Math.min(scaleX, scaleY, 1);
      
      // Calculate scaled dimensions
      const scaledWidth = this.GAME_WIDTH * scale;
      const scaledHeight = this.GAME_HEIGHT * scale;
      
      // Center the container
      container.style.width = `${scaledWidth}px`;
      container.style.height = `${scaledHeight}px`;
      container.style.marginLeft = 'auto';
      container.style.marginRight = 'auto';
      container.style.marginTop = `${Math.max(0, (maxHeight - scaledHeight) / 2)}px`;
      
      // Canvas maintains its internal resolution (1200x800)
      // CSS scales it down if needed, with crisp pixel rendering
      canvas.style.width = `${this.GAME_WIDTH}px`;
      canvas.style.height = `${this.GAME_HEIGHT}px`;
      canvas.style.transform = scale < 1 ? `scale(${scale})` : 'none';
      canvas.style.transformOrigin = 'top left';
    };

    updateScale();
    window.addEventListener('resize', updateScale);
  }

  private initializeAgents(): void {
    // System agents
    const renderingAgent = new RenderingAgent(this.eventBus, this.gameState, this.canvas);
    const inputAgent = new InputAgent(this.eventBus, this.gameState, this.canvas);
    const gameStateAgent = new GameStateAgent(this.eventBus, this.gameState);
    const physicsAgent = new PhysicsAgent(this.eventBus, this.gameState);

    // Feature agents
    const playerClusterAgent = new PlayerClusterAgent(this.eventBus, this.gameState);
    const moduleSystemAgent = new ModuleSystemAgent(this.eventBus, this.gameState);
    const weaponAgent = new WeaponAgent(this.eventBus, this.gameState);
    const enemyAgent = new EnemyAgent(this.eventBus, this.gameState);
    const xpAgent = new XPAgent(this.eventBus, this.gameState);
    const collisionAgent = new CollisionAgent(this.eventBus, this.gameState);
    const levelUpAgent = new LevelUpAgent(this.eventBus, this.gameState, moduleSystemAgent);
    const uiAgent = new UIAgent(this.eventBus, this.gameState, this.container);

    // Initialize all agents
    renderingAgent.initialize();
    inputAgent.initialize();
    gameStateAgent.initialize();
    physicsAgent.initialize();
    playerClusterAgent.initialize();
    moduleSystemAgent.initialize();
    weaponAgent.initialize();
    enemyAgent.initialize();
    xpAgent.initialize();
    collisionAgent.initialize();
    levelUpAgent.initialize();
    uiAgent.initialize();

    // Store agents for update loop
    this.agents = [
      { agent: renderingAgent, update: (dt) => renderingAgent.update(dt) },
      { agent: inputAgent, update: (dt) => inputAgent.update(dt) },
      { agent: gameStateAgent, update: (dt) => gameStateAgent.update(dt) },
      { agent: physicsAgent, update: (dt) => physicsAgent.update(dt) },
      { agent: playerClusterAgent, update: (dt) => playerClusterAgent.update(dt) },
      { agent: moduleSystemAgent, update: (dt) => moduleSystemAgent.update(dt) },
      { agent: weaponAgent, update: (dt) => weaponAgent.update(dt) },
      { agent: enemyAgent, update: (dt) => enemyAgent.update(dt) },
      { agent: xpAgent, update: (dt) => xpAgent.update(dt) },
      { agent: collisionAgent, update: (dt) => collisionAgent.update(dt) },
      { agent: levelUpAgent, update: (dt) => levelUpAgent.update(dt) },
      { agent: uiAgent, update: (dt) => uiAgent.update(dt) }
    ];

    // Set up collision checking
    this.setupCollisionChecking(weaponAgent, enemyAgent, playerClusterAgent, collisionAgent, physicsAgent);
  }

  private setupCollisionChecking(
    weaponAgent: WeaponAgent,
    enemyAgent: EnemyAgent,
    playerClusterAgent: PlayerClusterAgent,
    collisionAgent: CollisionAgent,
    physicsAgent: PhysicsAgent
  ): void {
    // Check projectile-enemy collisions
    this.eventBus.subscribe('CHECK_COLLISIONS', (event) => {
      if (event.data?.type === 'PROJECTILE_ENEMY') {
        const projectiles = weaponAgent.getProjectiles();
        const enemies = enemyAgent.getEnemies();

        projectiles.forEach(projectile => {
          enemies.forEach(enemy => {
            collisionAgent.processProjectileEnemyCollision(projectile, enemy);
          });
        });
      }

      if (event.data?.type === 'ENEMY_CLUSTER') {
        const enemies = enemyAgent.getEnemies();
        const cluster = playerClusterAgent.getCluster();
        const clusterPositions = [
          { ...cluster.core, id: 'core' },
          ...cluster.modules.map(m => ({ ...m.position, id: m.id, type: m.type }))
        ];

        enemies.forEach(enemy => {
          collisionAgent.processEnemyClusterCollision(enemy, clusterPositions);
        });
      }
    });

    // Handle projectile hits
    this.eventBus.subscribe('PROJECTILE_HIT', (event) => {
      const projectileId = event.data as string;
      weaponAgent.removeProjectile(projectileId);
    });

    // XP collection is handled by XPAgent internally
  }

  private gameLoop = (currentTime: number): void => {
    if (!this.running) return;

    const deltaTime = (currentTime - this.lastTime) / 1000; // Convert to seconds
    this.lastTime = currentTime;

    // Cap delta time to prevent large jumps
    const cappedDeltaTime = Math.min(deltaTime, 0.1);

    // Update all agents
    this.agents.forEach(({ update }) => {
      update(cappedDeltaTime);
    });

    // Update rendering for all entities
    this.updateEntityRendering();

    requestAnimationFrame(this.gameLoop);
  };

  private updateEntityRendering(): void {
    // Update rendering for all entities
    // Enemies
    const enemyAgent = this.agents.find(a => a.agent instanceof EnemyAgent)?.agent as EnemyAgent;
    if (enemyAgent) {
      enemyAgent.getEnemies().forEach(enemy => {
        this.eventBus.emit('ENTITY_UPDATE', enemy);
      });
    }

    // Projectiles
    const weaponAgent = this.agents.find(a => a.agent instanceof WeaponAgent)?.agent as WeaponAgent;
    if (weaponAgent) {
      weaponAgent.getProjectiles().forEach(projectile => {
        this.eventBus.emit('ENTITY_UPDATE', projectile);
      });
    }

    // Fragments
    const xpAgent = this.agents.find(a => a.agent instanceof XPAgent)?.agent as XPAgent;
    if (xpAgent) {
      xpAgent.getFragments().forEach(fragment => {
        this.eventBus.emit('ENTITY_UPDATE', fragment);
      });
    }

    // Cluster
    const playerClusterAgent = this.agents.find(a => a.agent instanceof PlayerClusterAgent)?.agent as PlayerClusterAgent;
    if (playerClusterAgent) {
      const cluster = playerClusterAgent.getCluster();
      const coreEntity: any = {
        id: 'core',
        type: 'CORE',
        position: cluster.core,
        color: '#FFFFFF'
      };
      this.eventBus.emit('ENTITY_UPDATE', coreEntity);

      cluster.modules.forEach(module => {
        const moduleEntity: any = {
          id: `module-${module.id}`,
          type: 'MODULE',
          position: module.position,
          color: module.color
        };
        this.eventBus.emit('ENTITY_UPDATE', moduleEntity);
      });
    }
  }

  private start(): void {
    this.running = true;
    this.lastTime = performance.now();
    
    // Start the game
    this.eventBus.emit('GAME_START');
    
    // Start game loop
    requestAnimationFrame(this.gameLoop);

    // Window resize is handled by setupResponsiveScaling
  }

  public stop(): void {
    this.running = false;
    this.agents.forEach(({ agent }) => {
      agent.cleanup();
    });
  }
}

// Start the game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new Game();
  });
} else {
  new Game();
}

