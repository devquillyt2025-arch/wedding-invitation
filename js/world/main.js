'use strict';
/* Flies the camera from set to set as the guest scrolls, and runs the frame loop. */
(KB => {
  const root = document.documentElement;
  const canvas = document.getElementById('gl');
  const fail = error => {
    if (error) console.warn('3D world unavailable:', error.message || error);
    root.classList.add('no-gl');
    root.classList.remove('gl-ready');
    window.World = undefined;
    dispatchEvent(new Event('world-ready'));
  };
  if (!window.THREE || !KB.createEnv) return fail();
  const T = window.THREE;
  const { clamp, lerp, smooth, range } = KB;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);

  /* One viewpoint per story time (-1 … 7): what to look at, from which side, and how much must fit. */
  const Z = () => KB.Z;
  const views = () => [
    { at: [0, 5, Z().gate], az: 0, el: 0, w: 7.6, h: 10.6, full: true },
    { at: [0, 1.8, Z().hero], az: 0, el: .36, w: 8.6, h: 6.4 },
    { at: [0, 5.2, Z().sanctum], az: 0, el: .05, w: 9.4, h: 9 },
    { at: [0, 4.6, Z().couple], az: 0, el: .03, w: 8.2, h: 6.6 },
    { at: [0, 6.5, Z().union], az: 0, el: 0, w: 9, h: 8.2 },
    { at: [0, 6.9, Z().noon], az: 0, el: -.04, w: 9.4, h: 10 },
    { at: [0, 6.4, Z().mantapa], az: -.22, el: .09, w: 13, h: 14 },
    { at: [0, 5.6, Z().mantapa], az: .62, el: .3, w: 17, h: 15 },
    { at: [0, 9.5, Z().mantapa], az: -.1, el: .015, w: 19, h: 21 }
  ];

  let env, sets, VIEWS;
  let target = -1, current = -1, open = 0, openStart = 0, curtainStart = 0, paused = false, flash = 0;
  let orbit = 0, orbitGoal = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  async function start() {
    try {
      /* let the gate paint before the heavy work (the silk repaints itself when its font arrives) */
      await new Promise(done => setTimeout(done, 60));
      env = KB.createEnv(canvas);
      env.resize(true);
      sets = await KB.buildSets(env);
      VIEWS = views();
      if (params.has('q')) env.setQuality(+params.get('q'));
      env.setDay(-1);
      await env.compile();
      await env.warm();
    } catch (error) { return fail(error); }

    if (params.has('debug')) window.KBDebug = { env };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); paused = true; fail(new Error('context lost')); });
    target = current = window.Story?.time ?? -1;
    if (window.Story?.opened) { open = 1; KB.setCurtain(1); }
    window.World = api;
    requestAnimationFrame(frame);
    dispatchEvent(new Event('world-ready'));
  }

  const lookAt = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  function placeCamera(t, time, width, height) {
    const camera = env.camera;
    const wide = width / height > 1 && width >= 900;
    const aspect = width / height;
    camera.aspect = aspect;
    camera.fov = 52;
    const at = clamp(t + 1, 0, VIEWS.length - 1);
    const i = Math.min(VIEWS.length - 2, Math.floor(at)), raw = at - i;
    const f = smooth(raw);
    const va = VIEWS[i], vb = VIEWS[i + 1];
    const tan = Math.tan(camera.fov * Math.PI / 360);
    /* text sits low on phones and at the left on wide screens, so the set is framed in the free space */
    const frames = window.Story?.frames || [];
    const freeAbove = n => frames[n - 1] ?? .48;
    const fit = (v, n) => {
      const usableH = v.full ? 1 : wide ? .8 : freeAbove(n) * .98;
      const usableW = v.full ? 1 : wide ? .54 : .98;
      return Math.max(v.h / 2 / (tan * usableH), v.w / 2 / (tan * aspect * usableW));
    };
    let distance = lerp(fit(va, i), fit(vb, i + 1), f);
    lookAt.lerpVectors(a.set(...va.at), b.set(...vb.at), f);
    const az = lerp(va.az, vb.az, f) + orbit + pointer.x * .055 + Math.sin(time * .17) * .022;
    let el = lerp(va.el, vb.el, f) - pointer.y * .03 + Math.sin(time * .23) * .006;
    /* rise over whatever stands between two sets */
    const travel = Math.abs(a.z - b.z) > 1 ? Math.sin(raw * Math.PI) : 0;
    const lift = travel * (i === 0 ? 0 : 5.5);
    camera.position.set(
      lookAt.x + distance * Math.sin(az) * Math.cos(el),
      Math.max(1.1, lookAt.y + distance * Math.sin(el) + lift),
      lookAt.z + distance * Math.cos(az) * Math.cos(el));
    lookAt.y += lift * .35;
    camera.lookAt(lookAt);

    const free = i === 0 ? f : 1;
    const shiftX = wide ? -width * .19 * free : 0;
    const centre = lerp(freeAbove(Math.max(1, i)), freeAbove(i + 1), f) / 2 + .025;
    const shiftY = wide ? -height * .01 : height * (.5 - centre) * free;
    camera.setViewOffset(width, height, shiftX, shiftY, width, height);
  }

  let last = 0, time = 0, spent = 0, frames = 0, born = 0, dirty = 2;
  function frame(now) {
    if (paused && !root.classList.contains('gl-ready')) return;
    requestAnimationFrame(frame);
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016);
    const raw = last ? now - last : 16;
    last = now;
    if (paused || document.hidden) return;
    const still = reduced.matches;
    if (!still) time += dt;
    if (env.resize(false)) dirty = 2;

    /* the gate opening is a scripted move; afterwards the camera follows the scroll */
    if (openStart) {
      const s = (now - openStart) / 1000;
      KB.setCurtain(clamp((now - curtainStart) / 1900));
      current = -1 + smooth((s - .75) / 2.3);
      open = smooth((s - 1.2) / 2.8);
      if (s > 4.2) { openStart = 0; open = 1; }
      else if (s > 1.6 && target > .02) openStart = 0, open = 1, KB.setCurtain(1);
    } else if (still) {
      current = Math.round(target);
    } else {
      current += (target - current) * (1 - Math.exp(-dt * 4.2));
      if (target >= 0) open = Math.min(1, open + dt * .5);
    }

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    if (current < 4.5) orbitGoal = 0;
    orbit += (orbitGoal - orbit) * Math.min(1, dt * 6);
    flash = Math.max(0, flash - dt * .9);

    env.setDay(current);
    placeCamera(current, time, canvas.clientWidth, canvas.clientHeight);
    const camera = env.camera;
    sets.update({ t: current, time, dt: still ? 0 : dt, open: still && target >= 0 ? 1 : open, still, camera });

    /* lights travel with the set being shown */
    const v = VIEWS[clamp(Math.round(current) + 1, 0, VIEWS.length - 1)];
    env.glow.position.set(v.at[0], v.at[1] * .6 + 1.4, v.at[2] + 3);
    env.glow.intensity += (env.state.glow - env.glow.intensity) * Math.min(1, dt * 4);
    const sun = env.state.dir;
    env.key.target.position.copy(lookAt);
    env.key.position.copy(lookAt).add(a.set(sun.x * 1.6 - .25, Math.max(.45, sun.y + .35), .55).multiplyScalar(30));
    env.fill.target.position.copy(lookAt);
    env.fill.position.copy(camera.position).add(b.set(6, 4, 0));

    env.render(time, flash * .5, sets.notReflected);
    if (dirty > 0 && --dirty === 0) root.classList.add('gl-ready');

    /* step the quality down if frames stay slow: judged every two seconds, ignoring stalls */
    born = born || now;
    if (!params.has('q') && !openStart && now - born > 2500 && raw < 500) {
      frames++;
      spent += raw;
      if (spent > 2000) {
        if (spent / frames > 27) env.lowerQuality();
        frames = spent = 0;
      }
    }
  }

  const ray = new T.Raycaster(), ndc = new T.Vector2();
  const api = {
    setTime(t) { target = t; },
    openGate(instant) {
      if (instant) { KB.setCurtain(1); openStart = 0; current = target = 0; open = 1; return; }
      openStart = curtainStart = performance.now();
      flash = .5;
      setTimeout(() => sets.burst.shower(env.camera, 1), 250);
    },
    bless() {
      if (reduced.matches) return;
      sets.burst.shower(env.camera, 1.2);
      flash = .22;
    },
    burstAt(x, y) {
      if (reduced.matches) return;
      const r = canvas.getBoundingClientRect();
      ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2);
      ray.setFromCamera(ndc, env.camera);
      sets.burst.at(ray.ray.at(9, new T.Vector3()));
    },
    orbit(delta) { if (current > 4.5) orbitGoal = clamp(orbitGoal - delta * 3.2, -1.5, 1.5); },
    pause(value) { paused = value; last = 0; }
  };

  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    pointer.tx = e.clientX / innerWidth * 2 - 1;
    pointer.ty = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });
  addEventListener('deviceorientation', e => {
    if (e.gamma === null || reduced.matches) return;
    pointer.tx = range(e.gamma, -35, 35) * 2 - 1;
    pointer.ty = range(e.beta, 20, 80) * 2 - 1;
  }, { passive: true });

  start();
})(window.KB || {});
