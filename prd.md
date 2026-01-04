Product Requirements Document: Chroma Cluster
Version: 1.2
Status: Final Draft
Concept: A minimalist "Bullet Heaven" roguelike where every entity is a $1 \times 1$ pixel.
1. Executive Summary
Chroma Cluster is a browser-based survival game inspired by Vampire Survivors. The game utilizes extreme minimalism; all visual elements—player, enemies, projectiles, and experience—are single pixels. The core hook is the Spatial Inventory, where the player character physically grows into a cluster of pixels as they level up.
2. Core Gameplay Mechanics
2.1 The "Cluster" System
The player starts as a single white pixel. Leveling up allows the player to add new "Modules" (pixels) to their body.
Adjacency Growth: New items are appended as $1 \times 1$ pixels to the first available empty slot adjacent to the Core or existing modules (using a spiral search).
Expansion Penalty: As the cluster grows, the player's hitbox becomes larger and their "Density" increases, making them slightly harder to maneuver.
Duplicate Buffs: If a player selects an item they already possess, no new pixel is added. Instead, the existing pixel's stats are upgraded, and its color luminosity increases.
2.2 Weapon Constraints
Hard Limit: The player can possess a maximum of two (2) Weapon Modules (#FF0055).
Once two weapons are equipped, the level-up pool will only offer stat-based modules (Thrusters, Magnets, etc.) or upgrades to existing weapons.
2.3 The Color Map (Entity Reference)
Entity
Color
Behavior / Role
The Core
#FFFFFF
The player's heart. Hit = Game Over.
Weapon Module
#FF0055
Source point for projectiles. (Max 2).
Thruster
#00FF88
Increases movement velocity.
Magnet
#7700FF
Increases XP collection radius.
Plating
#FFD700
Armor; takes 3 hits before being destroyed.
Seeker (Enemy)
#FF4444
Moves directly toward the player Core.
Fragment (XP)
#00FFFF
Dropped by enemies; orbits player when in range.

3. Progression & Stats
Velocity ($V$): Speed of the cluster.
Reach ($R$): Distance for XP magnetism.
Stability ($S$): Duration of i-frames after a module hit.
Density ($D$): Increased by cluster size; adds a slight "drift" to movement.
4. User Interface & Aesthetics
Visual Style: High-contrast neon on a pure black background.
Motion Trails: 90% opacity persistence to show pixel trajectories.
Leveling UI: A simple modal pausing the game, showing 3 colored pixel choices.
