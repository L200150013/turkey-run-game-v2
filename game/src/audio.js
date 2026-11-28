// audio.js — every sound is synthesized with WebAudio. No audio files.
// The context is created on the first user gesture; everything is muted
// until then and whenever the player presses M.

var GobbleAudio = (function buildAudio() {
  var ctx = null;
  var muted = false;
  var musicTimer = null;
  var musicStep = 0;
  // A lazy autumn pluck, pentatonic, one note per beat.
  var melody = [262, 330, 392, 440, 392, 330, 294, 262, 294, 330, 392, 494, 440, 392, 330, 262];

  function ensureContext() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    var ac = ensureContext();
    if (!ac) return;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.15, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  function noiseBurst(dur, vol) {
    if (muted) return;
    var ac = ensureContext();
    if (!ac) return;
    var len = Math.floor(ac.sampleRate * dur);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buf;
    var gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.2, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    src.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  function startMusic() {
    if (musicTimer) return;
    musicTimer = setInterval(function musicTick() {
      if (muted) return;
      var note = melody[musicStep % melody.length];
      musicStep++;
      tone(note, 0.35, "triangle", 0.05);
    }, 320);
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  return {
    unlock: function unlockAudio() { ensureContext(); startMusic(); },
    setMuted: function setMuted(m) { muted = m; },
    isMuted: function isMuted() { return muted; },
    gobble: function gobbleSound() {
      tone(520, 0.09, "square", 0.12, 380);
      setTimeout(function () { tone(460, 0.09, "square", 0.12, 340); }, 90);
      setTimeout(function () { tone(580, 0.12, "square", 0.12, 300); }, 180);
    },
    jump: function jumpSound() { tone(300, 0.18, "sine", 0.14, 620); },
    slide: function slideSound() { noiseBurst(0.15, 0.08); },
    pickup: function pickupSound() {
      tone(880, 0.08, "sine", 0.14);
      setTimeout(function () { tone(1318, 0.12, "sine", 0.12); }, 70);
    },
    golden: function goldenSound() {
      tone(660, 0.1, "sine", 0.14);
      setTimeout(function () { tone(880, 0.1, "sine", 0.14); }, 90);
      setTimeout(function () { tone(1320, 0.16, "sine", 0.14); }, 180);
    },
    hit: function hitSound() { noiseBurst(0.25, 0.25); tone(160, 0.25, "sawtooth", 0.15, 60); },
    snare: function snareSound() { tone(1200, 0.06, "square", 0.12, 900); noiseBurst(0.12, 0.12); },
    alarm: function alarmSound() { tone(740, 0.12, "square", 0.1, 740); },
    caught: function caughtSound() {
      tone(392, 0.25, "sawtooth", 0.16, 370);
      setTimeout(function () { tone(311, 0.25, "sawtooth", 0.16, 294); }, 240);
      setTimeout(function () { tone(233, 0.5, "sawtooth", 0.16, 196); }, 480);
    },
    escape: function escapeSound() {
      var notes = [523, 659, 784, 1047];
      notes.forEach(function (n, i) {
        setTimeout(function () { tone(n, 0.22, "triangle", 0.16); }, i * 130);
      });
    },
    stopMusic: stopMusic
  };
})();
