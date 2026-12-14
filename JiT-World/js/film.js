/* A small video-style player for the canvas animations on this page (js/teaser.js, js/proxy.js).
   It owns the clock: one timeline with chapter marks that can be dragged or clicked, a play/pause
   button with the time, click-to-pause on the frame, keyboard control, and captions drawn into the
   frame under the picture like burned-in subtitles.
   usage: var film = Film(rootElement, { chapters: [{t0, dur, label}], total, render(t), onSeek(t), start });
   The animation calls film.caption(ctx, band, cap) from its render to draw the caption band. */
(function () {
  "use strict";
  var FONT = "Archivo, 'Helvetica Neue', Arial, sans-serif";
  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

  /* sentences of a paragraph, for subtitles */
  function sentences(s) {
    return (s || "").replace(/([.!?])\s+(?=[A-Z0-9"“])/g, "$1\u0000").split("\u0000").filter(Boolean);
  }

  /* wrap text to a width; returns lines (at most max, the last one ellipsized) */
  function wrap(ctx, s, w, max) {
    var words = s.split(" "), lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var tryL = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(tryL).width > w && line) { lines.push(line); line = words[i]; } else line = tryL;
    }
    if (line) lines.push(line);
    if (lines.length > max) {
      lines = lines.slice(0, max);
      var last = lines[max - 1];
      while (last.length && ctx.measureText(last + "…").width > w) last = last.slice(0, -1);
      lines[max - 1] = last.replace(/[\s,;]+$/, "") + "…";
    }
    return lines;
  }

  /* layout of the frame for a given width: picture on top (never above 832 px wide), caption band below */
  function layout(w, overlay) {
    var compact = w < 560, k = clamp(w / 832, 0.62, 1);
    var picH = Math.round(Math.min(w, 832) * 480 / 832);
    var band = overlay ? 0 : compact ? 106 : Math.round(104 * k);
    var top = overlay === "top" ? (compact ? 66 : Math.round(100 * k)) : 0;   // title band above the picture
    return { compact: compact, k: k, picH: picH, band: band, top: top, h: top + picH + band };
  }

  /* draw the caption band: kicker and title on the left, the current subtitle on the right */
  function caption(ctx, r, cap) {
    var L = layout(r.w), k = L.k;
    ctx.save();
    ctx.fillStyle = "#081127"; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.fillRect(r.x, r.y, r.w, 1);
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    var ta = cap.titleAlpha == null ? 1 : cap.titleAlpha, sa = cap.lineAlpha == null ? 1 : cap.lineAlpha;
    if (L.compact) {
      var px = 14, y = r.y + 20;
      ctx.globalAlpha = ta;
      ctx.font = "700 10px " + FONT; ctx.fillStyle = "#ff8a3d";
      ctx.fillText((cap.kicker || "").toUpperCase(), r.x + px, y);
      ctx.font = "750 14px " + FONT; ctx.fillStyle = "#ffffff";
      ctx.fillText(wrap(ctx, cap.title || "", r.w - 2 * px, 1)[0] || "", r.x + px, y + 19);
      ctx.globalAlpha = sa;
      ctx.font = "500 12px " + FONT; ctx.fillStyle = "#d6def0";
      wrap(ctx, cap.line || "", r.w - 2 * px, 3).forEach(function (s, i) { ctx.fillText(s, r.x + px, y + 39 + i * 15.5); });
    } else {
      var pad = Math.round(24 * k), lw = Math.round(r.w * 0.36), top = r.y + Math.round(30 * k);
      ctx.globalAlpha = ta;
      ctx.font = "700 " + (11.5 * k).toFixed(1) + "px " + FONT; ctx.fillStyle = "#ff8a3d";
      ctx.fillText((cap.kicker || "").toUpperCase(), r.x + pad, top);
      ctx.font = "750 " + (19 * k).toFixed(1) + "px " + FONT; ctx.fillStyle = "#ffffff";
      wrap(ctx, cap.title || "", lw - pad - 12 * k, 2).forEach(function (s, i) {
        ctx.fillText(s, r.x + pad, top + 25 * k + i * 23 * k);
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(255,255,255,0.09)"; ctx.fillRect(r.x + lw, r.y + 18 * k, 1, r.h - 36 * k);
      ctx.globalAlpha = sa;
      ctx.font = "500 " + (16 * k).toFixed(1) + "px " + FONT; ctx.fillStyle = "#e3e9f6";
      var sx = r.x + lw + 22 * k, sw = r.w - lw - 22 * k - pad;
      var lines = wrap(ctx, cap.line || "", sw, 3);
      var y0 = r.y + r.h / 2 - (lines.length - 1) * 11 * k + 5 * k;
      lines.forEach(function (s, i) { ctx.fillText(s, sx, y0 + i * 22 * k); });
    }
    ctx.restore();
  }

  /* pick the subtitle line for local time l of a chapter that shows `lines` evenly over `dur` */
  function lineAt(lines, l, dur, lead) {
    lead = lead || 0.25;
    if (!lines.length) return { text: "", alpha: 1, idx: 0 };
    var span = (dur - lead) / lines.length, i = clamp(Math.floor((l - lead) / span), 0, lines.length - 1);
    var u = l - lead - i * span;
    var a = l < lead ? 0 : Math.min(1, u / 0.3, i === lines.length - 1 ? 1 : (span - u) / 0.3);
    return { text: lines[i], alpha: clamp(a, 0, 1), idx: i, progress: clamp(u / span, 0, 1) };
  }

  function Film(root, o) {
    var stage = root.querySelector(".f-stage");
    var canvas = stage.querySelector("canvas");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var self = { t: o.start || 0, playing: !reduce, visible: false, reduce: reduce, layout: layout };

    /* controls */
    var flash = el("div", "f-flash"); stage.appendChild(flash);
    var big = el("button", "f-big", ICON_PLAY); big.type = "button"; big.setAttribute("aria-label", "Play"); stage.appendChild(big);
    var bar = el("div", "f-bar");
    var btn = el("button", "f-play"); btn.type = "button";
    var time = el("span", "f-time");
    var track = el("div", "f-track");
    track.setAttribute("role", "slider"); track.tabIndex = 0; track.setAttribute("aria-label", "Seek");
    track.setAttribute("aria-valuemin", "0"); track.setAttribute("aria-valuemax", String(Math.round(o.total)));
    var rail = el("div", "f-rail"), fill = el("i", "f-fill"), knob = el("i", "f-knob"), tip = el("span", "f-tip");
    rail.appendChild(fill);
    o.chapters.forEach(function (c, i) {
      if (!i) return;
      var g = el("i", "f-gap"); g.style.left = (c.t0 / o.total * 100) + "%"; rail.appendChild(g);
    });
    track.appendChild(rail); track.appendChild(knob); track.appendChild(tip);
    var chap = el("span", "f-chap");
    bar.appendChild(btn); bar.appendChild(time); bar.appendChild(track); bar.appendChild(chap);
    root.appendChild(bar);

    function chapterAt(T) { for (var i = o.chapters.length - 1; i >= 0; i--) if (T >= o.chapters[i].t0) return i; return 0; }
    function syncUI() {
      btn.innerHTML = self.playing ? ICON_PAUSE : ICON_PLAY;
      btn.setAttribute("aria-label", self.playing ? "Pause" : "Play");
      root.classList.toggle("paused", !self.playing);
    }
    function syncTime() {
      var p = self.t / o.total * 100;
      fill.style.width = p + "%"; knob.style.left = p + "%";
      time.textContent = fmt(self.t) + " / " + fmt(o.total);
      track.setAttribute("aria-valuenow", String(Math.round(self.t)));
      track.setAttribute("aria-valuetext", fmt(self.t) + ", " + o.chapters[chapterAt(self.t)].label);
      chap.textContent = o.chapters[chapterAt(self.t)].label;
    }
    function draw() {
      var w = Math.round(stage.getBoundingClientRect().width), L = layout(w, o.overlay);
      if (canvas.style.height !== L.h + "px") { canvas.style.height = L.h + "px"; stage.style.setProperty("--ftop", L.top + "px"); }
      o.render(self.t);
      syncTime();
    }
    self.draw = draw;
    self.seek = function (T) {
      self.t = clamp(T, 0, o.total - 0.001);
      if (o.onSeek) o.onSeek(self.t);
      draw();
    };
    self.setPlaying = function (p, show) {
      self.playing = p; syncUI();
      if (show) {
        flash.innerHTML = p ? ICON_PLAY : ICON_PAUSE;
        flash.classList.remove("on"); void flash.offsetWidth; flash.classList.add("on");
      }
      if (o.onPlay) o.onPlay(p);
      draw();
    };

    /* clock */
    var raf = 0, last = 0;
    function tick(now) {
      raf = 0;
      if (!self.visible) return;
      if (last && self.playing && !scrubbing) {
        self.t += Math.min(0.1, (now - last) / 1000);
        if (self.t >= o.total) { self.t = 0; if (o.onSeek) o.onSeek(0); }   // loops, like <video loop>
      }
      last = now;
      draw();
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }

    /* interaction */
    stage.addEventListener("click", function () { self.setPlaying(!self.playing, true); });
    btn.addEventListener("click", function () { self.setPlaying(!self.playing, false); });
    var scrubbing = false;
    function seekFromX(x) { var r = rail.getBoundingClientRect(); self.seek(clamp((x - r.left) / r.width, 0, 1) * o.total); }
    track.addEventListener("pointerdown", function (e) {
      scrubbing = true; track.setPointerCapture(e.pointerId); root.classList.add("scrubbing"); seekFromX(e.clientX);
    });
    track.addEventListener("pointermove", function (e) {
      var r = rail.getBoundingClientRect(), u = clamp((e.clientX - r.left) / r.width, 0, 1), T = u * o.total;
      tip.textContent = o.chapters[chapterAt(T)].label + " · " + fmt(T);
      tip.style.left = (u * 100) + "%";
      if (scrubbing) seekFromX(e.clientX);
    });
    function endScrub() { if (scrubbing) { scrubbing = false; root.classList.remove("scrubbing"); if (o.onSeek) o.onSeek(self.t); draw(); } }
    track.addEventListener("pointerup", endScrub);
    track.addEventListener("pointercancel", endScrub);
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { self.seek(self.t + 5); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { self.seek(self.t - 5); e.preventDefault(); }
      else if (e.key === "Home") { self.seek(0); e.preventDefault(); }
      else if (e.key === " " || e.key === "k") { self.setPlaying(!self.playing, true); e.preventDefault(); }
    });
    big.addEventListener("click", function (e) { e.stopPropagation(); self.setPlaying(true, false); });

    new IntersectionObserver(function (en) {
      self.visible = en[0].isIntersecting;
      if (o.onVisible) o.onVisible(self.visible);
      if (self.visible) start();
    }, { threshold: 0.15 }).observe(canvas);
    window.addEventListener("resize", function () { if (!raf) draw(); });
    syncUI();
    draw();
    return self;
  }
  /* captions inside the picture: a lower-third title, then subtitles over the bottom of the frame */
  function overlay(ctx, r, cap) {
    var k = clamp(r.w / 832, 0.47, 1), lift = (cap.lift || 0) * k;
    ctx.save();
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    var ta = cap.titleAlpha || 0;
    if (ta > 0 && cap.title && cap.band) {
      // the headline sits in its own band above the picture, centred, at most two lines
      var B = cap.band, bfs = Math.max(17, 30 * k), bl;
      for (var n = 0; n < 6; n++) {
        ctx.font = "800 " + bfs.toFixed(1) + "px " + FONT;
        bl = wrap(ctx, cap.title, B.w - 2 * Math.max(14, 28 * k), 9);
        if (bl.length <= 2) break;
        bfs *= 0.92;
      }
      bl = wrap(ctx, cap.title, B.w - 2 * Math.max(14, 28 * k), 2);
      var blh = bfs * 1.18, by = B.y + B.h / 2 - (bl.length - 1) * blh / 2;
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = ta; ctx.fillStyle = "#ffffff";
      bl.forEach(function (s, i) { ctx.fillText(s, B.x + B.w / 2, by + i * blh); });
      ctx.restore();
      return;
    }
    if (ta > 0 && cap.title) {
      ctx.font = "800 " + Math.max(20, 40 * k).toFixed(1) + "px " + FONT;
      var px = r.x + Math.round(30 * k), lh = Math.max(23, 45 * k);
      var tl = wrap(ctx, cap.title, r.w - 2 * (px - r.x), 3);
      var top = r.y + Math.round(22 * k) + (cap.key ? lh : 0), gh = top + tl.length * lh + Math.round(34 * k) - r.y;
      var g = ctx.createLinearGradient(0, r.y, 0, r.y + gh);
      g.addColorStop(0, "rgba(6,13,34,0.86)"); g.addColorStop(0.7, "rgba(6,13,34,0.6)"); g.addColorStop(1, "rgba(6,13,34,0)");
      ctx.globalAlpha = ta; ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, gh);
      ctx.fillStyle = "#ffffff";
      var base = top + Math.max(20, 40 * k) * 0.92;
      if (cap.key) { ctx.fillStyle = "#ff8a3d"; ctx.fillText(cap.key, px, base - lh); ctx.fillStyle = "#ffffff"; }
      tl.forEach(function (s, i) { ctx.fillText(s, px, base + i * lh); });
    }
    var la = cap.lineAlpha || 0;
    if (la > 0 && cap.line) {
      var fs = Math.max(r.w < 500 ? 11.5 : 13, 19 * k), padX = Math.max(8, 14 * k), padY = Math.max(5, 8 * k), lh2 = fs * 1.32;
      ctx.font = "600 " + fs.toFixed(1) + "px " + FONT;
      var lines = wrap(ctx, cap.line, r.w * (r.w < 500 ? 0.94 : 0.84) - 2 * padX, 3);
      var bw = 0; lines.forEach(function (s) { bw = Math.max(bw, ctx.measureText(s).width); });
      bw += 2 * padX;
      var bh = lines.length * lh2 + 2 * padY - (lh2 - fs);
      var bx = r.x + (r.w - bw) / 2, byy = r.y + r.h - bh - Math.max(10, 20 * k) - lift;
      ctx.globalAlpha = la; ctx.fillStyle = "rgba(6,13,34,0.78)";
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, byy, bw, bh, 6 * k); else ctx.rect(bx, byy, bw, bh); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
      lines.forEach(function (s, i) { ctx.fillText(s, r.x + r.w / 2, byy + padY + fs * 0.9 + i * lh2); });
    }
    ctx.restore();
  }
  Film.overlay = overlay;
  Film.caption = caption;
  Film.lineAt = lineAt;
  Film.sentences = sentences;
  Film.layout = layout;
  window.Film = Film;
})();
