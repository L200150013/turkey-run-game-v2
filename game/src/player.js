// player.js — the turkey: running, jumping, sliding, hiding, sprinting.
// Physics live here; collisions and scoring live in main.js.

function createTurkey() {
  var cfg = GOBBLE_CONFIG.turkey;
  return {
    x: cfg.x,
    y: GOBBLE_CONFIG.groundY - cfg.height,
    vy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    hidden: false,
    hideTimer: 0,
    hiddenHay: null,
    sprinting: false,
    stamina: 100,
    sprintLock: 0,      // seconds of forced rest after stamina empties
    invincible: 0,      // seconds of flashing safety left
    rooted: 0,          // seconds stuck in a snare
    lives: cfg.lives,
    runPhase: 0,
    facing: 1
  };
}

function turkeyHeight(turkey) {
  return turkey.sliding ? GOBBLE_CONFIG.turkey.slideHeight : GOBBLE_CONFIG.turkey.height;
}

function turkeySpeed(turkey) {
  var cfg = GOBBLE_CONFIG.turkey;
  if (turkey.rooted > 0 || turkey.hidden) return 0;
  if (turkey.sprinting) return cfg.sprintSpeed;
  return cfg.baseSpeed;
}

function updateTurkey(turkey, dt) {
  var cfg = GOBBLE_CONFIG.turkey;
  var ground = GOBBLE_CONFIG.groundY;

  if (turkey.invincible > 0) turkey.invincible -= dt;
  if (turkey.rooted > 0) turkey.rooted -= dt;
  if (turkey.sprintLock > 0) turkey.sprintLock -= dt;

  // Sprint: SHIFT while there is stamina and no lock. It drains fast.
  var wantSprint = GobbleInput.isHeld("sprint") && turkey.stamina > 0 && turkey.sprintLock <= 0;
  turkey.sprinting = wantSprint && turkey.onGround && !turkey.hidden && turkey.rooted <= 0;
  if (turkey.sprinting) {
    turkey.stamina -= cfg.sprintDrain * dt;
    if (turkey.stamina <= 0) {
      turkey.stamina = 0;
      turkey.sprintLock = cfg.sprintCooldown;
      turkey.sprinting = false;
    }
  } else {
    turkey.stamina = Math.min(100, turkey.stamina + cfg.sprintRegen * dt);
  }

  // Jump: SPACE or click, only from the ground, never while hidden.
  if (GobbleInput.wasPressed("jump") && turkey.onGround && !turkey.hidden && turkey.rooted <= 0) {
    turkey.vy = cfg.jumpVelocity;
    turkey.onGround = false;
    turkey.sliding = false;
    GobbleAudio.jump();
  }

  // Slide: S or Down. On the ground it ducks under beams; near a haystack
  // it hides instead, and the farmer starts searching.
  if (GobbleInput.isHeld("slide") && turkey.onGround && !turkey.hidden) {
    if (!turkey.sliding) GobbleAudio.slide();
    turkey.sliding = true;
    turkey.slideTimer = cfg.slideTime;
  }
  if (turkey.sliding) {
    turkey.slideTimer -= dt;
    if (turkey.slideTimer <= 0 || !GobbleInput.isHeld("slide")) turkey.sliding = false;
  }

  // Hiding: the main loop sets turkey.hidden when the turkey slides into
  // a haystack. While hidden the timer runs down, then the turkey pops out.
  if (turkey.hidden) {
    turkey.hideTimer -= dt;
    if (turkey.hideTimer <= 0) {
      turkey.hidden = false;
      turkey.hiddenHay = null;
    }
  }

  // Gravity and landing.
  if (!turkey.onGround) {
    turkey.vy += cfg.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= ground - turkeyHeight(turkey)) {
      turkey.y = ground - turkeyHeight(turkey);
      turkey.vy = 0;
      turkey.onGround = true;
    }
  } else {
    turkey.y = ground - turkeyHeight(turkey);
  }

  turkey.runPhase += dt * (turkey.sprinting ? 16 : 10);
}

function hurtTurkey(turkey, cause) {
  // One hit costs a life, a burst of fear-speed for the farmer, and a
  // short flash of invincibility so hits never stack in one frame.
  if (turkey.invincible > 0) return false;
  turkey.lives -= 1;
  turkey.invincible = GOBBLE_CONFIG.turkey.invincibleTime;
  turkey.hidden = false;
  turkey.hiddenHay = null;
  if (cause === "snare") turkey.rooted = GOBBLE_CONFIG.hazards.snareRoot;
  GobbleAudio.hit();
  return true;
}
