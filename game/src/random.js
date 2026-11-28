// random.js — a small seeded random generator (mulberry32) so the world
// builds the same way from the same seed. Gameplay uses a time-based seed;
// screenshots use a fixed seed for a deterministic staged scene.

function makeSeededRandom(seed) {
  var state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6D2B79F5) >>> 0;
    var t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickFromRandom(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function rangeRandom(rng, min, max) {
  return min + rng() * (max - min);
}

function intRandom(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
