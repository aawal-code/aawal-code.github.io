/* "Agentic build" intro: a terminal feed of an agent building the page, then the site assembles. Once per session. */
(function () {
  "use strict";
  var h = document.documentElement, box = document.getElementById("agent");
  if (!box) return;
  function finish() {
    try { sessionStorage.setItem("agentBuilt", "1"); } catch (e) {}
    h.classList.add("agent-go"); box.classList.add("is-done");
    setTimeout(function () { h.classList.remove("agent-on"); }, 800);
  }
  if (!h.classList.contains("agent-on")) { box.remove(); return; }
  var log = document.getElementById("agentLog"), bar = document.getElementById("agentBar");
  var lines = [
    ["pl", "$ agent build aawal-code.github.io"],
    ["hl", "plan  read brief: dev-ish, lowkey, wow"],
    ["ok", "ok    scaffold index.html css/ js/ assets/"],
    ["ok", "ok    write hero, typed role line, grid + glow"],
    ["ok", "ok    write work cylinder (5 faces)"],
    ["ok", "ok    write projects carousel, drag + snap"],
    ["ok", "ok    write experience timeline"],
    ["ok", "ok    i18n en / ar / de, rtl layout"],
    ["pl", "test  render check, desktop + phone"],
    ["ok", "ok    commit, push, pages deploy"],
    ["hl", "done  site is live. rendering..."]
  ];
  var i = 0, skipped = false;
  document.getElementById("agentSkip").addEventListener("click", function () { skipped = true; finish(); });
  function next() {
    if (skipped) return;
    if (i >= lines.length) { setTimeout(finish, 450); return; }
    var l = lines[i++], s = document.createElement("span"); s.className = l[0]; s.textContent = l[1] + "\n";
    log.appendChild(s); bar.style.width = Math.round(i / lines.length * 100) + "%";
    setTimeout(next, 260 + Math.random() * 220);
  }
  next();
})();
