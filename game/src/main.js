// main.js — the game loop: states, collisions, scoring, the farmer's
// pressure, and the win/lose conditions. Everything else is a helper.

var GobbleGame = (function buildGame() {
  var canvas = null;
  var ctx = null;
  var game = null;
  var lastTime = 0;
  var shotMode = null;

  function newGame(seed) {
    var world = createWorld(seed);
    return {
      state: "title", // "title" | "playing" | "paused" | "caught" | "escaped"
      world: world,
      turkey: createTurkey(),
      farmer: createFarmer(),
      score: 0,
      best: 0,
      stageIndex: 0,
      muted: false,
      distanceScore: 0
    };
  }

  function startRun() {
    var seed = (Date.now() % 2147483647) || 7;
    game = newGame(seed);
    game.state = "playing";
    GobbleAudio.unlock();
    GobbleAudio.gobble();
  }

  function restartRun() {
    startRun();
  }

  function turkeyBox(turkey) {
    return {
      x: turkey.x - 22,
      y: turkey.y,
      w: 44,
      h: turkeyHeight(turkey)
    };
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function obstacleBox(o) {
    if (o.kind === "oven") {
      if (o.state === "burst") return { x: o.x - 6, y: o.y - 120, w: o.w + 12, h: o.h + 120 };
      return { x: o.x, y: o.y, w: o.w, h: o.h };
    }
    if (o.kind === "knife" && o.state === "fly") return { x: o.x - 14, y: o.y - 5, w: 30, h: 10 };
    if (o.kind === "thrown") return { x: o.x - 15, y: o.y - 7, w: 30, h: 14 };
    if (o.kind === "beam") return { x: o.x, y: o.y, w: o.w, h: o.h };
    return { x: o.x, y: o.y, w: o.w, h: o.h };
  }

  function checkCollisions() {
    var turkey = game.turkey;
    var world = game.world;
    var tBox = turkeyBox(turkey);
    if (turkey.hidden || turkey.invincible > 0) return;

    // Solid obstacles: fences, bales, pumpkins, beams, snares, ovens, pans.
    world.obstacles.forEach(function (o) {
      if (o.hit) return;
      if (o.kind === "knife" && o.state !== "fly") return;
      if (o.kind === "snare" && !o.armed) return;
      if (o.kind === "oven" && o.state === "idle") {
        // The cold oven is still a wall to jump over.
      }
      if (boxesOverlap(tBox, obstacleBox(o))) {
        if (o.kind === "beam") {
          // A standing turkey clips the beam; a sliding one passes under.
          if (!turkey.sliding) hitObstacle(o, "beam");
        } else if (o.kind === "snare") {
          o.armed = false;
          o.hit = true;
          hurtTurkey(turkey, "snare");
          GobbleAudio.snare();
        } else {
          hitObstacle(o, o.kind);
        }
      }
    });

    // Farmhands: touching one while he is alert is a catch — unless the
    // turkey jumps clean over his head, which counts as slipping past.
    world.farmhands.forEach(function (fh) {
      if (fh.passed) return;
      var jumpedOver = turkey.y + turkeyHeight(turkey) <= GOBBLE_CONFIG.groundY - fh.h + 6;
      if (turkey.x + 22 > fh.x - 10 && turkey.x - 22 < fh.x + fh.w + 10) {
        if (jumpedOver) {
          fh.passed = true; // cleared his head — nice jump
        } else if (fh.state === "alert") {
          fh.passed = true;
          caughtByFarmer("farmhand");
        } else {
          fh.passed = true; // slipped past while he looked at his phone
        }
      }
    });

    // Pickups: corn is worth points, golden corn also slows the farmer.
    world.pickups.forEach(function (p) {
      if (p.taken) return;
      if (Math.abs(p.x - turkey.x) < 34 && Math.abs(p.y - (turkey.y + 14)) < 44) {
        p.taken = true;
        if (p.kind === "golden") {
          game.score += GOBBLE_CONFIG.scoring.goldenCorn;
          game.farmer.gap = Math.min(900, game.farmer.gap + 150);
          GobbleAudio.golden();
        } else {
          game.score += GOBBLE_CONFIG.scoring.corn;
          GobbleAudio.pickup();
        }
      }
    });
  }

  function hitObstacle(o, kind) {
    o.hit = true;
    var caught = hurtTurkey(game.turkey, kind);
    if (caught) {
      game.farmer.gap = Math.max(120, game.farmer.gap - 120);
      game.farmer.bubble = "!";
      game.farmer.bubbleTimer = 1;
      if (game.turkey.lives <= 0) endRun(false);
    }
  }

  function caughtByFarmer(cause) {
    var caught = hurtTurkey(game.turkey, cause);
    if (caught) {
      game.farmer.gap = GOBBLE_CONFIG.farmer.resetGap;
      if (game.turkey.lives <= 0) endRun(false);
    }
  }

  function endRun(escaped) {
    game.state = escaped ? "escaped" : "caught";
    game.best = Math.max(game.best, game.score);
    if (escaped) GobbleAudio.escape();
    else GobbleAudio.caught();
    GobbleAudio.stopMusic();
  }

  function tryHide() {
    // Sliding into a haystack hides the turkey and starts a search.
    var turkey = game.turkey;
    var world = game.world;
    if (turkey.hidden || !turkey.onGround) return;
    for (var i = 0; i < world.haystacks.length; i++) {
      var h = world.haystacks[i];
      if (h.state !== "ok") continue;
      if (Math.abs(h.x - turkey.x) < h.w / 2 + 20) {
        turkey.hidden = true;
        turkey.hideTimer = GOBBLE_CONFIG.turkey.hideTime;
        turkey.hiddenHay = h;
        turkey.sliding = false;
        startSearch(game.farmer);
        return;
      }
    }
  }

  function updatePlaying(dt) {
    var turkey = game.turkey;
    var farmer = game.farmer;
    var world = game.world;
    var cfg = GOBBLE_CONFIG;

    // Slide-to-hide: holding slide next to a haystack hides the turkey.
    if (GobbleInput.isHeld("slide") && turkey.onGround && !turkey.hidden) tryHide();

    updateTurkey(turkey, dt);
    var speed = turkeySpeed(turkey);
    var scrollPx = speed * dt;
    world.distanceM += scrollPx / cfg.pxPerMetre;

    // Distance points, one per ten metres.
    var distScore = Math.floor(world.distanceM / 10) * cfg.scoring.perTenMetres;
    if (distScore > game.distanceScore) {
      game.score += distScore - game.distanceScore;
      game.distanceScore = distScore;
    }

    updateWorld(world, dt, scrollPx);
    updateFarmer(farmer, speed, game.stageIndex, dt, world);
    world.farmhands.forEach(function (fh) { updateFarmhand(fh, dt); });

    // Stage changes pay a bonus the first time each one is reached.
    var stageNow = stageAtDistance(world.distanceM);
    if (stageNow > game.stageIndex) {
      game.stageIndex = stageNow;
      game.score += cfg.scoring.stageBonus;
      GobbleAudio.gobble();
    }

    // A haystack kicked apart exposes the turkey mid-search.
    if (turkey.hidden && turkey.hiddenHay && turkey.hiddenHay.state === "gone") {
      turkey.hidden = false;
      turkey.hiddenHay = null;
      endSearchCaught(farmer);
    }

    // The farmer catches the turkey when the gap closes to nothing.
    if (farmer.gap <= cfg.farmer.catchGap && farmer.state === "chase") {
      caughtByFarmer("farmer");
    }

    checkCollisions();

    // The forest gate: 2400 m means the turkey got away.
    if (world.distanceM >= cfg.totalDistanceM) {
      game.score += cfg.scoring.escapeBonus;
      endRun(true);
    }
  }

  function update(dt) {
    if (GobbleInput.wasPressed("mute")) {
      game.muted = !game.muted;
      GobbleAudio.setMuted(game.muted);
    }
    if (game.state === "title") {
      if (GobbleInput.wasPressed("jump") || GobbleInput.wasPressed("start") || GobbleInput.clickQueued()) {
        startRun();
      }
      return;
    }
    if (game.state === "paused") {
      if (GobbleInput.wasPressed("pause") || GobbleInput.wasPressed("jump")) game.state = "playing";
      return;
    }
    if (game.state === "caught" || game.state === "escaped") {
      if (GobbleInput.wasPressed("restart") || GobbleInput.wasPressed("jump")) restartRun();
      return;
    }
    if (GobbleInput.wasPressed("pause")) {
      game.state = "paused";
      return;
    }
    if (GobbleInput.wasPressed("restart")) {
      restartRun();
      return;
    }
    updatePlaying(dt);
  }

  function frame(time) {
    var dt = Math.min(0.05, (time - lastTime) / 1000 || 0.016);
    lastTime = time;
    if (!shotMode) {
      update(dt);
      drawGame(ctx, game);
    }
    GobbleInput.endFrame();
    if (!shotMode) requestAnimationFrame(frame);
  }

  function init() {
    canvas = document.getElementById("game");
    ctx = canvas.getContext("2d");
    shotMode = readShotParam();
    var seed = shotMode ? 20261128 : ((Date.now() % 2147483647) || 7);
    game = newGame(seed);
    if (shotMode) {
      renderShotScene(ctx, game, shotMode);
      return;
    }
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }

  return { init: init };
})();

window.addEventListener("load", function onLoad() {
  GobbleGame.init();
});
