/* "Watch a world grow": replays of logged construction runs in the box world alone.
   The replay starts when the user starts walking (blocks built before that rise together at the
   start); every later 16 m block appears at the time the agent committed it in the run.
   Data: assets/grow/*.js
   (from tools/build_grow.py). three.js r180 (MIT) is loaded only when the section is near. */
(function () {
"use strict";
// Plain <script> loading throughout, so the page also works when index.html is opened straight
// from disk (file://), where module scripts and fetch() are blocked.
const root = document.getElementById("grow-viewer");
if (root) init();

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error("could not load " + src));
    document.head.appendChild(el);
  });
}

function init() {
  const $ = sel => root.querySelector(sel);
  const host = $(".g-3d"), map = $(".g-map"), seek = $(".g-seek");
  const playBtn = $("[data-g-play]"), phase = $(".g-phase"), timeEl = $(".g-time");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BLOCK = 16, RISE = 0.7;

  let THREE = null, OrbitControls = null, started = false, visible = false;
  let index = [], scene = "grassland-to-lake", speed = 1.4;
  let renderer, world, camera, controls, construction;
  let model = null, run = null, chunks = [], heights = new Map();
  let t = 0, playing = false, userPaused = reduce, shown = 0, following = true, dirty = true, loading = 0, rising = 0;
  const cache = new Map();

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible && !started) { started = true; boot().catch(fail); }
    if (!visible) setPlaying(false);
    else if (model && !userPaused && t < run.duration) setPlaying(true);
  }, { rootMargin: "200px 0px", threshold: 0 }).observe(root);

  async function boot() {
    phase.textContent = "Loading";
    await Promise.all([loadScript("js/vendor/three.bundle.js"), loadScript("assets/grow/index.js")]);
    THREE = window.JIT_THREE.THREE; OrbitControls = window.JIT_THREE.OrbitControls; index = window.JIT_GROW_INDEX;
    setupScene();
    setupUI();
    await load();
  }

  function setupScene() {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.domElement.setAttribute("aria-label", "Box world built by the agents, block by block");
    host.prepend(renderer.domElement);
    world = new THREE.Scene();
    world.background = new THREE.Color(0xe3e9f2);
    world.fog = new THREE.Fog(0xe3e9f2, 120, 420);
    world.add(new THREE.HemisphereLight(0xf6f8ff, 0x7b876b, 1.5));
    const sun = new THREE.DirectionalLight(0xfff3dc, 1.6);
    sun.position.set(-125, -105, 190);
    world.add(sun);
    camera = new THREE.PerspectiveCamera(47, 1, 0.15, 900);
    camera.up.set(0, 0, 1);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.minDistance = 8;
    controls.maxDistance = 440;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.addEventListener("change", () => { dirty = true; });
    construction = new THREE.Group();
    world.add(construction);
    const grid = new THREE.GridHelper(1200, 75, 0xd2dae6, 0xd2dae6);
    grid.material.transparent = true;
    grid.material.opacity = 0.55;
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -0.2;
    world.add(grid);

    new ResizeObserver(() => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (model) drawMap(poseAt(t));
      dirty = true;
    }).observe(host);

    let last = performance.now();
    renderer.setAnimationLoop(now => {
      const dt = Math.min((now - last) / 1000, 0.15);
      last = now;
      if (playing && run) {
        update(t + dt * Number($(".g-rate").value));
        if (t >= run.duration) { setPlaying(false); userPaused = true; }
      } else if (rising) update(t);
      if (dirty && visible) { renderer.render(world, camera); dirty = false; }
    });
  }

  const cube = () => (cube.g ||= new THREE.BoxGeometry(1, 1, 1));
  function tileGroup(row) {
    const [, , when, objects, floors] = row;
    const group = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial();
    const tf = new THREE.Object3D(), tint = new THREE.Color();
    if (objects.length) {
      const box = new THREE.InstancedMesh(cube(), mat, objects.length);
      objects.forEach(([x, y, z, sx, sy, sz, yaw, pitch, roll, color], i) => {
        tf.position.set(x, y, z);
        tf.scale.set(sx, sy, sz);
        tf.rotation.set(roll * Math.PI / 180, pitch * Math.PI / 180, yaw * Math.PI / 180, "ZYX");
        tf.updateMatrix();
        box.setMatrixAt(i, tf.matrix);
        box.setColorAt(i, tint.setHex(color));
      });
      group.add(box);
    }
    const v = [], c = [], idx = [];
    for (const [color, poly] of floors) {
      tint.setHex(color);
      const off = v.length / 3;
      for (const [x, y, z] of poly) { v.push(x, y, z); c.push(tint.r, tint.g, tint.b); }
      for (const face of THREE.ShapeUtils.triangulateShape(poly.map(([x, y]) => new THREE.Vector2(x, y)), []))
        for (const k of face) idx.push(k + off);
    }
    if (idx.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      group.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    }
    group.visible = false;
    return { when, group };
  }

  function poseAt(time) {
    const d = Math.min(model.length, Math.max(0, (time - run.boot) * run.speed));
    const s = model.segments.find(q => d < q.start + q.length) ?? model.segments.at(-1);
    const k = d - s.start;
    return { distance: d, x: s.x + s.dx * k, y: s.y + s.dy * k, heading: Math.atan2(s.dy, s.dx) };
  }

  const target = () => (target.v ||= new THREE.Vector3());
  const prev = () => (prev.v ||= new THREE.Vector3());
  function look(pose, reset) {
    if (following) {
      const z = heights.get(`${Math.floor(pose.x / BLOCK)},${Math.floor(pose.y / BLOCK)}`) ?? model.ground;
      const want = target().set(pose.x + 9 * Math.cos(pose.heading), pose.y + 9 * Math.sin(pose.heading), z + 3);
      if (reset) {
        camera.position.set(want.x - 30 * Math.cos(pose.heading) + 14 * Math.sin(pose.heading),
                            want.y - 30 * Math.sin(pose.heading) - 14 * Math.cos(pose.heading), want.z + 30);
        controls.target.copy(want);
      } else {
        const drift = want.clone().sub(prev());
        camera.position.add(drift);
        controls.target.add(drift);
      }
      prev().copy(want);
    } else if (reset) {
      const [x0, y0, x1, y1] = model.bounds;
      controls.target.set((x0 + x1) / 2, (y0 + y1) / 2, model.ground);
      const s = Math.max(x1 - x0, y1 - y0) + 60;
      camera.position.copy(controls.target).add(new THREE.Vector3(-0.36 * s, -0.58 * s, 0.82 * s));
    }
    controls.update();
  }

  function fit(canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) {
      canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(k, 0, 0, k, 0, 0);
    return { ctx, w, h };
  }

  function drawMap(pose) {
    const { ctx, w, h } = fit(map);
    if (!w || !h) return;
    const [x0, y0, x1, y1] = model.bounds;
    const s = Math.min((w - 20) / (x1 - x0 + 76), (h - 20) / (y1 - y0 + 76));
    const px = x => w / 2 + (x - (x0 + x1) / 2) * s;
    const py = y => h / 2 - (y - (y0 + y1) / 2) * s;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#e4eaf3"; ctx.lineWidth = 0.6;
    ctx.beginPath();
    const cx = Math.floor((x0 + x1) / 2 / BLOCK), cy = Math.floor((y0 + y1) / 2 / BLOCK);
    const rx = Math.ceil(w / (s * BLOCK) / 2) + 1, ry = Math.ceil(h / (s * BLOCK) / 2) + 1;
    for (let j = cx - rx; j <= cx + rx; j++) { ctx.moveTo(px(j * BLOCK), 0); ctx.lineTo(px(j * BLOCK), h); }
    for (let j = cy - ry; j <= cy + ry; j++) { ctx.moveTo(0, py(j * BLOCK)); ctx.lineTo(w, py(j * BLOCK)); }
    ctx.stroke();
    for (let i = 0; i < shown; i++) {
      const [x, y, when] = model.chunks[i];
      ctx.fillStyle = t - when < 1.5 ? "#e8641a" : "#9fb6e8";
      ctx.fillRect(px(x * BLOCK) + 0.5, py((y + 1) * BLOCK) + 0.5, BLOCK * s - 1, BLOCK * s - 1);
    }
    ctx.strokeStyle = "#0f1f40"; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]);
    ctx.beginPath();
    model.route.forEach(([x, y], i) => i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y)));
    ctx.stroke(); ctx.setLineDash([]);
    const x = px(pose.x), y = py(pose.y), a = -pose.heading, half = Math.PI * 37.5 / 180;
    ctx.fillStyle = "rgba(27,79,216,0.16)"; ctx.strokeStyle = "#1b4fd8"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 30 * s, a - half, a + half); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#0f1f40"; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill();
  }

  function update(time, reset = false) {
    if (!model) return;
    t = Math.max(run.boot, Math.min(time, run.duration));
    while (shown < chunks.length && chunks[shown].when <= t) chunks[shown++].group.visible = true;
    while (shown > 0 && chunks[shown - 1].when > t) chunks[--shown].group.visible = false;
    // newly committed blocks rise out of the ground
    rising = 0;
    for (let i = 0; i < shown; i++) {
      const k = Math.min(1, (t - chunks[i].when) / RISE);
      chunks[i].group.scale.z = Math.max(0.02, 1 - Math.pow(1 - k, 3));
      if (k < 1) rising++;
    }
    const pose = poseAt(t);
    look(pose, reset);
    drawMap(pose);
    const onFoot = t >= run.boot;
    const i = Math.min(model.coverage.length - 1, Math.max(0, Math.floor((t - run.boot) * run.hz + 1e-7)));
    root.querySelector('[data-m="built"]').textContent = String(shown);
    root.querySelector('[data-m="coverage"]').textContent = onFoot ? (model.coverage[i] / 100).toFixed(0) + "%" : "—";
    root.querySelector('[data-m="distance"]').textContent = pose.distance.toFixed(0) + " m";
    phase.textContent = t >= run.duration ? "Route complete" : "Walking at " + run.speed + " m/s";
    timeEl.textContent = (t - run.boot).toFixed(0) + " / " + (run.duration - run.boot).toFixed(0) + " s";
    seek.value = t;
    seek.style.setProperty("--p", ((t - run.boot) / (run.duration - run.boot)) * 100 + "%");
    dirty = true;
  }

  function setPlaying(on) {
    playing = on && !!model;
    playBtn.textContent = playing ? "Pause" : "Play";
    playBtn.setAttribute("aria-label", playing ? "Pause replay" : "Play replay");
  }

  async function data(rec) {
    if (!cache.has(rec.file)) cache.set(rec.file, loadScript("assets/grow/" + rec.file).then(() => window.JIT_GROW[rec.file]));
    return cache.get(rec.file);
  }

  async function load() {
    const seq = ++loading;
    const rec = index.find(r => r.scene === scene && r.speed === speed) ?? index.find(r => r.scene === scene);
    setPlaying(false);
    phase.textContent = "Loading";
    const d = await data(rec);
    if (seq !== loading) return;
    for (const { group } of chunks) group.traverse(o => { if (o.geometry && o.geometry !== cube()) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
    construction.clear();
    run = rec;
    let length = 0;
    const segments = d.route.slice(0, -1).map(([x, y], i) => {
      const [nx, ny] = d.route[i + 1], size = Math.hypot(nx - x, ny - y);
      const s = { x, y, dx: (nx - x) / size, dy: (ny - y) / size, start: length, length: size };
      length += size;
      return s;
    });
    heights = new Map();
    for (const [x, y, , , floors] of d.chunks) {
      const z = floors.flatMap(([, p]) => p.map(q => q[2])).sort((a, b) => a - b);
      if (z.length) heights.set(`${x},${y}`, z[Math.floor(z.length / 2)]);
    }
    const xs = d.route.map(p => p[0]), ys = d.route.map(p => p[1]);
    model = { ...d, length, segments, bounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
              ground: heights.values().next().value ?? 0 };
    chunks = d.chunks.map(tileGroup);
    // the replay starts when the walk starts: blocks built before then all rise at t = boot
    chunks.forEach((c, i) => { c.when = Math.max(c.when, rec.boot); d.chunks[i][2] = c.when; });
    chunks.forEach(({ group }) => construction.add(group));
    shown = 0;
    seek.min = run.boot;
    seek.max = run.duration;
    root.querySelector('[data-m="ready"]').textContent = (run.ready * 100).toFixed(1) + "%";
    root.querySelectorAll("[data-g-scene]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.gScene === scene)));
    root.querySelectorAll("[data-g-speed]").forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.gSpeed) === run.speed)));
    update(reduce ? run.duration : run.boot, true);
    if (visible && !userPaused) setPlaying(true);
    const other = index.find(r => r.scene !== scene && r.speed === speed);
    if (other) data(other);
  }

  function setupUI() {
    const scenes = [...new Map(index.map(r => [r.scene, r.title]))];
    const box = $("[data-g-scenes]");
    scenes.forEach(([id, title]) => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.gScene = id; b.textContent = title;
      b.addEventListener("click", () => { if (scene !== id) { scene = id; userPaused = false; load().catch(fail); } });
      box.appendChild(b);
    });
    root.querySelectorAll("[data-g-speed]").forEach(b => b.addEventListener("click", () => {
      const v = Number(b.dataset.gSpeed);
      if (v !== speed) { speed = v; userPaused = false; load().catch(fail); }
    }));
    playBtn.addEventListener("click", () => {
      if (!run) return;
      if (t >= run.duration) update(run.boot, true);
      userPaused = playing;
      setPlaying(!playing);
    });
    $("[data-g-restart]").addEventListener("click", () => { update(run.boot, true); userPaused = false; setPlaying(true); });
    seek.addEventListener("input", () => { setPlaying(false); userPaused = true; update(Number(seek.value)); });
    root.querySelectorAll("[data-g-view]").forEach(b => b.addEventListener("click", () => {
      following = b.dataset.gView === "follow";
      root.querySelectorAll("[data-g-view]").forEach(o => o.setAttribute("aria-pressed", String(o === b)));
      update(t, true);
    }));
  }

  function fail(ex) {
    setPlaying(false);
    phase.textContent = "Could not load the replay" + (ex && ex.message ? ": " + ex.message : "");
  }
}
})();
