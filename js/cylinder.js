/* 3D cylinder carousel: drag/swipe, arrows, keyboard, slow auto-spin. */
(function () {
  "use strict";
  var root = document.getElementById("cyl"), ring = document.getElementById("cylRing");
  if (!root || !ring) return;
  var faces = [].slice.call(ring.children), n = faces.length, step = 360 / n;
  var stage = ring.parentNode;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rot = 0, vel = 0, down = false, lastX = 0, hover = false, snapTo = null, raf;
  function layout() {
    var w = parseFloat(getComputedStyle(root).getPropertyValue("--cw")) || 300;
    var r = Math.round((w + 24) / 2 / Math.tan(Math.PI / n));
    faces.forEach(function (f, i) { f.style.transform = "rotateY(" + (i * step) + "deg) translateZ(" + r + "px)"; });
    ring.dataset.r = r;
  }
  function apply() {
    var r = +ring.dataset.r || 300;
    ring.style.transform = "translateZ(" + (-r) + "px) rotateY(" + rot + "deg)";
    faces.forEach(function (f, i) {
      var a = ((i * step + rot) % 360 + 540) % 360 - 180; /* 0 = facing us */
      var d = Math.min(1, Math.abs(a) / 120);
      f.style.filter = "brightness(" + (1 - 0.6 * d).toFixed(2) + ")";
      f.style.pointerEvents = Math.abs(a) < 50 ? "auto" : "none";
    });
  }
  function go(dir) { snapTo = Math.round(rot / step - dir) * step; vel = 0; }
  function tick() {
    if (!down) {
      if (snapTo !== null) {
        rot += (snapTo - rot) * 0.12;
        if (Math.abs(snapTo - rot) < 0.05) { rot = snapTo; snapTo = null; }
      } else if (Math.abs(vel) > 0.02) { rot += vel; vel *= 0.94;
        if (Math.abs(vel) <= 0.02) snapTo = Math.round(rot / step) * step;
      } else if (!reduce && !hover) { rot -= 0.12; }
    }
    apply(); raf = requestAnimationFrame(tick);
  }
  var moved = 0;
  stage.addEventListener("pointerdown", function (e) { down = true; moved = 0; lastX = e.clientX; vel = 0; snapTo = null; try { stage.setPointerCapture(e.pointerId); } catch (x) {} stage.classList.add("is-dragging"); });
  stage.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); rot += dx * 0.35; vel = dx * 0.35; });
  function up() { down = false; stage.classList.remove("is-dragging"); if (Math.abs(vel) < 0.3) { vel = 0; snapTo = Math.round(rot / step) * step; } }
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("click", function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  root.addEventListener("mouseenter", function () { hover = true; }); root.addEventListener("mouseleave", function () { hover = false; });
  document.getElementById("cylPrev").addEventListener("click", function () { go(-1); });
  document.getElementById("cylNext").addEventListener("click", function () { go(1); });
  root.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
  root.setAttribute("tabindex", "0");
  addEventListener("resize", layout);
  layout(); apply();
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { if (!raf) raf = requestAnimationFrame(tick); } else { cancelAnimationFrame(raf); raf = 0; }
  }).observe(root); else raf = requestAnimationFrame(tick);
})();
