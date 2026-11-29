/* "Agentic build" intro: named agent cursors build the first screen live, Figma/Photoshop style.
   Each agent grabs a layer, drags its corner handle and resizes it into place. Once per session; skip button;
   off for reduced motion and ?noagent. The real page is the thing being built, there is no overlay screen. */
(function () {
  "use strict";
  var h = document.documentElement;
  if (!h.classList.contains("agent-on")) return;
  var $ = function (s) { return document.querySelector(s); };
  var NS = "http://www.w3.org/2000/svg";
  window.scrollTo(0, 0);

  var ui = document.createElement("div");
  ui.className = "agent-ui"; ui.setAttribute("aria-hidden", "true");
  ui.innerHTML = '<div class="ag-hud mono"><div class="ag-log" id="agLog"></div><div class="ag-row"><span class="ag-dot"></span><span id="agStat">4 agents building</span><button type="button" id="agSkip" data-hover>skip</button></div></div>';
  document.body.appendChild(ui);
  var logEl = $("#agLog"), statEl = $("#agStat");

  var AG = {
    design: { name: "design-agent", color: "#a78bfa" },
    layout: { name: "layout-agent", color: "#4da3ff" },
    type: { name: "type-agent", color: "#ff6b9a" },
    copy: { name: "copy-agent", color: "#ffc24d" }
  };
  var vw = function () { return window.innerWidth; }, vh = function () { return window.innerHeight; };
  var skipped = false, running = [], done = 0, total = 0;
  var sleep = function (ms) { return new Promise(function (r) { var t = setTimeout(r, ms); running.push(t); }); };
  var EASE = "cubic-bezier(.22,.8,.2,1)";

  function mkCursor(a) {
    var c = document.createElement("div"); c.className = "ag-cur";
    c.style.setProperty("--c", a.color);
    c.innerHTML = '<svg width="18" height="22" viewBox="0 0 18 22"><path d="M1 1l0 17 4.6-4.2 3.2 7.2 3-1.4-3.1-7 6.3-.2z" fill="' + a.color + '" stroke="#06100b" stroke-width="1.4" stroke-linejoin="round"/></svg><span>' + a.name + "</span>";
    c.style.transform = "translate(" + (a.sx) + "px," + (a.sy) + "px)";
    c.style.opacity = "0";
    ui.appendChild(c);
    a.cur = c; a.x = a.sx; a.y = a.sy;
    return c;
  }
  function moveCursor(a, x, y, ms) {
    var from = a.x, fy = a.y; a.x = x; a.y = y;
    a.cur.style.opacity = "1";
    var an = a.cur.animate([{ transform: "translate(" + from + "px," + fy + "px)" }, { transform: "translate(" + x + "px," + y + "px)" }], { duration: ms, easing: EASE, fill: "forwards" });
    return an.finished.catch(function () {});
  }
  function mkBox(a) {
    var b = document.createElement("div"); b.className = "ag-box"; b.style.setProperty("--c", a.color);
    b.innerHTML = '<i class="n"></i><i class="ne"></i><i class="e"></i><i class="se"></i><i class="s"></i><i class="sw"></i><i class="w"></i><i class="nw"></i><span class="ag-size mono"></span>';
    ui.appendChild(b); return b;
  }
  function log(a, msg) {
    var l = document.createElement("div"); l.innerHTML = '<b style="color:' + a.color + '">' + a.name + "</b> " + msg;
    logEl.appendChild(l); while (logEl.children.length > 4) logEl.removeChild(logEl.firstChild);
  }
  function unhide(el) { el.classList.remove("ag-pre"); }

  /* one drag: box + element grow from a small offset rect to the final rect while the cursor holds the corner handle */
  async function resizeStep(a, el, label, opt) {
    if (skipped) return;
    opt = opt || {};
    var r = el.getBoundingClientRect();
    if (r.width < 2) { unhide(el); return; }
    var s0 = opt.s0 || 0.45, dx = opt.dx != null ? opt.dx : -r.width * 0.12, dy = opt.dy != null ? opt.dy : r.height * 0.5 + 30;
    var sx0 = opt.fixedW ? 1 : s0, sy0 = s0;
    var L0 = r.left + dx, T0 = r.top + dy, W0 = r.width * sx0, H0 = r.height * sy0;
    var box = mkBox(a), tag = box.querySelector(".ag-size");
    var set = function (l, t, w, hh) { box.style.left = l + "px"; box.style.top = t + "px"; box.style.width = w + "px"; box.style.height = hh + "px"; tag.textContent = Math.round(w) + " \u00d7 " + Math.round(hh); };
    set(L0, T0, W0, H0);
    box.style.opacity = "0";
    await moveCursor(a, L0 + W0, T0 + H0, opt.approach || 420);
    if (skipped) { box.remove(); return; }
    box.style.opacity = "1";
    el.style.transformOrigin = "0 0";
    unhide(el);
    var D = opt.drag || 820;
    var kf = [{ transform: "translate(" + dx + "px," + dy + "px) scale(" + sx0 + "," + sy0 + ")", opacity: 0.0 }, { opacity: 1, offset: 0.12 }, { transform: "translate(0,0) scale(1,1)", opacity: 1 }];
    var ea = el.animate(kf, { duration: D, easing: EASE });
    box.animate([{ left: L0 + "px", top: T0 + "px", width: W0 + "px", height: H0 + "px" }, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" }], { duration: D, easing: EASE, fill: "forwards" });
    a.cur.animate([{ transform: "translate(" + a.x + "px," + a.y + "px)" }, { transform: "translate(" + (r.right) + "px," + (r.bottom) + "px)" }], { duration: D, easing: EASE, fill: "forwards" });
    a.x = r.right; a.y = r.bottom;
    var t0 = performance.now();
    (function loop() {
      if (skipped || performance.now() - t0 > D + 30) return;
      var bb = box.getBoundingClientRect(); tag.textContent = Math.round(bb.width) + " \u00d7 " + Math.round(bb.height);
      requestAnimationFrame(loop);
    })();
    await ea.finished.catch(function () {});
    if (skipped) { box.remove(); return; }
    tag.textContent = Math.round(r.width) + " \u00d7 " + Math.round(r.height);
    log(a, label + " " + Math.round(r.width) + "\u00d7" + Math.round(r.height));
    await sleep(160);
    box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }).finished.then(function () { box.remove(); }, function () { box.remove(); });
    done++; statEl.textContent = AGCOUNT + " agents building \u00b7 " + done + "/" + total + " layers";
  }
  var AGCOUNT = 4;

  /* marquee: drag a dashed selection over the canvas, then fill the grid + glow */
  async function marquee(a) {
    if (skipped) return;
    var grid = $(".hero-grid"), glow = $(".hero-glow");
    var x0 = 22, y0 = 78, x1 = vw() - 22, y1 = vh() - 24;
    var m = document.createElement("div"); m.className = "ag-marq"; m.style.setProperty("--c", a.color);
    m.style.left = x0 + "px"; m.style.top = y0 + "px"; m.style.width = "0px"; m.style.height = "0px"; ui.appendChild(m);
    await moveCursor(a, x0, y0, 380);
    var D = 900;
    m.animate([{ width: "0px", height: "0px" }, { width: (x1 - x0) + "px", height: (y1 - y0) + "px" }], { duration: D, easing: EASE, fill: "forwards" });
    a.cur.animate([{ transform: "translate(" + x0 + "px," + y0 + "px)" }, { transform: "translate(" + x1 + "px," + y1 + "px)" }], { duration: D, easing: EASE, fill: "forwards" });
    a.x = x1; a.y = y1;
    await sleep(D);
    if (skipped) { m.remove(); return; }
    unhide(grid); unhide(glow);
    [grid, glow].forEach(function (e) { e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out" }); });
    log(a, "fill background grid + glow");
    await sleep(200);
    m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).finished.then(function () { m.remove(); }, function () { m.remove(); });
    done++; statEl.textContent = AGCOUNT + " agents building \u00b7 " + done + "/" + total + " layers";
  }

  var pre = [".hero-grid", ".hero-glow", "#nav", ".hero-mark", ".hero-eyebrow", ".hero-title .line:nth-child(1) .word", ".hero-title .line:nth-child(2) .word", ".hero-typed", ".hero-sub", ".hero-actions", ".hero-stack", ".scroll-hint"];
  pre.forEach(function (s) { var e = $(s); if (e) e.classList.add("ag-pre"); });
  /* measure with a 0.0s settle: layout is final once fonts are in */
  function go() {
    var W = vw(), Hh = vh();
    total = 11;
    var el = function (s) { return $(s); };
    var jobs = [
      (async function () { var a = AG.design; a.sx = W * 0.5; a.sy = Hh * 0.9; mkCursor(a); await sleep(120);
        await marquee(a);
        await resizeStep(a, el(".hero-mark"), "place logo mark", { s0: 0.3, dx: 40, dy: 70 });
        await resizeStep(a, el(".scroll-hint"), "pin scroll hint", { s0: 0.5, dx: 20, dy: -50 }); })(),
      (async function () { var a = AG.layout; a.sx = W * 0.08; a.sy = Hh * 0.7; mkCursor(a); await sleep(500);
        await resizeStep(a, el("#nav"), "resize nav bar", { s0: 0.55, dx: 0, dy: 50 });
        await resizeStep(a, el(".hero-actions"), "lay out buttons", { s0: 0.4, dx: 70, dy: 60 });
        await resizeStep(a, el(".hero-stack"), "lay out stack row", { s0: 0.5, dx: -40, dy: 50 }); })(),
      (async function () { var a = AG.type; a.sx = W * 0.92; a.sy = Hh * 0.3; mkCursor(a); await sleep(900);
        await resizeStep(a, el(".hero-eyebrow"), "set eyebrow", { s0: 0.5, dx: -30, dy: 40 });
        await resizeStep(a, el(".hero-title .line:nth-child(1) .word"), "scale heading line 1", { s0: 0.4, dx: 80, dy: 80, drag: 1000 });
        await resizeStep(a, el(".hero-title .line:nth-child(2) .word"), "scale heading line 2", { s0: 0.4, dx: -60, dy: 70, drag: 1000 }); })(),
      (async function () { var a = AG.copy; a.sx = W * 0.97; a.sy = Hh * 0.75; mkCursor(a); await sleep(1500);
        await resizeStep(a, el(".hero-typed"), "write role line", { s0: 0.5, dx: 30, dy: 40 });
        await resizeStep(a, el(".hero-sub"), "write intro copy", { s0: 0.45, dx: -50, dy: 50, drag: 950 }); })()
    ];
    return Promise.all(jobs);
  }
  function finish() {
    if (finish.d) return; finish.d = 1;
    try { sessionStorage.setItem("agentBuilt", "1"); } catch (e) {}
    document.querySelectorAll(".ag-pre").forEach(unhide);
    h.classList.add("agent-done"); h.classList.remove("agent-on");
    ui.classList.add("is-out");
    setTimeout(function () { ui.remove(); }, 600);
  }
  $("#agSkip").addEventListener("click", function () {
    skipped = true; running.forEach(clearTimeout);
    document.getAnimations().forEach(function (an) { try { if (an.effect && an.effect.target && an.effect.target.closest && an.effect.target.closest(".agent-ui")) an.cancel(); } catch (e) {} });
    finish();
  });
  var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([ready, new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
    return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); });
  }).then(go).then(function () { if (skipped) return; statEl.textContent = "build complete"; return sleep(700); }).then(finish);
})();
