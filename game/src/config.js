// config.js — all tuning numbers for Gobble & Gone, in one place.
// Canvas is 960x540. The turkey runs right; the world scrolls left.
// 10 px of scroll = 1 metre. The forest gate waits at 2400 m.

var GOBBLE_CONFIG = {
  canvasWidth: 960,
  canvasHeight: 540,
  groundY: 460,
  totalDistanceM: 2400,
  pxPerMetre: 10,

  turkey: {
    x: 200,
    width: 46,
    height: 52,
    slideHeight: 30,
    baseSpeed: 240,      // px per second
    sprintSpeed: 360,    // px per second while SHIFT is held
    sprintDrain: 20,     // stamina percent per second while sprinting
    sprintRegen: 33,     // stamina percent per second while not sprinting
    sprintCooldown: 3,   // seconds of no sprint after stamina hits zero
    jumpVelocity: -540,  // px per second
    gravity: 1500,       // px per second squared
    slideTime: 0.6,      // seconds a slide lasts
    hideTime: 4,         // seconds the turkey can stay hidden in a haystack
    invincibleTime: 2,   // seconds of flashing safety after a hit
    lives: 3
  },

  farmer: {
    baseSpeed: 205,      // px per second, 85% of the turkey's pace
    closeSpeed: 280,     // px per second when the gap drops under 300 px
    closeRange: 300,     // px — inside this the farmer hunts faster
    searchSpeed: 60,     // px per second while searching
    searchGiveUp: 6,     // seconds before the farmer gives up a search
    haystackKickAt: 3,   // seconds into a search before he kicks the hay
    haystackWarn: 2,     // seconds of shaking warning before the hay falls
    catchGap: 10,        // px — gap at or under this means caught
    resetGap: 320,       // px — gap after a catch or a failed search
    throwRange: 400,     // px — inside this he throws in stage 3
    throwEvery: 4,       // seconds between throws in stage 3
    throwWindup: 1.2,    // seconds of raised-arm telegraph before a throw
    throwFlight: 1.5     // seconds a thrown pan spends in the air
  },

  hazards: {
    telegraph: 1.2,      // seconds of visible warning before a hazard fires
    ovenBurst: 0.8,      // seconds an oven's fire column stays up
    ovenCycle: 3.2,      // seconds between oven bursts
    knifeFlight: 1.5,    // seconds a thrown knife spends in the air
    snareRoot: 0.8,      // seconds the turkey is rooted by a snare
    pumpkinSpeed: 180    // px per second a pumpkin rolls toward the turkey
  },

  stages: [
    { name: "Farmyard", fromM: 0,    toM: 800,  sky: "#f7b267", ground: "#8a5a2b", grass: "#7fb069" },
    { name: "Barn",     fromM: 800,  toM: 1600, sky: "#e07a5f", ground: "#6b4226", grass: "#a98467" },
    { name: "Kitchen",  fromM: 1600, toM: 2400, sky: "#d1603d", ground: "#5d4037", grass: "#b08968" }
  ],

  chokePointsM: [750, 1550, 2350], // farmhand blocks the path here

  scoring: {
    corn: 10,
    goldenCorn: 50,
    stageBonus: 250,
    escapeBonus: 500,
    perTenMetres: 1
  },

  colors: {
    turkeyBody: "#ffffff",
    turkeyWing: "#e8e0d0",
    turkeyHead: "#d94f30",
    turkeyBeak: "#f4a259",
    turkeyWattle: "#c1121f",
    farmerShirt: "#3a6ea5",
    farmerOveralls: "#274156",
    farmerHat: "#8b5e34",
    farmhandShirt: "#5a7d4f",
    hay: "#e9c46a",
    hayDark: "#c9a227",
    oven: "#4a4e69",
    ovenFire: "#ff7b00",
    knife: "#c0c7d1",
    snare: "#7d8597",
    pumpkin: "#e36414",
    corn: "#ffd60a",
    goldenCorn: "#ffb703"
  }
};
