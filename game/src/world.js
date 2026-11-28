// world.js — the scrolling world: stages, obstacle patterns, pickups,
// haystacks and the farmhand who blocks the path at choke points.
// Everything spawns from a seeded RNG so a fixed seed replays one world.

function stageAtDistance(distanceM) {
  var stages = GOBBLE_CONFIG.stages;
  for (var i = stages.length - 1; i >= 0; i--) {
    if (distanceM >= stages[i].fromM) return i;
  }
  return 0;
}

function createWorld(seed) {
  return {
    seed: seed,
    rng: makeSeededRandom(seed),
    distanceM: 0,
    obstacles: [],   // fences, bales, pumpkins, beams, snares, ovens, knives, hot pans
    pickups: [],     // corn and golden corn
    haystacks: [],   // hiding spots
    farmhands: [],   // corner blockers at choke points
    spawnInM: 60,   // metres until the next pattern spawns
    chokesSpawned: {},
    elapsed: 0
  };
}

function worldGroundY() {
  return GOBBLE_CONFIG.groundY;
}

function spawnPattern(world, stageIndex) {
  var rng = world.rng;
  var x = GOBBLE_CONFIG.canvasWidth + 80;
  var roll = rng();
  var kind;
  if (stageIndex === 0) {
    kind = roll < 0.3 ? "fence" : roll < 0.55 ? "bale" : roll < 0.8 ? "pumpkin" : "cornline";
  } else if (stageIndex === 1) {
    kind = roll < 0.28 ? "beam" : roll < 0.5 ? "snare" : roll < 0.68 ? "haystack" : roll < 0.86 ? "bale" : "cornline";
  } else {
    kind = roll < 0.3 ? "oven" : roll < 0.52 ? "knife" : roll < 0.72 ? "hotpan" : roll < 0.88 ? "beam" : "cornline";
  }
  if (kind === "cornline") {
    spawnCornLine(world, x);
    if (rng() < 0.18) spawnGoldenCorn(world, x + 260);
    return;
  }
  if (kind === "haystack") {
    world.haystacks.push({ x: x, w: 74, h: 66, state: "ok", timer: 0 });
    if (rng() < 0.5) spawnCornLine(world, x + 180);
    return;
  }
  world.obstacles.push(makeObstacle(kind, x, rng));
}

function makeObstacle(kind, x, rng) {
  var ground = GOBBLE_CONFIG.groundY;
  var base = { kind: kind, x: x, state: "idle", timer: rangeRandom(rng, 0, 1.5), hit: false };
  if (kind === "fence") { base.w = 26; base.h = 48; base.y = ground - 48; }
  if (kind === "bale") { base.w = 50; base.h = 54; base.y = ground - 54; }
  if (kind === "pumpkin") { base.w = 42; base.h = 40; base.y = ground - 40; base.vx = GOBBLE_CONFIG.hazards.pumpkinSpeed; }
  if (kind === "beam") { base.w = 64; base.h = 34; base.y = ground - 82; } // slide under it
  if (kind === "snare") { base.w = 46; base.h = 14; base.y = ground - 14; base.armed = true; }
  if (kind === "oven") { base.w = 72; base.h = 72; base.y = ground - 72; base.timer = 0; }
  if (kind === "hotpan") { base.w = 56; base.h = 26; base.y = ground - 26; }
  if (kind === "knife") {
    base.state = "warn";
    base.timer = GOBBLE_CONFIG.hazards.telegraph;
    base.w = 34; base.h = 10;
    base.y = ground - rangeRandom(rng, 90, 170);
    base.vx = 0; base.vy = 0;
  }
  return base;
}

function spawnCornLine(world, x) {
  for (var i = 0; i < 4; i++) {
    world.pickups.push({
      kind: "corn",
      x: x + i * 46,
      y: GOBBLE_CONFIG.groundY - 96 - (i === 1 || i === 2 ? 26 : 0),
      taken: false
    });
  }
}

function spawnGoldenCorn(world, x) {
  world.pickups.push({ kind: "golden", x: x, y: GOBBLE_CONFIG.groundY - 130, taken: false });
}

function spawnFarmhand(world, chokeM) {
  world.farmhands.push({
    x: 700, w: 44, h: 78,
    state: "alert", timer: 0,
    alertTime: 2, distractedTime: 2.5,
    passed: false, atM: chokeM
  });
}

function updateWorld(world, dt, scrollPx) {
  world.elapsed += dt;
  var stageIndex = stageAtDistance(world.distanceM);
  var cfg = GOBBLE_CONFIG;

  // Spawn the next pattern when the turkey has covered the gap.
  world.spawnInM -= scrollPx / cfg.pxPerMetre;
  if (world.spawnInM <= 0) {
    spawnPattern(world, stageIndex);
    var gapBase = stageIndex === 0 ? 120 : stageIndex === 1 ? 105 : 95;
    world.spawnInM = gapBase + world.rng() * 70;
  }

  // Farmhands appear just before each choke point — early enough that
  // the turkey meets them right as their distracted window opens.
  cfg.chokePointsM.forEach(function (chokeM) {
    if (!world.chokesSpawned[chokeM] && world.distanceM >= chokeM - 110) {
      world.chokesSpawned[chokeM] = true;
      spawnFarmhand(world, chokeM);
    }
  });

  // Move everything left with the scroll; pumpkins roll faster.
  function scrollList(list) {
    for (var i = list.length - 1; i >= 0; i--) {
      var e = list[i];
      e.x -= scrollPx;
      if (e.kind === "pumpkin") e.x -= cfg.hazards.pumpkinSpeed * dt;
      if (e.x < -160) list.splice(i, 1);
    }
  }
  scrollList(world.obstacles);
  scrollList(world.pickups);
  scrollList(world.haystacks);
  scrollList(world.farmhands);

  // Oven cycle: idle -> glowing telegraph -> fire burst -> idle.
  world.obstacles.forEach(function (o) {
    if (o.kind !== "oven") return;
    o.timer += dt;
    if (o.state === "idle" && o.timer > cfg.hazards.ovenCycle) {
      o.state = "warn"; o.timer = 0;
    } else if (o.state === "warn" && o.timer > cfg.hazards.telegraph) {
      o.state = "burst"; o.timer = 0;
    } else if (o.state === "burst" && o.timer > cfg.hazards.ovenBurst) {
      o.state = "idle"; o.timer = 0;
    }
  });

  // Thrown knives: warn at the right edge, then arc across the screen.
  world.obstacles.forEach(function (o) {
    if (o.kind !== "knife") return;
    if (o.state === "warn") {
      o.timer -= dt;
      if (o.timer <= 0) {
        o.state = "fly";
        o.x = cfg.canvasWidth + 20;
        o.vx = -(cfg.canvasWidth + 120) / cfg.hazards.knifeFlight;
        o.vy = -140;
      }
    } else if (o.state === "fly") {
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.vy += 900 * dt;
    }
  });

  // Haystacks shake while the farmer kicks them, then collapse.
  world.haystacks.forEach(function (h) {
    if (h.state === "shaking") {
      h.timer -= dt;
      if (h.timer <= 0) h.state = "gone";
    }
  });
}
