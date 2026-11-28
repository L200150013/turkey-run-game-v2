// shots.js — deterministic screenshot scenes. The game reads ?shot= from
// the URL and stages one exact frame, so each screenshot proves one part
// of the game: title, chase, search, escape. Nothing here runs during
// normal play.

function readShotParam() {
  var params = new URLSearchParams(window.location.search);
  return params.get("shot");
}

function buildShotScene(game, shot) {
  var cfg = GOBBLE_CONFIG;
  var world = game.world;
  var turkey = game.turkey;
  var farmer = game.farmer;
  world.elapsed = 12.4; // fixed clock so every render matches

  if (shot === "title") {
    game.state = "title";
    return;
  }

  if (shot === "chase") {
    // Stage 2, mid-run: the farmer is close behind, a beam and a snare
    // wait ahead, and the farmhand blocks the choke point further on.
    game.state = "playing";
    game.stageIndex = 1;
    world.distanceM = 920;
    game.score = 1240;
    turkey.lives = 2;
    turkey.stamina = 55;
    turkey.y = cfg.groundY - cfg.turkey.height;
    turkey.onGround = true;
    turkey.runPhase = 2.1;
    farmer.gap = 150;
    farmer.state = "chase";
    farmer.bubble = "!";
    farmer.bubbleTimer = 5;
    world.obstacles = [
      { kind: "beam", x: 560, y: cfg.groundY - 82, w: 64, h: 34, state: "idle", timer: 0, hit: false },
      { kind: "snare", x: 700, y: cfg.groundY - 14, w: 46, h: 14, state: "idle", timer: 0, hit: false, armed: true },
      { kind: "bale", x: 830, y: cfg.groundY - 54, w: 50, h: 54, state: "idle", timer: 0, hit: false }
    ];
    world.pickups = [
      { kind: "corn", x: 420, y: cfg.groundY - 96, taken: false },
      { kind: "corn", x: 466, y: cfg.groundY - 122, taken: false },
      { kind: "golden", x: 512, y: cfg.groundY - 122, taken: false }
    ];
    world.haystacks = [];
    world.farmhands = [
      { x: 880, w: 44, h: 96, state: "alert", timer: 1.2, alertTime: 3, distractedTime: 2.5, passed: false, atM: 1550 }
    ];
    return;
  }

  if (shot === "search") {
    // Stage 2: the turkey hides in a haystack while the farmer wanders
    // past it, "?" over his head, the threat meter fallen.
    game.state = "playing";
    game.stageIndex = 1;
    world.distanceM = 1010;
    game.score = 1480;
    turkey.lives = 3;
    turkey.stamina = 80;
    turkey.hidden = true;
    turkey.hideTimer = 2.5;
    turkey.y = cfg.groundY - cfg.turkey.height;
    turkey.onGround = true;
    farmer.gap = 130; // close enough to be seen wandering by the haystack
    farmer.state = "search";
    farmer.searchTimer = 3.5;
    farmer.bubble = "?";
    farmer.bubbleTimer = 5;
    world.obstacles = [];
    world.pickups = [
      { kind: "corn", x: 700, y: cfg.groundY - 96, taken: false },
      { kind: "corn", x: 746, y: cfg.groundY - 96, taken: false }
    ];
    world.haystacks = [
      { x: 220, w: 74, h: 66, state: "ok", timer: 0 }
    ];
    world.farmhands = [];
    return;
  }

  if (shot === "escaped") {
    // The win screen at the forest gate: score, distance, restart hint.
    game.state = "escaped";
    game.stageIndex = 2;
    world.distanceM = 2400;
    game.score = 4680;
    game.best = 4680;
    turkey.lives = 1;
    return;
  }

  if (shot === "caught") {
    game.state = "caught";
    game.stageIndex = 2;
    world.distanceM = 1870;
    game.score = 2310;
    turkey.lives = 0;
    return;
  }
}

function renderShotScene(ctx, game, shot) {
  buildShotScene(game, shot);
  // A hidden turkey still shows as a faint shape inside the haystack.
  if (shot === "search") {
    drawGame(ctx, game);
    var turkey = game.turkey;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(turkey.x + 8, GOBBLE_CONFIG.groundY - 30, 18, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  drawGame(ctx, game);
}
