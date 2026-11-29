/* Projects: 3D cylinder carousel. Drag/swipe, arrows, keyboard. The project under the front face shows its details below. */
(function () {
  "use strict";
  var root = document.getElementById("cyl"), ring = document.getElementById("cylRing");
  if (!root || !ring) return;
  var detail = document.getElementById("pDetail");
  var panels = detail ? [].slice.call(detail.children) : [];
  var base = [].slice.call(ring.children), m = base.length;
  /* ring of 6: each project twice, so side faces are always visible and neighbours differ */
  base.forEach(function (f) { var c = f.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; ring.appendChild(c); });
  var faces = [].slice.call(ring.children), n = faces.length, step = 360 / n;
  var stage = ring.parentNode, countEl = document.getElementById("cylCount");
  var rot = 0, vel = 0, down = false, lastX = 0, snapTo = null, raf = 0, cur = -1, moved = 0;
  root.classList.add("is-ready");
  function layout() {
    var w = parseFloat(getComputedStyle(root).getPropertyValue("--cw")) || 460;
    var r = Math.round((w + 22) / 2 / Math.tan(Math.PI / n));
    faces.forEach(function (f, i) { f.style.transform = "rotateY(" + (i * step) + "deg) translateZ(" + r + "px)"; });
    ring.dataset.r = r;
  }
  function show(i) {
    if (i === cur) return; cur = i;
    panels.forEach(function (p, k) { p.classList.toggle("is-on", k === i); });
    if (countEl) countEl.textContent = "0" + (i + 1) + " / 0" + m;
  }
  function apply() {
    var r = +ring.dataset.r || 300;
    ring.style.transform = "translateZ(" + (-r) + "px) rotateY(" + rot + "deg)";
    var front = 0, best = 999;
    faces.forEach(function (f, i) {
      var a = ((i * step + rot) % 360 + 540) % 360 - 180; /* 0 = facing us */
      var d = Math.min(1, Math.abs(a) / 110);
      f.style.filter = "brightness(" + (1 - 0.65 * d).toFixed(2) + ")";
      f.style.pointerEvents = Math.abs(a) < 30 ? "auto" : "none";
      if (Math.abs(a) < best) { best = Math.abs(a); front = i; }
    });
    show(front % m);
  }
  function go(dir) { snapTo = Math.round(rot / step - dir) * step; vel = 0; }
  function tick() {
    if (!down) {
      if (snapTo !== null) {
        rot += (snapTo - rot) * 0.13;
        if (Math.abs(snapTo - rot) < 0.05) { rot = snapTo; snapTo = null; }
      } else if (Math.abs(vel) > 0.02) {
        rot += vel; vel *= 0.94;
        if (Math.abs(vel) <= 0.02) snapTo = Math.round(rot / step) * step;
      }
    }
    apply(); raf = requestAnimationFrame(tick);
  }
  stage.addEventListener("pointerdown", function (e) { down = true; moved = 0; lastX = e.clientX; vel = 0; snapTo = null; try { stage.setPointerCapture(e.pointerId); } catch (x) {} stage.classList.add("is-dragging"); });
  stage.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); rot += dx * 0.3; vel = dx * 0.3; });
  function up() { down = false; stage.classList.remove("is-dragging"); if (Math.abs(vel) < 0.3) { vel = 0; snapTo = Math.round(rot / step) * step; } }
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("click", function (e) {
    if (moved > 6) { e.preventDefault(); e.stopPropagation(); }
  }, true);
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
