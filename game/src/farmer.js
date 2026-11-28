// farmer.js — the farmer AI. Three behaviours, named for what they do:
// chaseFarmer runs the turkey down, searchFarmer hunts a hidden turkey,
// cornerFarmhand blocks the path at choke points. Stage 2 teaches him to
// kick haystacks; stage 3 teaches him to throw pans.

function createFarmer() {
  return {
    gap: 300,            // px behind the turkey; 0 means caught
    state: "chase",      // "chase" | "search"
    searchTimer: 0,
    kickedHay: false,
    throwTimer: 2,
    windupTimer: 0,
    throwing: false,
    runPhase: 0,
    bubble: null,        // "?" or "!" drawn above his head
    bubbleTimer: 0
  };
}

function farmerSpeed(farmer, stageIndex) {
  var cfg = GOBBLE_CONFIG.farmer;
  if (farmer.state === "search") return cfg.searchSpeed;
  var speed = cfg.baseSpeed;
  if (farmer.gap < cfg.closeRange) speed = cfg.closeSpeed;
  if (stageIndex === 2) speed += 15; // the kitchen makes him keener
  return speed;
}

// The farmer closes or loses ground against the turkey's own speed.
function updateFarmer(farmer, turkeySpeed, stageIndex, dt, world) {
  var cfg = GOBBLE_CONFIG.farmer;
  farmer.runPhase += dt * 10;
  if (farmer.bubbleTimer > 0) {
    farmer.bubbleTimer -= dt;
    if (farmer.bubbleTimer <= 0) farmer.bubble = null;
  }

  if (farmer.state === "chase") {
    farmer.gap -= (farmerSpeed(farmer, stageIndex) - turkeySpeed) * dt;
    if (farmer.gap < 0) farmer.gap = 0;
    if (farmer.gap > 900) farmer.gap = 900;
    // Stage 3: he throws pans when he gets close enough.
    if (stageIndex === 2 && farmer.gap < cfg.throwRange) {
      if (!farmer.throwing) {
        farmer.throwTimer -= dt;
        if (farmer.throwTimer <= 0) {
          farmer.throwing = true;
          farmer.windupTimer = cfg.throwWindup;
          farmer.bubble = "!";
          farmer.bubbleTimer = cfg.throwWindup;
        }
      } else {
        farmer.windupTimer -= dt;
        if (farmer.windupTimer <= 0) {
          farmer.throwing = false;
          farmer.throwTimer = cfg.throwEvery;
          throwPanFromFarmer(world, farmer);
        }
      }
    }
    return;
  }

  // SEARCH: he walks up to the haystack and looks around it, wandering
  // a little while he does. He never drifts away from the hiding spot.
  if (farmer.state === "search") {
    farmer.searchTimer -= dt;
    var targetGap = 90 + Math.sin(world.elapsed * 1.5) * 40;
    farmer.gap += (targetGap - farmer.gap) * Math.min(1, dt * 1.5);
    if (stageIndex >= 1 && !farmer.kickedHay && farmer.searchTimer < cfg.searchGiveUp - cfg.haystackKickAt) {
      farmer.kickedHay = true;
      kickNearestHaystack(world);
    }
    if (farmer.searchTimer <= 0) {
      farmer.state = "chase";
      farmer.gap = cfg.resetGap;
      farmer.kickedHay = false;
      farmer.bubble = "?";
      farmer.bubbleTimer = 1;
    }
  }
}

function throwPanFromFarmer(world, farmer) {
  var ground = GOBBLE_CONFIG.groundY;
  var turkeyX = GOBBLE_CONFIG.turkey.x;
  var farmerX = turkeyX - farmer.gap;
  var dx = turkeyX - farmerX;
  var flight = GOBBLE_CONFIG.farmer.throwFlight;
  world.obstacles.push({
    kind: "thrown",
    x: farmerX, y: ground - 90,
    vx: dx / flight, vy: -260,
    w: 30, h: 12, state: "fly", timer: 0, hit: false
  });
}

function startSearch(farmer) {
  farmer.state = "search";
  farmer.searchTimer = GOBBLE_CONFIG.farmer.searchGiveUp;
  farmer.kickedHay = false;
  farmer.bubble = "?";
  farmer.bubbleTimer = 1.5;
}

function endSearchCaught(farmer) {
  // The turkey was found mid-search: the farmer lunges back into a chase.
  farmer.state = "chase";
  farmer.gap = 200;
  farmer.kickedHay = false;
  farmer.bubble = "!";
  farmer.bubbleTimer = 1;
}

function kickNearestHaystack(world) {
  var turkeyX = GOBBLE_CONFIG.turkey.x;
  var best = null;
  var bestD = 1e9;
  world.haystacks.forEach(function (h) {
    if (h.state !== "ok") return;
    var d = Math.abs(h.x - turkeyX);
    if (d < bestD) { bestD = d; best = h; }
  });
  if (best) {
    best.state = "shaking";
    best.timer = GOBBLE_CONFIG.farmer.haystackWarn;
  }
}

// The farmhand: blocks the path at a choke point. He looks at his phone
// in a slow cycle — alert, then distracted — and the turkey slips past
// only while he is distracted. Touching him while alert is a catch.
function updateFarmhand(fh, dt) {
  fh.timer += dt;
  if (fh.state === "alert" && fh.timer > fh.alertTime) {
    fh.state = "distracted";
    fh.timer = 0;
  } else if (fh.state === "distracted" && fh.timer > fh.distractedTime) {
    fh.state = "alert";
    fh.timer = 0;
  }
}
