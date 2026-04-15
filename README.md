# Tower Defense Game

A browser-based tower defense game built with **JavaScript**, **Python**, and **Java** — demonstrating multi-language development and object-oriented programming principles.

🎮 **[Play the game on GitHub Pages](https://YOUR_USERNAME.github.io/tower-defense-game)**

---

## Features

- 🗺️ **Enemy Pathfinding** — enemies follow a winding path across the grid
- 🌊 **Wave-Based Progression** — 10 waves of increasing difficulty
- 🏰 **Tower Placement** — click any non-path tile to place a tower
- 🎯 **Targeting & Shooting** — towers auto-target the furthest enemy in range
- 👾 **4 Enemy Types** — Basic, Fast, Tank, and Boss enemies
- 💰 **Economy** — earn gold by defeating enemies, spend it on towers
- ⚡ **Collision Detection** — homing projectiles with pixel-perfect hit detection
- 📈 **Difficulty Scaling** — enemy HP and behavior scales with each wave

---

## Tech Stack

| Language | Role |
|---|---|
| **JavaScript (HTML5 Canvas)** | Core game engine, rendering, game loop |
| **Python** | Wave configuration generator utility |
| **Java** | OOP class hierarchy simulation |

---

## Project Structure

```
tower-defense-game/
├── index.html              # Game entry point
├── js/
│   ├── main.js             # Game loop, grid, input handling
│   ├── enemy.js            # Enemy class with pathfinding
│   ├── tower.js            # Tower + Projectile classes
│   ├── wave.js             # Wave manager and spawn configs
│   └── ui.js               # HUD updates and messages
├── python/
│   └── wave_generator.py   # Generates wave configs (run standalone)
├── java/
│   └── TowerDefenseCore.java  # Full OOP class hierarchy + simulation
└── assets/                 # (images, sounds — future)
```

---

## How to Play

1. Open `index.html` in your browser
2. **Click** on any dark blue grid tile to place a tower (costs 50 gold)
3. Press **SPACE** to start the next wave
4. Survive all 10 waves to win!
5. Press **R** to restart

### Controls
| Key | Action |
|---|---|
| Click on grid | Place tower (50 gold) |
| SPACE | Start next wave |
| R | Restart game |

---

## Enemy Types

| Enemy | HP | Speed | Reward | Description |
|---|---|---|---|---|
| ● Basic | 80 | Normal | 10g | Standard enemy |
| ▲ Fast | 40 | 2x speed | 15g | Low HP but hard to hit |
| ■ Tank | 300 | Slow | 30g | Heavy armor, takes many hits |
| ★ Boss | 800 | Slow | 80g | Final wave only |

---

## Running the Python Wave Generator

```bash
cd python
python wave_generator.py                    # Default 10 waves
python wave_generator.py --waves 15         # Generate 15 waves
python wave_generator.py --js               # Output as JS array
python wave_generator.py --output out.json  # Save to file
```

---

## Running the Java Simulation

```bash
cd java
javac TowerDefenseCore.java
java GameSimulation
```

---

## Concepts Demonstrated

- **OOP** — Classes, inheritance, interfaces, encapsulation (Java + JS)
- **Game Loop** — `requestAnimationFrame` with delta time
- **Pathfinding** — Waypoint-based path following with smooth movement
- **Collision Detection** — Distance-based projectile hit detection
- **Wave Progression** — Configurable difficulty scaling system
- **Separation of Concerns** — Modular files for each game system

---

## Future Improvements

- [ ] Tower upgrade system (click placed tower to upgrade)
- [ ] Multiple tower types (slow, splash damage, sniper)
- [ ] Sound effects and particle animations
- [ ] Mobile touch support
- [ ] High score leaderboard (localStorage)
- [ ] Map editor

---

*Built as a first GitHub project to learn multi-language development and game programming fundamentals.*