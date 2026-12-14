(function () {
  "use strict";

  var DATA = window.JIT_DEMOS;
  var BASE = "assets/demos/";
  var W = 832, H = 480;                     // one layer of the stacked video
  var LAYER_Y = { gen: 0, boxes: H, world: 2 * H };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Viewer: one hidden video holding three stacked layers. Each layer is painted
        to its own canvas, so the three panes can never drift out of sync. ────── */
  function Viewer(root) {
    var self = this;
    this.root = root;
    this.panes = root.querySelector(".panes");
    this.targets = Array.prototype.map.call(root.querySelectorAll("canvas[data-layer]"), function (c) {
      return { layer: c.dataset.layer, ctx: c.getContext("2d") };
    });
    this.bar = root.querySelector(".progress");
    this.barFill = this.bar.querySelector("i");
    this.playBtn = root.querySelector("[data-play]");
    this.userPaused = reduceMotion;
    this.visible = false;
    this.poster = new Image();

    var v = (this.video = document.createElement("video"));
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none";
    root.appendChild(v);

    this.playBtn.addEventListener("click", function () {
      self.userPaused = !v.paused;
      if (v.paused) self.play(); else v.pause();
    });
    this.bar.addEventListener("click", function (e) {
      if (!v.duration) return;
      var r = self.bar.getBoundingClientRect();
      v.currentTime = Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width)) * v.duration;
    });

    v.addEventListener("loadeddata", function () { self.draw(); });
    v.addEventListener("seeked", function () { self.draw(); });
    v.addEventListener("play", function () { self.syncBtn(); self.loop(); });
    v.addEventListener("pause", function () { self.syncBtn(); });
    this.poster.addEventListener("load", function () { self.draw(); });

    new IntersectionObserver(function (entries) {
      self.visible = entries[0].isIntersecting;
      if (self.visible) { self.ensureSrc(); if (!self.userPaused) self.play(); }
      else v.pause();
    }, { threshold: 0.2 }).observe(this.panes);

    this.syncBtn();
  }

  Viewer.prototype.load = function (id) {
    this.id = id;
    this.poster.src = BASE + id + ".jpg";
    this.video.removeAttribute("src");
    this.loaded = false;
    this.barFill.style.width = "0";
    this.targets.forEach(function (t) { t.ctx.clearRect(0, 0, W, H); });
    if (this.visible) { this.ensureSrc(); if (!this.userPaused) this.play(); }
  };
  Viewer.prototype.ensureSrc = function () {
    if (this.loaded || !this.id) return;
    this.loaded = true;
    this.video.src = BASE + this.id + ".mp4";
    this.video.load();
  };
  Viewer.prototype.play = function () {
    var p = this.video.play();
    if (p && p.catch) p.catch(function () {});
  };
  Viewer.prototype.syncBtn = function () {
    var paused = this.video.paused;
    this.playBtn.textContent = paused ? "Play" : "Pause";
    this.playBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
  };
  Viewer.prototype.draw = function () {
    var v = this.video, poster = this.poster;
    if (this.loaded && v.readyState >= 2) {
      this.targets.forEach(function (t) { t.ctx.drawImage(v, 0, LAYER_Y[t.layer], W, H, 0, 0, W, H); });
      if (v.duration) this.barFill.style.width = (v.currentTime / v.duration) * 100 + "%";
    } else if (poster.complete && poster.naturalWidth) {
      this.targets.forEach(function (t) { if (t.layer === "gen") t.ctx.drawImage(poster, 0, 0, W, H); });
    }
  };
  Viewer.prototype.loop = function () {
    var self = this, v = this.video;
    if (this.looping) return;
    this.looping = true;
    function tick() {
      self.draw();
      if (v.paused) { self.looping = false; return; }
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(tick);
      else requestAnimationFrame(tick);
    }
    tick();
  };

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function findItem(id) {
    for (var g = 0; g < DATA.groups.length; g++)
      for (var i = 0; i < DATA.groups[g].items.length; i++)
        if (DATA.groups[g].items[i].id === id) return DATA.groups[g].items[i];
    return { id: id, title: id, text: "" };
  }
  function arrowKeys(container, selector) {
    container.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var items = Array.prototype.slice.call(container.querySelectorAll(selector));
      var i = items.indexOf(document.activeElement);
      if (i < 0) return;
      var n = items[(i + (e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length];
      n.focus(); n.click(); e.preventDefault();
    });
  }

  /* ── Hero ── */
  (function () {
    var root = document.getElementById("hero-viewer");
    if (!root) return;
    var viewer = new Viewer(root);
    var chips = root.querySelector("[data-scenes]");
    DATA.hero.forEach(function (id, i) {
      var item = findItem(id);
      var b = el("button", { type: "button", "aria-pressed": String(i === 0), title: item.text, "aria-label": item.title });
      b.appendChild(el("img", { src: BASE + id + ".jpg", alt: "", width: 76, height: 44 }));
      b.addEventListener("click", function () {
        chips.querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        viewer.load(id);
      });
      chips.appendChild(b);
    });
    viewer.load(DATA.hero[0]);
  })();

  var selectGalleryItem = null;

  /* ── Gallery ── */
  (function () {
    var root = document.querySelector(".gallery");
    var viewer = new Viewer(document.getElementById("gallery-viewer"));
    var tabs = root.querySelector(".tabs");
    var rail = root.querySelector(".rail");
    var blurb = root.querySelector("[data-blurb]");
    var caption = root.querySelector("[data-caption]");
    var groupTabs = [];

    function showItem(item, btn) {
      rail.querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === btn)); });
      caption.textContent = "";
      caption.appendChild(el("b", {}, item.title));
      caption.appendChild(document.createTextNode(item.text));
      viewer.load(item.id);
    }
    function showGroup(group, tab, targetId) {
      tabs.querySelectorAll("button").forEach(function (o) {
        var on = o === tab;
        o.setAttribute("aria-selected", String(on));
        o.tabIndex = on ? 0 : -1;
      });
      blurb.textContent = group.blurb;
      blurb.hidden = !group.blurb;
      rail.textContent = "";
      rail.scrollTop = 0; rail.scrollLeft = 0;
      var chosen = null;
      group.items.forEach(function (item) {
        var b = el("button", { type: "button", "aria-pressed": "false" });
        b.appendChild(el("img", { src: BASE + item.id + ".jpg", alt: "", loading: "lazy", width: 96, height: 55 }));
        b.appendChild(el("span", {}, item.title));
        b.addEventListener("click", function () { showItem(item, b); });
        rail.appendChild(b);
        if (!chosen || (targetId && item.id === targetId)) chosen = [item, b];
      });
      if (chosen) showItem(chosen[0], chosen[1]);
    }
    DATA.groups.forEach(function (group, i) {
      var t = el("button", { type: "button", role: "tab", "aria-selected": "false" }, group.label);
      t.addEventListener("click", function () { showGroup(group, t); });
      tabs.appendChild(t);
      groupTabs.push({ group: group, tab: t });
      if (i === 0) showGroup(group, t);
    });
    arrowKeys(tabs, "button");

    selectGalleryItem = function (id) {
      for (var i = 0; i < groupTabs.length; i++) {
        var g = groupTabs[i].group;
        for (var j = 0; j < g.items.length; j++) {
          if (g.items[j].id === id) {
            showGroup(g, groupTabs[i].tab, id);
            var sec = document.getElementById("results");
            if (sec) sec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
            return;
          }
        }
      }
    };
  })();

  /* ── Highlights reel ── */
  (function () {
    var sec = document.getElementById("highlights");
    if (!sec || !DATA.reel) return;
    var reel = DATA.reel;
    var stage = sec.querySelector("[data-reel-toggle]");
    var video = sec.querySelector("video");
    var beatsWrap = sec.querySelector("[data-reel-beats]");
    var shots = reel.shots;
    var beatEls = [];
    var loaded = false;
    var visible = false;
    var userPaused = reduceMotion;
    var rafId = 0;

    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    shots.forEach(function (s, idx) {
      var b = el("button", {
        type: "button",
        class: "reel-beat",
        title: s.title,
        "aria-label": "Jump to " + s.title
      });
      b.style.setProperty("--w", String(s.t1 - s.t0));
      var fill = document.createElement("i");
      b.appendChild(fill);
      b.addEventListener("click", function () {
        ensureLoaded();
        video.currentTime = s.t0 + 0.01;
        syncUI(s.t0 + 0.01);
        if (video.paused && !userPaused) startPlay();
      });
      beatsWrap.appendChild(b);
      beatEls.push({ btn: b, fill: fill, shot: s, idx: idx });
    });

    function ensureLoaded() {
      if (loaded) return;
      loaded = true;
      video.src = BASE + reel.src;
      video.load();
    }

    function startPlay() {
      ensureLoaded();
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }

    function syncPausedState() {
      var paused = video.paused;
      stage.classList.toggle("is-paused", paused);
      stage.setAttribute("aria-label", paused ? "Play highlight reel" : "Pause highlight reel");
    }

    function togglePlayback() {
      userPaused = !video.paused;
      if (video.paused) {
        if (video.ended) video.currentTime = 0;
        startPlay();
      } else {
        video.pause();
      }
    }

    function syncUI(t) {
      var dur = video.duration || reel.duration;
      var cur = Math.max(0, Math.min(dur - 0.001, t));
      var idx = shots.length - 1;
      for (var i = 0; i < shots.length; i++) {
        if (cur >= shots[i].t0 && cur < shots[i].t1) { idx = i; break; }
      }
      var shot = shots[idx];

      beatEls.forEach(function (be, i) {
        be.btn.classList.toggle("is-done", i < idx);
        be.btn.classList.toggle("is-active", i === idx);
        if (i < idx) be.fill.style.width = "100%";
        else if (i > idx) be.fill.style.width = "0";
        else {
          var frac = (cur - shot.t0) / Math.max(0.01, shot.t1 - shot.t0);
          be.fill.style.width = Math.max(0, Math.min(1, frac)) * 100 + "%";
        }
      });
    }

    function tick() {
      syncUI(video.currentTime);
      if (!video.paused) rafId = requestAnimationFrame(tick);
      else rafId = 0;
    }

    video.addEventListener("play", function () { syncPausedState(); if (!rafId) tick(); });
    video.addEventListener("pause", function () { syncPausedState(); if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } });
    video.addEventListener("seeked", function () { syncUI(video.currentTime); });
    video.addEventListener("ended", function () {
      if (!userPaused && visible) {
        video.currentTime = 0;
        startPlay();
      } else {
        syncPausedState();
      }
    });

    stage.addEventListener("click", togglePlayback);
    stage.addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        togglePlayback();
      }
    });

    syncUI(0);
    syncPausedState();

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) {
        ensureLoaded();
        if (!userPaused) startPlay();
      } else {
        video.pause();
      }
    }, { threshold: 0.2 }).observe(sec);
  })();

  /* ── Same scene, different action ── */
  (function () {
    var root = document.querySelector(".whatif");
    var tabs = root.querySelector("[data-whatif-tabs]");
    var video = root.querySelector("video");
    var labels = root.querySelectorAll(".q");
    var phases = root.querySelector(".phases");
    var spans = phases.querySelectorAll("span");
    var cursor = phases.querySelector(".cursor");
    var current = null, visible = false;
    if (reduceMotion) video.controls = true;

    function layoutPhases() {
      var d = video.duration || 9.92, a = current.away;
      phases.style.setProperty("--p0", a[0] + "fr");
      phases.style.setProperty("--p1", a[1] - a[0] + "fr");
      phases.style.setProperty("--p2", Math.max(0.1, d - a[1]) + "fr");
    }
    function tick() {
      var d = video.duration || 9.92, t = video.currentTime, a = current.away;
      var p = t < a[0] ? 0 : t < a[1] ? 1 : 2;
      spans.forEach(function (s, i) { s.classList.toggle("on", i === p); });
      cursor.style.left = (t / d) * 100 + "%";
      if (!video.paused) requestAnimationFrame(tick);
    }
    function show(scene, tab) {
      current = scene;
      tabs.querySelectorAll("button").forEach(function (o) {
        var on = o === tab;
        o.setAttribute("aria-selected", String(on));
        o.tabIndex = on ? 0 : -1;
      });
      scene.actions.forEach(function (a, i) { labels[i].textContent = a; });
      video.poster = BASE + "whatif-" + scene.id + ".jpg";
      video.setAttribute("aria-label", "Four clips of the " + scene.label.toLowerCase() + " scene, one per NPC action");
      layoutPhases();
      if (visible) start(); else video.removeAttribute("src");
    }
    function start() {
      var src = BASE + "whatif-" + current.id + ".mp4";
      if (video.getAttribute("src") !== src) { video.src = src; video.load(); }
      if (!reduceMotion) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    }
    video.addEventListener("loadedmetadata", layoutPhases);
    video.addEventListener("play", tick);
    video.addEventListener("seeked", tick);

    DATA.whatif.forEach(function (scene, i) {
      var t = el("button", { type: "button", role: "tab", "aria-selected": "false" }, scene.label);
      t.addEventListener("click", function () { show(scene, t); });
      tabs.appendChild(t);
      if (i === 0) show(scene, t);
    });
    arrowKeys(tabs, "button");

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start(); else video.pause();
    }, { threshold: 0.2 }).observe(video);
  })();

  /* ── Copy BibTeX ── */
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = document.querySelector(b.dataset.copy).textContent;
      var label = b.textContent;
      function done(ok) {
        b.textContent = ok ? "Copied" : "Select the text to copy";
        setTimeout(function () { b.textContent = label; }, 1600);
      }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
  });

  /* ── Vision essay dialog ── */
  document.querySelectorAll("[data-open-dialog]").forEach(function (btn) {
    var dlg = document.getElementById(btn.dataset.openDialog);
    if (!dlg) return;
    btn.addEventListener("click", function () {
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    });
    dlg.querySelectorAll("[data-close-dialog]").forEach(function (closeBtn) {
      closeBtn.addEventListener("click", function () {
        if (typeof dlg.close === "function") dlg.close();
        else dlg.removeAttribute("open");
      });
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) {
        if (typeof dlg.close === "function") dlg.close();
        else dlg.removeAttribute("open");
      }
    });
  });
})();
