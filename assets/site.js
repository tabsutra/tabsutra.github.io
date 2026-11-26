/* tabSutra site script. Shared by every page; each part runs only if its element is on the page. */
(function () {
  /* Opened straight from disk (file://), a link to a folder shows the folder listing.
     Point such links at the folder's index.html. Online the links stay as they are. */
  if (location.protocol === "file:") {
    document.querySelectorAll("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      if (/^(https?:|mailto:|#)/.test(h)) return;
      var parts = h.split("#");
      if (parts[0] === "" ) return;
      if (/\/$/.test(parts[0]) || parts[0] === "." || parts[0] === "..") {
        parts[0] = parts[0].replace(/\/?$/, "/") + "index.html";
        a.setAttribute("href", parts.join("#"));
      }
    });
  }
  var NS = "http://www.w3.org/2000/svg";
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function el(name, attrs, parent) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }

  /* header: background once the page scrolls; menu button on small screens */
  var bar = document.getElementById("topbar");
  if (bar) {
    var onScroll = function () { bar.classList.toggle("scrolled", window.scrollY > 24); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    var btn = bar.querySelector(".menu-btn");
    if (btn) {
      btn.addEventListener("click", function () {
        var open = bar.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      bar.querySelectorAll(".topnav a").forEach(function (a) {
        a.addEventListener("click", function () { bar.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
      });
    }
  }

  /* home hero panel: weekly history and an 80% forecast range */
  var svg = document.getElementById("heroChart");
  if (svg) {
    var NOW = 380, END = 552, STEP = 8, r = rng(11);
    for (var g = 1; g < 4; g++) el("line", { x1: 0, y1: g * 45, x2: 560, y2: g * 45, stroke: "rgba(255,255,255,.06)" }, svg);
    var level = function (x) { return 104 + 26 * Math.sin(2 * Math.PI * x / 104) - 0.05 * (x - NOW) + 8 * Math.sin(2 * Math.PI * x / 37); };
    var d = "", last = 0;
    for (var x = 8; x <= NOW; x += STEP) { last = level(x) + (r() - 0.5) * 14; d += (x === 8 ? "M" : "L") + x + " " + last.toFixed(1) + " "; }
    el("path", { d: d, class: "t", stroke: "#8FD5CC", "stroke-width": 2.2, pathLength: 1 }, svg);
    el("line", { x1: NOW, y1: 8, x2: NOW, y2: 182, stroke: "rgba(255,255,255,.3)", "stroke-dasharray": "3 5" }, svg);
    el("text", { x: NOW + 8, y: 18, fill: "rgba(255,255,255,.5)", "font-size": 11 }, svg).textContent = "today";
    var fan = el("g", { class: "fan" }, svg);
    var mid = function (x) { var h = (x - NOW) / STEP; return level(x) + (last - level(NOW)) * Math.exp(-h / 3); };
    var band = function (width, opacity) {
      var up = "", down = [];
      for (var x = NOW; x <= END; x += STEP) {
        var h = (x - NOW) / STEP, w = width * Math.sqrt(h + 1);
        up += (x === NOW ? "M" : "L") + x + " " + (mid(x) - w).toFixed(1) + " ";
        down.unshift("L" + x + " " + (mid(x) + w).toFixed(1));
      }
      el("path", { d: up + down.join(" ") + " Z", fill: "#F4A41E", "fill-opacity": opacity }, fan);
    };
    band(9, 0.18); band(4.5, 0.32);
    var md = ""; for (var x2 = NOW; x2 <= END; x2 += STEP) md += (x2 === NOW ? "M" : "L") + x2 + " " + mid(x2).toFixed(1) + " ";
    el("path", { d: md, fill: "none", stroke: "#F8C978", "stroke-width": 2, "stroke-dasharray": "5 5" }, fan);
  }

  /* new products: every product as a point; a new one linked to its nearest neighbours */
  var sc = document.getElementById("scatter");
  if (sc) {
    var s = rng(5);
    var gauss = function () { return Math.sqrt(-2 * Math.log(s() + 1e-9)) * Math.cos(2 * Math.PI * s()); };
    var clusters = [[110, 100, 32], [380, 90, 30], [120, 290, 34], [290, 205, 26]];
    var pts = [];
    clusters.forEach(function (c) { for (var i = 0; i < 15; i++) pts.push([c[0] + gauss() * c[2], c[1] + gauss() * c[2]]); });
    var novel = [332, 186];
    var near = pts.map(function (p, i) { return [Math.hypot(p[0] - novel[0], p[1] - novel[1]), i]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 5);
    near.forEach(function (n) { var p = pts[n[1]]; el("line", { x1: novel[0], y1: novel[1], x2: p[0], y2: p[1], stroke: "#F4A41E", "stroke-opacity": 0.55, "stroke-width": 1.3 }, sc); });
    pts.forEach(function (p) { el("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5, fill: "#8FD5CC", "fill-opacity": 0.7 }, sc); });
    el("circle", { cx: novel[0], cy: novel[1], r: 16, fill: "#F4A41E", "fill-opacity": 0.12, stroke: "#F4A41E", "stroke-opacity": 0.5, "stroke-width": 1.5 }, sc);
    el("circle", { cx: novel[0], cy: novel[1], r: 7, fill: "#F4A41E" }, sc);
  }
})();
