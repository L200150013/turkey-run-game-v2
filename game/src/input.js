// input.js — keyboard and mouse state. Keys are read as "held" or as a
// "pressed this frame" edge so a jump fires once per press, not per frame.

var GobbleInput = (function buildInput() {
  var held = {};
  var pressed = {};
  var clickQueued = false;

  function keyName(e) {
    if (e.code === "Space") return "jump";
    if (e.code === "ArrowDown" || e.code === "KeyS") return "slide";
    if (e.code === "ShiftLeft" || e.code === "ShiftRight") return "sprint";
    if (e.code === "KeyR") return "restart";
    if (e.code === "KeyM") return "mute";
    if (e.code === "KeyP") return "pause";
    if (e.code === "Enter") return "start";
    return null;
  }

  window.addEventListener("keydown", function onKeyDown(e) {
    var name = keyName(e);
    if (!name) return;
    if (name === "jump" || name === "slide") e.preventDefault();
    if (!held[name]) pressed[name] = true;
    held[name] = true;
  });

  window.addEventListener("keyup", function onKeyUp(e) {
    var name = keyName(e);
    if (!name) return;
    held[name] = false;
  });

  window.addEventListener("mousedown", function onMouseDown() {
    clickQueued = true;
    pressed.jump = true;
    held.jump = true;
  });

  window.addEventListener("mouseup", function onMouseUp() {
    held.jump = false;
  });

  window.addEventListener("blur", function onBlur() {
    held = {};
  });

  return {
    isHeld: function isHeld(name) { return !!held[name]; },
    wasPressed: function wasPressed(name) { return !!pressed[name]; },
    clickQueued: function wasClicked() { return clickQueued; },
    endFrame: function endFrame() {
      pressed = {};
      clickQueued = false;
    }
  };
})();
