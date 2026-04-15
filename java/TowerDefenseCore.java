package java;


/**
 * TowerDefenseCore.java
 * ---------------------
 * Tower Defense Game - Core OOP Class Hierarchy (Java)
 *
 * This file demonstrates the object-oriented design of the tower defense game.
 * It models the same game entities as the JavaScript implementation using
 * Java's class system, interfaces, inheritance, and encapsulation.
 *
 * Compile:  javac TowerDefenseCore.java
 * Run:      java GameSimulation
 */

import java.util.ArrayList;
import java.util.List;

// ================================================================
// INTERFACES
// ================================================================

/** Any entity that can be updated each game tick */
interface Updatable {
    void update(double deltaTime);
}

/** Any entity that can take damage */
interface Damageable {
    void takeDamage(int damage);
    boolean isAlive();
    int getHp();
}

// ================================================================
// ABSTRACT BASE CLASS — GameObject
// ================================================================

abstract class GameObject implements Updatable {
    protected double x;
    protected double y;

    public GameObject(double x, double y) {
        this.x = x;
        this.y = y;
    }

    public double getX() { return x; }
    public double getY() { return y; }

    /** Euclidean distance to another object */
    public double distanceTo(GameObject other) {
        double dx = this.x - other.x;
        double dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    @Override
    public abstract void update(double deltaTime);

    @Override
    public abstract String toString();
}

// ================================================================
// ENEMY CLASS
// ================================================================

class Enemy extends GameObject implements Damageable {

    public enum Type { BASIC, FAST, TANK, BOSS }

    private final Type type;
    private int hp;
    private final int maxHp;
    private final double speed;
    private final int reward;     // Gold earned on kill
    private final int points;     // Score points on kill
    private int pathIndex;
    private boolean reachedEnd;
    private final List<double[]> path;  // List of [x, y] waypoints

    public Enemy(Type type, int waveNum, List<double[]> path) {
        super(path.get(0)[0], path.get(0)[1]);
        this.type = type;
        this.path = path;
        this.pathIndex = 1;
        this.reachedEnd = false;

        double scale = 1.0 + (waveNum - 1) * 0.15;  // 15% harder per wave

        switch (type) {
            case BASIC: maxHp = (int)(80  * scale); speed = 80;  reward = 10; points = 10;  break;
            case FAST:  maxHp = (int)(40  * scale); speed = 160; reward = 15; points = 15;  break;
            case TANK:  maxHp = (int)(300 * scale); speed = 45;  reward = 30; points = 30;  break;
            case BOSS:  maxHp = (int)(800 * scale); speed = 35;  reward = 80; points = 100; break;
            default:    maxHp = 80; speed = 80; reward = 10; points = 10;
        }
        this.hp = maxHp;
    }

    @Override
    public void update(double dt) {
        if (reachedEnd || hp <= 0 || pathIndex >= path.size()) {
            if (pathIndex >= path.size()) reachedEnd = true;
            return;
        }

        double[] target = path.get(pathIndex);
        double dx = target[0] - x;
        double dy = target[1] - y;
        double dist = Math.sqrt(dx * dx + dy * dy);
        double step = speed * dt;

        if (step >= dist) {
            x = target[0];
            y = target[1];
            pathIndex++;
            if (pathIndex >= path.size()) reachedEnd = true;
        } else {
            x += (dx / dist) * step;
            y += (dy / dist) * step;
        }
    }

    @Override
    public void takeDamage(int damage) {
        hp = Math.max(0, hp - damage);
    }

    @Override
    public boolean isAlive()  { return hp > 0; }

    @Override
    public int getHp() { return hp; }

    public boolean hasReachedEnd() { return reachedEnd; }
    public int getReward()         { return reward; }
    public int getPoints()         { return points; }
    public Type getType()          { return type; }
    public double getHpPercent()   { return (double) hp / maxHp; }

    @Override
    public String toString() {
        return String.format("Enemy[%s | HP: %d/%d | pos:(%.0f,%.0f) | pathIdx:%d]",
            type, hp, maxHp, x, y, pathIndex);
    }
}

// ================================================================
// TOWER CLASS
// ================================================================

class Tower extends GameObject {

    private final int col;
    private final int row;
    private int level;
    private double range;
    private int damage;
    private double fireRate;        // Shots per second
    private double fireCooldown;
    private Enemy currentTarget;

    public Tower(int col, int row, int tileSize) {
        super(col * tileSize + tileSize / 2.0, row * tileSize + tileSize / 2.0);
        this.col = col;
        this.row = row;
        this.level = 1;
        this.range = 120;
        this.damage = 25;
        this.fireRate = 1.2;
        this.fireCooldown = 0;
        this.currentTarget = null;
    }

    @Override
    public void update(double dt) {
        fireCooldown -= dt;
        // Target acquisition is handled externally (see GameSimulation)
    }

    /**
     * Find the enemy furthest along the path within range.
     * @param enemies List of active enemies
     */
    public void acquireTarget(List<Enemy> enemies) {
        currentTarget = null;
        int bestIndex = -1;

        for (Enemy enemy : enemies) {
            if (!enemy.isAlive() || enemy.hasReachedEnd()) continue;
            double dist = distanceTo(enemy);
            if (dist <= range) {
                // We'd track path progress in a real impl; simulate with position
                bestIndex = 1; // simplified
                currentTarget = enemy;
            }
        }
    }

    /**
     * Attempt to shoot at current target.
     * @return new Projectile if fired, null otherwise
     */
    public Projectile shoot() {
        if (currentTarget != null && fireCooldown <= 0 && currentTarget.isAlive()) {
            fireCooldown = 1.0 / fireRate;
            return new Projectile(x, y, currentTarget, damage);
        }
        return null;
    }

    /** Upgrade tower stats */
    public void upgrade() {
        if (level < 3) {
            level++;
            damage   = (int)(damage   * 1.5);
            range    = range    * 1.2;
            fireRate = fireRate * 1.3;
            System.out.printf("Tower at (%d,%d) upgraded to Level %d!%n", col, row, level);
        }
    }

    public int    getLevel()  { return level; }
    public double getRange()  { return range; }
    public int    getDamage() { return damage; }

    @Override
    public String toString() {
        return String.format("Tower[L%d | col:%d row:%d | dmg:%d rng:%.0f]",
            level, col, row, damage, range);
    }
}

// ================================================================
// PROJECTILE CLASS
// ================================================================

class Projectile extends GameObject {

    private final Enemy target;
    private final int damage;
    private final double speed = 300;
    private boolean hit;
    private boolean expired;
    private double age;

    public Projectile(double startX, double startY, Enemy target, int damage) {
        super(startX, startY);
        this.target  = target;
        this.damage  = damage;
        this.hit     = false;
        this.expired = false;
        this.age     = 0;
    }

    @Override
    public void update(double dt) {
        age += dt;
        if (age > 3.0 || target == null || !target.isAlive()) {
            expired = true;
            return;
        }

        double dx = target.getX() - x;
        double dy = target.getY() - y;
        double dist = Math.sqrt(dx * dx + dy * dy);
        double step = speed * dt;

        if (step >= dist) {
            target.takeDamage(damage);
            hit = true;
        } else {
            x += (dx / dist) * step;
            y += (dy / dist) * step;
        }
    }

    public boolean isHit()     { return hit; }
    public boolean isExpired() { return expired; }
    public boolean isDone()    { return hit || expired; }

    @Override
    public String toString() {
        return String.format("Projectile[dmg:%d pos:(%.0f,%.0f) hit:%b]", damage, x, y, hit);
    }
}

// ================================================================
// WAVE MANAGER CLASS
// ================================================================

class WaveManager {

    private final int waveNum;
    private final List<Enemy> spawnQueue;
    private final List<double[]> path;
    private double timer;
    private boolean done;

    public WaveManager(int waveNum, List<double[]> path) {
        this.waveNum    = waveNum;
        this.path       = path;
        this.spawnQueue = new ArrayList<>();
        this.timer      = 0;
        this.done       = false;
        buildQueue();
    }

    private void buildQueue() {
        int basicCount = 6 + waveNum * 2;
        for (int i = 0; i < basicCount; i++) {
            spawnQueue.add(new Enemy(Enemy.Type.BASIC, waveNum, path));
        }
        if (waveNum >= 2) {
            for (int i = 0; i < waveNum; i++) {
                spawnQueue.add(new Enemy(Enemy.Type.FAST, waveNum, path));
            }
        }
        if (waveNum >= 4) {
            for (int i = 0; i < waveNum / 2; i++) {
                spawnQueue.add(new Enemy(Enemy.Type.TANK, waveNum, path));
            }
        }
        if (waveNum == 10) {
            spawnQueue.add(new Enemy(Enemy.Type.BOSS, waveNum, path));
        }
    }

    public Enemy update(double dt) {
        if (done || spawnQueue.isEmpty()) {
            done = true;
            return null;
        }
        timer += dt;
        if (timer >= 1.0) {
            timer = 0;
            return spawnQueue.remove(0);
        }
        return null;
    }

    public boolean isDone() { return done && spawnQueue.isEmpty(); }
    public int remaining()  { return spawnQueue.size(); }
}

// ================================================================
// GAME STATE CLASS
// ================================================================

class GameState {
    int lives  = 20;
    int gold   = 150;
    int score  = 0;
    int wave   = 1;
    boolean gameOver = false;
    boolean won      = false;

    List<Tower>      towers      = new ArrayList<>();
    List<Enemy>      enemies     = new ArrayList<>();
    List<Projectile> projectiles = new ArrayList<>();

    public void print() {
        System.out.printf("  Lives:%d | Gold:%d | Score:%d | Wave:%d | Enemies:%d | Towers:%d%n",
            lives, gold, score, wave, enemies.size(), towers.size());
    }
}

// ================================================================
// MAIN SIMULATION
// ================================================================

public class TowerDefenseCore {

    static final int TILE = 40;

    public static void main(String[] args) {
        System.out.println("=== Tower Defense — Java Simulation ===\n");

        // Build a simple 5-waypoint path
        List<double[]> path = new ArrayList<>();
        for (int i = 0; i <= 10; i++) path.add(new double[]{ i * TILE + 20, 100 });
        path.add(new double[]{ 10 * TILE + 20, 200 });
        path.add(new double[]{ 10 * TILE + 20, 300 });

        GameState state = new GameState();

        // Place two towers
        state.towers.add(new Tower(5, 3, TILE));
        state.towers.add(new Tower(8, 3, TILE));
        System.out.println("Towers placed:");
        state.towers.forEach(t -> System.out.println("  " + t));

        // Run wave 1
        System.out.println("\nRunning Wave 1 simulation (10 ticks @ 0.5s each)...");
        WaveManager wm = new WaveManager(1, path);
        double dt = 0.5;

        for (int tick = 0; tick < 10; tick++) {
            // Spawn
            Enemy spawned = wm.update(dt);
            if (spawned != null) state.enemies.add(spawned);

            // Update enemies
            List<Enemy> toRemove = new ArrayList<>();
            for (Enemy e : state.enemies) {
                e.update(dt);
                if (!e.isAlive()) {
                    state.gold  += e.getReward();
                    state.score += e.getPoints();
                    toRemove.add(e);
                } else if (e.hasReachedEnd()) {
                    state.lives--;
                    toRemove.add(e);
                }
            }
            state.enemies.removeAll(toRemove);

            // Tower targeting + shooting
            for (Tower tower : state.towers) {
                tower.acquireTarget(state.enemies);
                tower.update(dt);
                Projectile p = tower.shoot();
                if (p != null) state.projectiles.add(p);
            }

            // Update projectiles
            List<Projectile> doneProj = new ArrayList<>();
            for (Projectile p : state.projectiles) {
                p.update(dt);
                if (p.isDone()) doneProj.add(p);
            }
            state.projectiles.removeAll(doneProj);

            System.out.printf("Tick %2d: ", tick + 1);
            state.print();
        }

        System.out.println("\nSimulation complete!");
    }
}