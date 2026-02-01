# Void Survivors

A fast-paced space survival game where you pilot a ship through endless waves of enemies.

## How to Play

Just open index.html in your browser. That's it. No build process, no dependencies to install.

Move your mouse around the screen and your ship will follow. Your ship fires automatically. Survive as long as you can.

## Controls

- Mouse movement: Control your ship
- That's literally it

## Game Mechanics

The game has several systems working together:

Wave System: Each wave spawns more enemies than the last. When you clear a wave, you get a small health boost and things get harder.

Combo System: Kill enemies quickly in succession to build your combo multiplier. Higher combos mean more points per kill. Miss a kill for 2 seconds and your combo resets.

Powerups: Sometimes enemies drop powerups when destroyed. There are three types:
- Health: Restores one health point
- Fire Rate: Makes you shoot faster
- Speed: Makes you move faster

Health: You start with 3 health. Take 3 hits and it's game over.

## Technical Details

Built with Phaser 3. All graphics are procedurally generated so the game loads instantly. No image files needed.

The enemy AI uses basic homing behavior - they drift towards your position while moving down the screen. Later waves make them faster and tougher.

Screen shake, particle effects, and tweening make it feel punchy when you hit stuff.

## Why This Game Works

The core loop is simple: dodge, shoot, survive. But the combo system rewards aggressive play, while the health system punishes mistakes. You're constantly making risk/reward decisions about whether to chase a powerup or play it safe.

The difficulty curve ramps smoothly. Wave 1 is easy. Wave 10 is intense. Wave 20+ is basically impossible but feels achievable.

No random BS deaths. If you die, it's because you made a mistake. That's good game design.

## Development Notes

This was built without any external assets or build tools. Just pure HTML, JavaScript, and Phaser loaded from CDN. You can literally just double-click index.html and play.

The code isn't over-engineered. It's a single file with clear functions. Easy to read, easy to modify.

Some fun details:
- Stars in the background twinkle at different rates
- Enemies pulse and rotate as they move
- Player has a glow effect
- Bullets pulse
- Everything has particle explosions
- Screen shakes on damage
- Combo text pops when you chain kills

## Performance

Runs at 60fps even with lots of enemies and particles on screen. Phaser handles the heavy lifting.

## Browser Support

Works in any modern browser. Chrome, Firefox, Safari, Edge  all good.

## License

Do whatever you want with this. Make it better. Make it worse. Sell it. Give it away. I don't care.
