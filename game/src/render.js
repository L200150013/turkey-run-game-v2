// render.js — every pixel the judge sees. All art is drawn on the canvas
// with shapes: the turkey, the farmer, the farm, the barn, the kitchen.
// No image files, no fonts from the network.

function drawBackground(ctx, game) {
  var cfg = GOBBLE_CONFIG;
  var stage = cfg.stages[game.stageIndex];
  var w = cfg.canvasWidth;
  var h = cfg.canvasHeight;
  var t = game.world.elapsed;

  // Autumn sky, sun and drifting clouds.
  var sky = ctx.createLinearGradient(0, 0, 0, cfg.groundY);
  sky.addColorStop(0, stage.sky);
  sky.addColorStop(1, "#f4d58d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, cfg.groundY);
  ctx.fillStyle = "#ffe8a3";
  ctx.beginPath();
  ctx.arc(820, 70, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (var c = 0; c < 3; c++) {
    var cx = ((c * 340 + t * 12) % (w + 200)) - 100;
    var cy = 50 + c * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 6, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant hills and the stage's landmark silhouette.
  ctx.fillStyle = "rgba(120,72,30,0.35)";
  ctx.beginPath();
  ctx.moveTo(0, cfg.groundY);
  for (var hx = 0; hx <= w; hx += 40) {
    ctx.lineTo(hx, cfg.groundY - 46 - Math.sin((hx + t * 8) * 0.006) * 18);
  }
  ctx.lineTo(w, cfg.groundY);
  ctx.closePath();
  ctx.fill();
  if (game.state === "escaped") {
    drawForestGate(ctx, cfg.groundY);
  } else if (game.stageIndex === 1) drawBarnSilhouette(ctx, 120, cfg.groundY);
  else if (game.stageIndex === 2) drawKitchenSilhouette(ctx, 700, cfg.groundY);

  // Ground: dirt with a grass strip and scrolling tufts.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, cfg.groundY, w, h - cfg.groundY);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, cfg.groundY, w, 10);
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  for (var gx = 0; gx < w; gx += 90) {
    var tx = gx - ((game.world.distanceM * cfg.pxPerMetre) % 90);
    ctx.beginPath();
    ctx.moveTo(tx, cfg.groundY + 10);
    ctx.lineTo(tx + 6, cfg.groundY + 26);
    ctx.moveTo(tx + 12, cfg.groundY + 10);
    ctx.lineTo(tx + 16, cfg.groundY + 24);
    ctx.stroke();
  }
  // Fence posts scrolling past in the farmyard.
  if (game.stageIndex === 0) {
    ctx.fillStyle = "#7a4a21";
    for (var fx = 0; fx < w; fx += 130) {
      var px = fx - ((game.world.distanceM * cfg.pxPerMetre) % 130);
      ctx.fillRect(px, cfg.groundY - 44, 8, 44);
    }
    ctx.fillRect(0, cfg.groundY - 40, w, 5);
  }
}

function drawBarnSilhouette(ctx, x, groundY) {
  ctx.fillStyle = "rgba(140,40,30,0.5)";
  ctx.fillRect(x, groundY - 130, 150, 130);
  ctx.beginPath();
  ctx.moveTo(x - 10, groundY - 130);
  ctx.lineTo(x + 75, groundY - 185);
  ctx.lineTo(x + 160, groundY - 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillRect(x + 55, groundY - 90, 40, 40);
}

function drawKitchenSilhouette(ctx, x, groundY) {
  ctx.fillStyle = "rgba(90,50,40,0.55)";
  ctx.fillRect(x, groundY - 110, 170, 110);
  ctx.fillRect(x + 30, groundY - 150, 26, 44);
  ctx.fillRect(x + 110, groundY - 150, 26, 44);
  ctx.fillStyle = "rgba(255,220,120,0.7)";
  ctx.fillRect(x + 18, groundY - 88, 34, 34);
  ctx.fillRect(x + 118, groundY - 88, 34, 34);
}

function drawForestGate(ctx, groundY) {
  // Pine trees and the open wooden gate the turkey escapes through.
  ctx.fillStyle = "rgba(30,70,35,0.6)";
  var treeX = [60, 150, 880, 930];
  treeX.forEach(function (x) {
    ctx.beginPath();
    ctx.moveTo(x - 34, groundY);
    ctx.lineTo(x, groundY - 150);
    ctx.lineTo(x + 34, groundY);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillStyle = "rgba(122,74,33,0.85)";
  ctx.fillRect(690, groundY - 120, 14, 120);
  ctx.fillRect(836, groundY - 120, 14, 120);
  ctx.fillRect(690, groundY - 120, 160, 12);
  ctx.fillRect(690, groundY - 66, 160, 10);
  ctx.fillStyle = "rgba(255,214,10,0.9)";
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FOREST GATE", 770, groundY - 132);
  ctx.textAlign = "left";
}

function drawHaystack(ctx, h) {
  var ground = GOBBLE_CONFIG.groundY;
  var shake = h.state === "shaking" ? Math.sin(Date.now() / 40) * 3 : 0;
  if (h.state === "gone") return;
  ctx.save();
  ctx.translate(h.x + shake, 0);
  ctx.fillStyle = GOBBLE_CONFIG.colors.hay;
  ctx.beginPath();
  ctx.moveTo(-h.w / 2, ground);
  ctx.quadraticCurveTo(-h.w / 2, ground - h.h, 0, ground - h.h - 12);
  ctx.quadraticCurveTo(h.w / 2, ground - h.h, h.w / 2, ground);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GOBBLE_CONFIG.colors.hayDark;
  ctx.lineWidth = 2;
  for (var i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 12, ground - 8);
    ctx.quadraticCurveTo(i * 10, ground - h.h * 0.6, i * 4, ground - h.h - 4);
    ctx.stroke();
  }
  if (h.state === "shaking") {
    ctx.fillStyle = "rgba(200,180,120,0.8)";
    ctx.beginPath();
    ctx.arc(-20, ground - 30, 8, 0, Math.PI * 2);
    ctx.arc(24, ground - 44, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawObstacle(ctx, o) {
  var c = GOBBLE_CONFIG.colors;
  var ground = GOBBLE_CONFIG.groundY;
  if (o.kind === "fence") {
    ctx.fillStyle = "#7a4a21";
    ctx.fillRect(o.x, o.y, 6, o.h);
    ctx.fillRect(o.x + o.w - 6, o.y, 6, o.h);
    ctx.fillRect(o.x - 4, o.y + 8, o.w + 8, 6);
    ctx.fillRect(o.x - 4, o.y + 26, o.w + 8, 6);
  }
  if (o.kind === "bale") {
    ctx.fillStyle = c.hay;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.hayDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (o.kind === "pumpkin") {
    ctx.fillStyle = c.pumpkin;
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#9c3d0c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2, o.y + 4);
    ctx.lineTo(o.x + o.w / 2 + 4, o.y - 6);
    ctx.stroke();
  }
  if (o.kind === "beam") {
    ctx.fillStyle = "#6b4226";
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = "#8a5a2b";
    ctx.fillRect(o.x, o.y + o.h - 6, o.w, 6);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("DUCK!", o.x + o.w / 2 - 18, o.y - 8);
  }
  if (o.kind === "snare") {
    var glint = 0.5 + 0.5 * Math.sin(Date.now() / 150);
    ctx.strokeStyle = c.snare;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + 6, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(o.x + 4, o.y + 6);
    ctx.lineTo(o.x + o.w - 4, o.y + 6);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255," + glint.toFixed(2) + ")";
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (o.kind === "oven") {
    ctx.fillStyle = c.oven;
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = "#2b2d42";
    ctx.fillRect(o.x + 10, o.y + 34, o.w - 20, 26);
    if (o.state === "warn") {
      ctx.fillStyle = "rgba(255,123,0," + (0.4 + 0.4 * Math.sin(Date.now() / 120)).toFixed(2) + ")";
      ctx.fillRect(o.x + 10, o.y + 34, o.w - 20, 26);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("!", o.x + o.w / 2 - 4, o.y - 10);
    }
    if (o.state === "burst") {
      ctx.fillStyle = c.ovenFire;
      ctx.beginPath();
      ctx.moveTo(o.x + 8, o.y);
      ctx.quadraticCurveTo(o.x + o.w / 2, o.y - 130, o.x + o.w - 8, o.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffd60a";
      ctx.beginPath();
      ctx.moveTo(o.x + 20, o.y);
      ctx.quadraticCurveTo(o.x + o.w / 2, o.y - 80, o.x + o.w - 20, o.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("OVEN", o.x + o.w / 2 - 16, o.y + 14);
  }
  if (o.kind === "hotpan") {
    ctx.fillStyle = "#2b2d42";
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h - 6, o.w / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,123,0,0.8)";
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h - 8, o.w / 2 - 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (o.kind === "knife") {
    if (o.state === "warn") {
      ctx.fillStyle = "#c1121f";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText("!", GOBBLE_CONFIG.canvasWidth - 40, o.y);
      ctx.save();
      ctx.translate(GOBBLE_CONFIG.canvasWidth - 30, o.y + 18);
      ctx.rotate(-0.6);
      ctx.fillStyle = c.knife;
      ctx.fillRect(-14, -3, 28, 6);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(Math.atan2(o.vy, o.vx) + 0.5);
      ctx.fillStyle = c.knife;
      ctx.fillRect(-17, -3, 30, 6);
      ctx.fillStyle = "#5a3a1a";
      ctx.fillRect(13, -4, 10, 8);
      ctx.restore();
    }
  }
  if (o.kind === "thrown") {
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.vx > 0 ? 0.4 : -0.4);
    ctx.fillStyle = "#3a3a3a";
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8d99ae";
    ctx.fillRect(14, -3, 12, 6);
    ctx.restore();
  }
}

function drawPickup(ctx, p) {
  if (p.taken) return;
  var bob = Math.sin(Date.now() / 300 + p.x * 0.05) * 4;
  if (p.kind === "corn") {
    ctx.fillStyle = GOBBLE_CONFIG.colors.corn;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 9, 13, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3a7d2c";
    ctx.fillRect(p.x - 2, p.y + bob + 10, 4, 8);
  } else {
    var glow = 0.5 + 0.5 * Math.sin(Date.now() / 200);
    ctx.fillStyle = "rgba(255,183,3," + (0.3 + glow * 0.3).toFixed(2) + ")";
    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = GOBBLE_CONFIG.colors.goldenCorn;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, 11, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("★", p.x - 6, p.y + bob + 4);
  }
}

function drawTurkey(ctx, turkey, t) {
  var c = GOBBLE_CONFIG.colors;
  var h = turkeyHeight(turkey);
  var x = turkey.x;
  var y = turkey.y;
  var flashing = turkey.invincible > 0 && Math.floor(t * 12) % 2 === 0;
  if (flashing) ctx.globalAlpha = 0.35;
  var bob = turkey.onGround ? Math.sin(turkey.runPhase) * 3 : 0;
  var hidden = turkey.hidden;

  ctx.save();
  ctx.translate(x, y + bob);
  if (hidden) ctx.globalAlpha = 0.45;
  // Tail feathers, fanned behind.
  ctx.fillStyle = "#8d5a2b";
  for (var f = -2; f <= 2; f++) {
    ctx.save();
    ctx.rotate(-0.5 + f * 0.32);
    ctx.beginPath();
    ctx.ellipse(-24, -26, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = c.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -h / 2 - 4, 26, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping with the run.
  var wingSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 6 : -14;
  ctx.fillStyle = c.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-4, -h / 2 - 2 + wingSwing * 0.4, 16, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak and wattle.
  ctx.fillStyle = c.turkeyHead;
  ctx.beginPath();
  ctx.arc(20, -h - 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(28, -h - 4);
  ctx.lineTo(40, -h + 1);
  ctx.lineTo(28, -h + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(26, -h + 10, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(23, -h - 5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Legs, scissoring while running.
  if (!hidden) {
    ctx.strokeStyle = "#e36414";
    ctx.lineWidth = 3;
    var legSwing = turkey.onGround ? Math.sin(turkey.runPhase) * 8 : 4;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -6);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, farmer, turkey, t) {
  var c = GOBBLE_CONFIG.colors;
  var ground = GOBBLE_CONFIG.groundY;
  var x = turkey.x - farmer.gap;
  if (x < -70) return;
  var legSwing = Math.sin(farmer.runPhase) * 9;
  var searching = farmer.state === "search";
  ctx.save();
  ctx.translate(x, ground);
  // Legs.
  ctx.strokeStyle = c.farmerOveralls;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Body: shirt and overalls.
  ctx.fillStyle = c.farmerShirt;
  ctx.fillRect(-16, -72, 32, 40);
  ctx.fillStyle = c.farmerOveralls;
  ctx.fillRect(-14, -44, 28, 14);
  // Arms: outstretched while chasing, on hips while searching.
  ctx.strokeStyle = c.farmerShirt;
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (searching) {
    ctx.moveTo(-14, -64);
    ctx.lineTo(-22, -48);
    ctx.moveTo(14, -64);
    ctx.lineTo(22, -48);
  } else if (farmer.throwing) {
    ctx.moveTo(14, -64);
    ctx.lineTo(30, -88);
    ctx.moveTo(-14, -64);
    ctx.lineTo(-24, -52);
  } else {
    ctx.moveTo(14, -64);
    ctx.lineTo(32, -58);
    ctx.moveTo(-14, -64);
    ctx.lineTo(-28, -58);
  }
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = "#f2c29b";
  ctx.beginPath();
  ctx.arc(0, -82, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = c.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -90, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -104, 18, 14);
  // Moustache.
  ctx.fillStyle = "#5a3a1a";
  ctx.fillRect(-7, -78, 14, 3);
  // Speech bubble.
  if (farmer.bubble) {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(24, -116, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c1121f";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(farmer.bubble, 24, -110);
    ctx.textAlign = "left";
  }
  ctx.restore();
}

function drawFarmhand(ctx, fh, t) {
  var c = GOBBLE_CONFIG.colors;
  var ground = GOBBLE_CONFIG.groundY;
  ctx.save();
  ctx.translate(fh.x, ground);
  ctx.strokeStyle = "#3a3a3a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, -30);
  ctx.lineTo(-6, 0);
  ctx.moveTo(6, -30);
  ctx.lineTo(6, 0);
  ctx.stroke();
  ctx.fillStyle = c.farmhandShirt;
  ctx.fillRect(-17, -62, 34, 34);
  ctx.fillStyle = "#274156";
  ctx.fillRect(-15, -38, 30, 10);
  ctx.fillStyle = "#f2c29b";
  ctx.beginPath();
  ctx.arc(0, -70, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8b5e34";
  ctx.beginPath();
  ctx.arc(0, -72, 11, Math.PI, 0);
  ctx.fill();
  if (fh.state === "distracted") {
    // He is looking at his phone: the moment to slip past.
    ctx.fillStyle = "#222";
    ctx.fillRect(12, -56, 10, 14);
    ctx.fillStyle = "#9be7ff";
    ctx.fillRect(13, -55, 8, 10);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("zzz", 20, -76);
  } else {
    ctx.strokeStyle = c.farmhandShirt;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(15, -56);
    ctx.lineTo(30, -50);
    ctx.stroke();
    ctx.fillStyle = "#c1121f";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("!", 26, -68);
  }
  ctx.restore();
}

function drawHUD(ctx, game) {
  var cfg = GOBBLE_CONFIG;
  var turkey = game.turkey;
  var farmer = game.farmer;
  ctx.save();
  // Top bar.
  ctx.fillStyle = "rgba(30,20,10,0.72)";
  ctx.fillRect(0, 0, cfg.canvasWidth, 56);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SCORE " + String(game.score).padStart(5, "0"), 14, 24);
  ctx.font = "16px sans-serif";
  ctx.fillText(Math.floor(game.world.distanceM) + " / " + cfg.totalDistanceM + " m", 14, 46);
  // Hearts.
  for (var i = 0; i < 3; i++) {
    ctx.fillStyle = i < turkey.lives ? "#e63946" : "rgba(255,255,255,0.25)";
    ctx.font = "22px sans-serif";
    ctx.fillText("♥", 250 + i * 28, 26);
  }
  // Stage label.
  ctx.fillStyle = "#ffd60a";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("STAGE " + (game.stageIndex + 1) + ": " + cfg.stages[game.stageIndex].name.toUpperCase(), 350, 24);
  ctx.fillStyle = "#fff";
  ctx.font = "13px sans-serif";
  ctx.fillText("BEST " + game.best, 350, 46);
  // Threat meter: how close the farmer is — but while he is only
  // searching, the turkey is not being chased, so the danger reads low.
  ctx.fillStyle = "#fff";
  ctx.font = "bold 12px sans-serif";
  ctx.fillText("FARMER", 560, 18);
  var threat = farmer.state === "search" ? 0.25 : 1 - Math.min(1, farmer.gap / 900);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(560, 24, 150, 12);
  ctx.fillStyle = threat > 0.66 ? "#e63946" : threat > 0.33 ? "#f4a259" : "#7fb069";
  ctx.fillRect(560, 24, 150 * threat, 12);
  // Stamina bar.
  ctx.fillStyle = "#fff";
  ctx.font = "bold 12px sans-serif";
  ctx.fillText("SPRINT", 730, 18);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(730, 24, 150, 12);
  ctx.fillStyle = turkey.stamina > 25 ? "#4cc9f0" : "#e63946";
  ctx.fillRect(730, 24, 150 * (turkey.stamina / 100), 12);
  if (turkey.hidden) {
    ctx.fillStyle = "#ffd60a";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("HIDDEN — stay still!", 560, 50);
  }
  ctx.restore();
}

function drawTitleScreen(ctx, game) {
  var cfg = GOBBLE_CONFIG;
  var w = cfg.canvasWidth;
  var h = cfg.canvasHeight;
  drawBackground(ctx, game);
  ctx.fillStyle = "rgba(40,20,5,0.55)";
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd60a";
  ctx.font = "bold 64px sans-serif";
  ctx.fillText("GOBBLE & GONE", w / 2, 130);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("The Great Thanksgiving Escape", w / 2, 170);
  ctx.font = "18px sans-serif";
  ctx.fillText("Outrun the farmer from the farmyard, through the barn,", w / 2, 215);
  ctx.fillText("across the kitchen — and reach the forest gate!", w / 2, 242);
  // A big turkey posing on the title, off to the left so it never covers
  // the controls legend.
  var fake = { x: 150, y: cfg.groundY - 52, vy: 0, onGround: true, sliding: false, hidden: false, invincible: 0, runPhase: 0.6, lives: 3, stamina: 100 };
  drawTurkey(ctx, fake, game.world.elapsed);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 22px sans-serif";
  var blink = Math.floor(game.world.elapsed * 2) % 2 === 0;
  if (blink) ctx.fillText("Press SPACE to start", w / 2, 330);
  ctx.font = "16px sans-serif";
  ctx.fillText("SPACE / CLICK jump      S / ↓ slide & hide      SHIFT sprint", w / 2, 372);
  ctx.fillText("R restart      P pause      M mute", w / 2, 398);
  ctx.fillStyle = "#ffd60a";
  ctx.font = "15px sans-serif";
  ctx.fillText("Dodge ovens and carving knives. Hide in haystacks. Don't get caught!", w / 2, 436);
  ctx.textAlign = "left";
}

function drawEndScreen(ctx, game, escaped) {
  var cfg = GOBBLE_CONFIG;
  var w = cfg.canvasWidth;
  var h = cfg.canvasHeight;
  ctx.fillStyle = escaped ? "rgba(20,60,25,0.78)" : "rgba(60,10,10,0.78)";
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = "center";
  ctx.fillStyle = escaped ? "#b7f7a8" : "#ffb3a7";
  ctx.font = "bold 58px sans-serif";
  ctx.fillText(escaped ? "ESCAPED!" : "CAUGHT!", w / 2, 160);
  ctx.fillStyle = "#fff";
  ctx.font = "22px sans-serif";
  ctx.fillText(
    escaped ? "You saved Thanksgiving — the forest gate is yours!" : "The farmer got you... Thanksgiving dinner is served.",
    w / 2, 205
  );
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("SCORE  " + game.score + "      DISTANCE  " + Math.floor(game.world.distanceM) + " m", w / 2, 260);
  ctx.font = "18px sans-serif";
  ctx.fillText("BEST  " + game.best, w / 2, 295);
  var blink = Math.floor(game.world.elapsed * 2) % 2 === 0;
  if (blink) {
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("Press R to run again", w / 2, 350);
  }
  ctx.textAlign = "left";
  // Figures on top of the overlay, untinted: the turkey at the gate when
  // it escaped, the turkey and the farmer when it got caught.
  var ground = cfg.groundY;
  if (escaped) {
    var gateTurkey = { x: 770, y: ground - 52, vy: 0, onGround: true, sliding: false, hidden: false, invincible: 0, runPhase: 0.6, lives: 1, stamina: 100 };
    drawTurkey(ctx, gateTurkey, game.world.elapsed);
  } else {
    var sadTurkey = { x: w / 2 - 170, y: ground - 52, vy: 0, onGround: true, sliding: false, hidden: false, invincible: 0, runPhase: 0, lives: 0, stamina: 100 };
    drawTurkey(ctx, sadTurkey, game.world.elapsed);
    var proudFarmer = { gap: -50, state: "chase", runPhase: 0, bubble: null, bubbleTimer: 0, throwing: false };
    var farmerAnchor = { x: w / 2 + 130 };
    drawFarmer(ctx, proudFarmer, farmerAnchor, game.world.elapsed);
  }
}

function drawPausedOverlay(ctx, game) {
  var cfg = GOBBLE_CONFIG;
  ctx.fillStyle = "rgba(20,20,20,0.6)";
  ctx.fillRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText("PAUSED", cfg.canvasWidth / 2, 250);
  ctx.font = "18px sans-serif";
  ctx.fillText("Press P to keep running", cfg.canvasWidth / 2, 292);
  ctx.textAlign = "left";
}

function drawGame(ctx, game) {
  var cfg = GOBBLE_CONFIG;
  ctx.clearRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
  if (game.state === "title") {
    drawTitleScreen(ctx, game);
    return;
  }
  drawBackground(ctx, game);
  game.world.haystacks.forEach(function (hs) { drawHaystack(ctx, hs); });
  game.world.pickups.forEach(function (p) { drawPickup(ctx, p); });
  game.world.obstacles.forEach(function (o) { drawObstacle(ctx, o); });
  game.world.farmhands.forEach(function (fh) { drawFarmhand(ctx, fh, game.world.elapsed); });
  if (game.state === "caught" || game.state === "escaped") {
    // The end screen draws its own figures on top of the overlay, so the
    // turkey and the farmer are never tinted ghosts of the run.
    drawEndScreen(ctx, game, game.state === "escaped");
    return;
  }
  drawFarmer(ctx, game.farmer, game.turkey, game.world.elapsed);
  if (!game.turkey.hidden) drawTurkey(ctx, game.turkey, game.world.elapsed);
  drawHUD(ctx, game);
  if (game.state === "paused") drawPausedOverlay(ctx, game);
}
