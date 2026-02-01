// Void Survivors - A space survival game
// Built with Phaser 3
// Yeah, I know the code could be more modular, but sometimes you just gotta ship it

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#000011',
    physics: {
        default: 'arcade',
        arcade: {
            debug: false,
            gravity: { y: 0 }
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

// Game state variables
let player;
let enemies;
let bullets;
let particles;
let powerups;
let score = 0;
let wave = 1;
let enemiesKilled = 0;
let combo = 0;
let comboTimer = 0;
let gameOver = false;
let scoreText;
let waveText;
let comboText;
let gameOverText;
let cursors;
let fireRate = 250;
let lastFired = 0;
let playerSpeed = 250;
let maxHealth = 3;
let currentHealth = 3;
let healthBar;
let enemySpawnRate = 2000;
let lastEnemySpawn = 0;
let spawnsThisWave = 0;
let maxSpawnsPerWave = 10;
let bgStars = [];

function preload() {
    // We're drawing everything with graphics instead of loading images
    // Keeps it simple and loads instantly
}

function create() {
    // Create starfield background
    createStarfield(this);

    // Player setup
    createPlayer(this);

    // Groups for game objects
    enemies = this.physics.add.group();
    bullets = this.physics.add.group();
    powerups = this.physics.add.group();

    // Collision detection
    this.physics.add.overlap(bullets, enemies, hitEnemy, null, this);
    this.physics.add.overlap(player, enemies, hitPlayer, null, this);
    this.physics.add.overlap(player, powerups, collectPowerup, null, this);

    // UI elements
    createUI(this);

    // Input
    cursors = this.input.keyboard.createCursorKeys();

    // Make player follow mouse
    this.input.on('pointermove', function (pointer) {
        if (!gameOver && player) {
            player.targetX = pointer.x;
            player.targetY = pointer.y;
        }
    });
}

function createStarfield(scene) {
    // Create a bunch of stars in the background
    for (let i = 0; i < 100; i++) {
        let star = scene.add.circle(
            Phaser.Math.Between(0, 800),
            Phaser.Math.Between(0, 600),
            Phaser.Math.Between(1, 3),
            0xffffff,
            Phaser.Math.FloatBetween(0.3, 0.9)
        );
        star.twinkleSpeed = Phaser.Math.FloatBetween(0.001, 0.003);
        star.twinkleDirection = Math.random() > 0.5 ? 1 : -1;
        bgStars.push(star);
    }
}

function createPlayer(scene) {
    // Draw a triangle for the player ship
    let graphics = scene.add.graphics();
    graphics.fillStyle(0x00ffff, 1);
    graphics.fillTriangle(0, -15, -10, 10, 10, 10);
    graphics.generateTexture('player', 20, 25);
    graphics.destroy();

    // Create glow effect for player
    let glowGraphics = scene.add.graphics();
    glowGraphics.fillStyle(0x00ffff, 0.3);
    glowGraphics.fillCircle(10, 12, 20);
    glowGraphics.generateTexture('playerGlow', 40, 40);
    glowGraphics.destroy();

    // Create bullet texture
    let bulletGraphics = scene.add.graphics();
    bulletGraphics.fillStyle(0xffff00, 1);
    bulletGraphics.fillCircle(3, 3, 3);
    bulletGraphics.generateTexture('bullet', 6, 6);
    bulletGraphics.destroy();

    // Create enemy texture
    let enemyGraphics = scene.add.graphics();
    enemyGraphics.fillStyle(0xff0066, 1);
    enemyGraphics.fillRect(0, 0, 16, 16);
    enemyGraphics.generateTexture('enemy', 16, 16);
    enemyGraphics.destroy();

    // Create particle texture
    let particleGraphics = scene.add.graphics();
    particleGraphics.fillStyle(0xffffff, 1);
    particleGraphics.fillCircle(4, 4, 4);
    particleGraphics.generateTexture('particle', 8, 8);
    particleGraphics.destroy();

    // Create powerup texture
    let powerupGraphics = scene.add.graphics();
    powerupGraphics.lineStyle(2, 0x00ff00);
    powerupGraphics.strokeRect(2, 2, 12, 12);
    powerupGraphics.fillStyle(0x00ff00, 0.5);
    powerupGraphics.fillRect(2, 2, 12, 12);
    powerupGraphics.generateTexture('powerup', 16, 16);
    powerupGraphics.destroy();

    // Actually create the player sprite
    player = scene.physics.add.sprite(400, 300, 'player');
    player.setCollideWorldBounds(true);
    player.targetX = 400;
    player.targetY = 300;

    // Add glow behind player
    player.glow = scene.add.sprite(400, 300, 'playerGlow');
    player.glow.setAlpha(0.5);
    player.glow.setDepth(-1);
}

function createUI(scene) {
    scoreText = scene.add.text(16, 16, 'Score: 0', {
        fontSize: '20px',
        fill: '#00ffff',
        fontFamily: 'Courier New'
    });

    waveText = scene.add.text(16, 46, 'Wave: 1', {
        fontSize: '20px',
        fill: '#ff00ff',
        fontFamily: 'Courier New'
    });

    comboText = scene.add.text(400, 16, '', {
        fontSize: '24px',
        fill: '#ffff00',
        fontFamily: 'Courier New'
    }).setOrigin(0.5, 0);

    // Health bar
    healthBar = scene.add.graphics();
    updateHealthBar();
}

function updateHealthBar() {
    if (!healthBar) return;

    healthBar.clear();

    // Background
    healthBar.fillStyle(0x333333, 1);
    healthBar.fillRect(16, 76, 100, 20);

    // Health
    let healthPercent = currentHealth / maxHealth;
    let color = healthPercent > 0.5 ? 0x00ff00 : (healthPercent > 0.25 ? 0xffff00 : 0xff0000);
    healthBar.fillStyle(color, 1);
    healthBar.fillRect(16, 76, 100 * healthPercent, 20);

    // Border
    healthBar.lineStyle(2, 0xffffff, 1);
    healthBar.strokeRect(16, 76, 100, 20);
}

function update(time, delta) {
    if (gameOver) return;

    // Update stars
    for (let star of bgStars) {
        star.alpha += star.twinkleSpeed * star.twinkleDirection;
        if (star.alpha >= 0.9 || star.alpha <= 0.3) {
            star.twinkleDirection *= -1;
        }
    }

    // Player movement - smooth following of mouse
    if (player) {
        let dx = player.targetX - player.x;
        let dy = player.targetY - player.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 5) {
            let speed = Math.min(playerSpeed * (delta / 1000), distance);
            player.x += (dx / distance) * speed;
            player.y += (dy / distance) * speed;
        }

        if (player.glow) {
            player.glow.x = player.x;
            player.glow.y = player.y;
        }
    }

    // Auto-fire bullets
    if (time > lastFired + fireRate && player) {
        fireBullet(this, player.x, player.y - 15);
        lastFired = time;
    }

    // Spawn enemies
    if (time > lastEnemySpawn + enemySpawnRate && spawnsThisWave < maxSpawnsPerWave) {
        spawnEnemy(this);
        lastEnemySpawn = time;
        spawnsThisWave++;
    }

    // Check if wave is complete
    if (spawnsThisWave >= maxSpawnsPerWave && enemies.countActive() === 0) {
        nextWave(this);
    }

    // Update combo timer
    if (combo > 0) {
        comboTimer -= delta;
        if (comboTimer <= 0) {
            combo = 0;
            comboText.setText('');
        }
    }

    // Clean up bullets that are off screen
    bullets.children.entries.forEach(bullet => {
        if (bullet.y < -10) {
            bullet.destroy();
        }
    });

    // Make enemies home towards player slightly
    enemies.children.entries.forEach(enemy => {
        if (enemy && player) {
            let dx = player.x - enemy.x;
            let dy = player.y - enemy.y;
            let angle = Math.atan2(dy, dx);
            enemy.setVelocityX(Math.cos(angle) * enemy.speed * 0.3);
            enemy.setVelocityY(Math.sin(angle) * enemy.speed * 0.3 + enemy.speed);
        }
    });
}

function fireBullet(scene, x, y) {
    let bullet = bullets.create(x, y, 'bullet');
    bullet.setVelocityY(-400);

    // Add some glow to the bullet
    scene.tweens.add({
        targets: bullet,
        scale: { from: 1, to: 1.5 },
        alpha: { from: 1, to: 0.6 },
        yoyo: true,
        duration: 100,
        repeat: -1
    });
}

function spawnEnemy(scene) {
    let x = Phaser.Math.Between(50, 750);
    let enemy = enemies.create(x, -20, 'enemy');

    // Enemy properties scale with wave
    enemy.speed = 50 + (wave * 5);
    enemy.setVelocityY(enemy.speed);
    enemy.health = 1 + Math.floor(wave / 3);
    enemy.maxHealth = enemy.health;

    // Add some rotation for visual flair
    scene.tweens.add({
        targets: enemy,
        angle: 360,
        duration: 2000,
        repeat: -1
    });

    // Pulsing effect
    scene.tweens.add({
        targets: enemy,
        scaleX: 1.2,
        scaleY: 1.2,
        yoyo: true,
        duration: 500,
        repeat: -1
    });
}

function hitEnemy(bullet, enemy) {
    bullet.destroy();

    enemy.health--;

    // Flash the enemy when hit
    this.tweens.add({
        targets: enemy,
        alpha: 0.3,
        duration: 50,
        yoyo: true
    });

    if (enemy.health <= 0) {
        // Create explosion effect
        createExplosion(this, enemy.x, enemy.y, 0xff0066);

        enemy.destroy();

        // Combo system
        combo++;
        comboTimer = 2000;

        let points = 10 * combo;
        score += points;
        scoreText.setText('Score: ' + score);

        if (combo > 1) {
            comboText.setText('COMBO x' + combo);
            comboText.setScale(1.5);
            this.tweens.add({
                targets: comboText,
                scale: 1,
                duration: 200
            });
        }

        enemiesKilled++;

        // Chance to spawn powerup
        if (Math.random() < 0.15) {
            spawnPowerup(this, enemy.x, enemy.y);
        }
    }
}

function hitPlayer(player, enemy) {
    // Don't hit player multiple times from same enemy
    if (enemy.hasDamaged) return;
    enemy.hasDamaged = true;

    enemy.destroy();

    currentHealth--;
    updateHealthBar();

    // Screen shake
    this.cameras.main.shake(200, 0.01);

    // Flash player
    this.tweens.add({
        targets: player,
        alpha: 0.3,
        duration: 100,
        yoyo: true,
        repeat: 3
    });

    if (currentHealth <= 0) {
        endGame(this);
    }
}

function spawnPowerup(scene, x, y) {
    let powerup = powerups.create(x, y, 'powerup');
    powerup.setVelocityY(100);

    // Determine powerup type randomly
    let types = ['health', 'firerate', 'speed'];
    powerup.powerupType = types[Math.floor(Math.random() * types.length)];

    // Visual effects
    scene.tweens.add({
        targets: powerup,
        angle: 360,
        duration: 1000,
        repeat: -1
    });

    scene.tweens.add({
        targets: powerup,
        scale: { from: 1, to: 1.3 },
        yoyo: true,
        duration: 300,
        repeat: -1
    });
}

function collectPowerup(player, powerup) {
    createExplosion(this, powerup.x, powerup.y, 0x00ff00);

    switch (powerup.powerupType) {
        case 'health':
            if (currentHealth < maxHealth) {
                currentHealth++;
                updateHealthBar();
            }
            break;
        case 'firerate':
            fireRate = Math.max(100, fireRate - 20);
            break;
        case 'speed':
            playerSpeed = Math.min(400, playerSpeed + 30);
            break;
    }

    powerup.destroy();

    // Show powerup text
    let text = this.add.text(powerup.x, powerup.y, powerup.powerupType.toUpperCase(), {
        fontSize: '16px',
        fill: '#00ff00',
        fontFamily: 'Courier New'
    }).setOrigin(0.5);

    this.tweens.add({
        targets: text,
        y: text.y - 50,
        alpha: 0,
        duration: 1000,
        onComplete: () => text.destroy()
    });
}

function createExplosion(scene, x, y, color) {
    // Particle explosion
    let emitter = scene.add.particles(x, y, 'particle', {
        speed: { min: 100, max: 300 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.5, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 400,
        blendMode: 'ADD',
        quantity: 20,
        tint: color
    });

    // Clean up after animation
    scene.time.delayedCall(500, () => {
        emitter.destroy();
    });
}

function nextWave(scene) {
    wave++;
    spawnsThisWave = 0;

    // Increase difficulty
    maxSpawnsPerWave += 3;
    enemySpawnRate = Math.max(500, enemySpawnRate - 100);

    waveText.setText('Wave: ' + wave);

    // Show wave complete text
    let waveComplete = scene.add.text(400, 300, 'WAVE ' + (wave - 1) + ' COMPLETE', {
        fontSize: '32px',
        fill: '#ff00ff',
        fontFamily: 'Courier New'
    }).setOrigin(0.5);

    scene.tweens.add({
        targets: waveComplete,
        scale: { from: 0, to: 1.5 },
        alpha: { from: 1, to: 0 },
        duration: 1500,
        onComplete: () => waveComplete.destroy()
    });

    // Heal player a bit
    currentHealth = Math.min(maxHealth, currentHealth + 1);
    updateHealthBar();
}

function endGame(scene) {
    gameOver = true;

    // Destroy player
    if (player) {
        createExplosion(scene, player.x, player.y, 0x00ffff);
        player.destroy();
        if (player.glow) player.glow.destroy();
    }

    // Stop all enemies
    enemies.children.entries.forEach(enemy => {
        scene.tweens.add({
            targets: enemy,
            alpha: 0,
            duration: 1000,
            onComplete: () => enemy.destroy()
        });
    });

    // Game over text
    gameOverText = scene.add.text(400, 250, 'GAME OVER', {
        fontSize: '48px',
        fill: '#ff0000',
        fontFamily: 'Courier New'
    }).setOrigin(0.5);

    let finalScore = scene.add.text(400, 310, 'Final Score: ' + score, {
        fontSize: '28px',
        fill: '#ffffff',
        fontFamily: 'Courier New'
    }).setOrigin(0.5);

    let waveReached = scene.add.text(400, 350, 'Wave Reached: ' + wave, {
        fontSize: '24px',
        fill: '#ffff00',
        fontFamily: 'Courier New'
    }).setOrigin(0.5);

    let restartText = scene.add.text(400, 400, 'Click to Restart', {
        fontSize: '20px',
        fill: '#00ffff',
        fontFamily: 'Courier New'
    }).setOrigin(0.5);

    // Pulsing restart text
    scene.tweens.add({
        targets: restartText,
        alpha: 0.3,
        yoyo: true,
        duration: 500,
        repeat: -1
    });

    // Restart on click
    scene.input.once('pointerdown', () => {
        location.reload();
    });
}
