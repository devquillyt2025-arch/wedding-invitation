'use strict';
/* Renderer, the sky through one wedding day, reflective water, lights and the glow pass. */
(KB => {
  const T = window.THREE;
  if (!T) return;

  /* One row per story time: -1 curtain, 0 sunrise … 4 noon (muhurtham) … 7 lantern night. */
  const DAY = [
    /* -1 */ { zen: '#0d0b2e', mid: '#3b1f5e', hor: '#e0707a', sun: '#ff9a6a', dir: [-.5, .02, -1], vis: .5, stars: .8, cloud: .5, cc: '#8a4a78', moon: 0, fog: '#4a2a55', water: '#120c28', hemiSky: '#9b86e0', hemiGround: '#3a1c34', hemi: 1.5, key: 1.4, keyColor: '#ffb08a', exp: 1.02, bloom: .6, glow: 5 },
    /*  0 */ { zen: '#2f3384', mid: '#d0708f', hor: '#ffc48a', sun: '#ffc27a', dir: [-.42, .09, -1], vis: .9, stars: .12, cloud: .75, cc: '#ff9c92', moon: 0, fog: '#d38a8c', water: '#1d1440', hemiSky: '#ffd6c4', hemiGround: '#4c2448', hemi: 1.5, key: 2.2, keyColor: '#ffd0a0', exp: 1.0, bloom: .6, glow: 14 },
    /*  1 */ { zen: '#233f86', mid: '#c06a70', hor: '#f4b870', sun: '#ffc878', dir: [-.3, .2, -1], vis: .8, stars: 0, cloud: .7, cc: '#f2a688', moon: 0, fog: '#a8646a', water: '#17143a', hemiSky: '#ffdcb6', hemiGround: '#4a2a3a', hemi: 1.15, key: 1.8, keyColor: '#ffdca4', exp: .9, bloom: .42, glow: 18 },
    /*  2 */ { zen: '#264a92', mid: '#b56f9a', hor: '#f7bf98', sun: '#ffd098', dir: [.34, .32, -1], vis: .75, stars: 0, cloud: .85, cc: '#ffd0d0', moon: 0, fog: '#a8749a', water: '#171f4c', hemiSky: '#ffe8d8', hemiGround: '#53364e', hemi: 1.2, key: 1.9, keyColor: '#ffeacc', exp: .9, bloom: .38, glow: 12 },
    /*  3 */ { zen: '#04031a', mid: '#160c42', hor: '#54246e', sun: '#c88aff', dir: [0, -.2, -1], vis: .1, stars: 1, cloud: .35, cc: '#3c2470', moon: 0, fog: '#24124a', water: '#080620', hemiSky: '#8f7ce8', hemiGround: '#1c0c30', hemi: .9, key: .5, keyColor: '#b9a6ff', exp: 1.0, bloom: .9, glow: 10 },
    /*  4 */ { zen: '#0a2f7c', mid: '#2f74c4', hor: '#f4cf96', sun: '#ffe2a0', dir: [0, .38, -1], vis: 1, stars: 0, cloud: .8, cc: '#dfeaff', moon: 0, fog: '#8e98b4', water: '#082a58', hemiSky: '#d6e8ff', hemiGround: '#6a5040', hemi: 1.15, key: 2.3, keyColor: '#fff0d0', exp: .86, bloom: .45, glow: 14 },
    /*  5 */ { zen: '#2a3578', mid: '#d4705c', hor: '#ffb866', sun: '#ffa750', dir: [-.55, .12, -1], vis: 1, stars: 0, cloud: .8, cc: '#ff9a6c', moon: 0, fog: '#c47a62', water: '#1a1238', hemiSky: '#ffd0a8', hemiGround: '#3c2040', hemi: 1.35, key: 2.7, keyColor: '#ffbf78', exp: 1.0, bloom: .55, glow: 24 },
    /*  6 */ { zen: '#10103c', mid: '#512763', hor: '#cf6458', sun: '#ff7a48', dir: [.45, .0, -1], vis: .6, stars: .55, cloud: .5, cc: '#8c3c66', moon: .4, fog: '#4c2450', water: '#0c0924', hemiSky: '#a48ce0', hemiGround: '#2a1228', hemi: 1.0, key: 1.0, keyColor: '#ff9a78', exp: 1.08, bloom: .8, glow: 34 },
    /*  7 */ { zen: '#020214', mid: '#0a0a2c', hor: '#33204e', sun: '#9a80ff', dir: [0, -.3, -1], vis: 0, stars: 1, cloud: .25, cc: '#1c1640', moon: 1, fog: '#171031', water: '#04041a', hemiSky: '#8890e8', hemiGround: '#20102c', hemi: .8, key: .65, keyColor: '#aab6ff', exp: 1.1, bloom: .85, glow: 40 }
  ];
  const COLORS = ['zen', 'mid', 'hor', 'sun', 'cc', 'fog', 'water', 'hemiSky', 'hemiGround', 'keyColor'];
  const NUMBERS = ['vis', 'stars', 'cloud', 'moon', 'hemi', 'key', 'exp', 'bloom', 'glow'];
  const rows = DAY.map(d => {
    const row = { dir: new T.Vector3(...d.dir).normalize() };
    COLORS.forEach(k => { row[k] = new T.Color(d[k]); });
    NUMBERS.forEach(k => { row[k] = d[k]; });
    return row;
  });

  const NOISE = `
    float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
    float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+11.7; a*=.5; } return s; }`;

  const SKY = `
    uniform vec3 uZen, uMid, uHor, uSun, uDir, uCC;
    uniform float uVis, uStars, uCloud, uMoon, uTime;
    vec3 skyColor(vec3 d, float detail){
      float h = max(d.y, 0.);
      vec3 col = mix(uHor, uMid, smoothstep(0., .17, h));
      col = mix(col, uZen, smoothstep(.12, .55, h));
      float s = max(dot(d, uDir), 0.);
      col += uSun * (pow(s, 8.)*.18 + pow(s, 60.)*.34 + pow(s, 600.)*.7 + smoothstep(.99925, .9996, s)*4.5) * uVis;
      if (detail > .5) {
        if (d.y > 0.) {
          vec2 uv = d.xz / (d.y + .13) * vec2(.8, 1.5) + vec2(uTime*.006, 0.);
          float c = smoothstep(.44, .8, fbm(uv + fbm(uv*1.7)*.5));
          float mask = smoothstep(.015, .09, d.y) * (1. - smoothstep(.24, .6, d.y));
          col = mix(col, uCC + uSun*pow(s, 5.)*.5*uVis, c*mask*uCloud);
        }
        if (uStars > .001 && d.y > 0.) {
          vec2 sp = d.xz / (1. + d.y) * 190.;
          vec2 cell = floor(sp), f = fract(sp) - .5;
          float r = h21(cell);
          if (r > .955) {
            vec2 off = (vec2(h21(cell+7.1), h21(cell+3.3)) - .5) * .5;
            float tw = .6 + .4*sin(uTime*(.8 + fract(r*91.)*3.) + r*40.);
            col += vec3(1., .93, .84) * smoothstep(.2, 0., length(f-off)) * tw * uStars * smoothstep(.02, .18, d.y) * 1.7;
          }
        }
        if (uMoon > .001) {
          vec3 md = normalize(vec3(-.17, .37, -.91));
          float m = dot(d, md);
          float disc = smoothstep(.99962, .9997, m);
          float bite = smoothstep(.99960, .99972, dot(d, normalize(md + vec3(.014, .009, 0.))));
          col += vec3(1., .94, .84) * (clamp(disc - bite, 0., 1.)*3. + pow(max(m, 0.), 700.)*.28) * uMoon;
        }
      }
      return col;
    }`;

  const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

  KB.createEnv = canvas => {
    const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
    if (!renderer.capabilities.isWebGL2) throw new Error('WebGL2 is needed');
    renderer.toneMapping = T.NoToneMapping;

    const scene = new T.Scene();
    scene.fog = new T.FogExp2(0x4a2a55, .0075);
    const camera = new T.PerspectiveCamera(52, 1, .1, 1200);

    /* a warm studio reflected in the gold and brass */
    const studio = KB.canvasTexture(512, 256, x => {
      const g = x.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#fff0cf'); g.addColorStop(.38, '#c98a62'); g.addColorStop(.58, '#43213c'); g.addColorStop(1, '#8a5a38');
      x.fillStyle = g; x.fillRect(0, 0, 512, 256);
      x.fillStyle = '#ffffff'; x.fillRect(60, 30, 34, 110); x.fillRect(300, 20, 18, 130);
      x.fillStyle = '#ffd596'; x.fillRect(180, 60, 60, 60); x.fillRect(420, 80, 50, 40);
    });
    studio.mapping = T.EquirectangularReflectionMapping;
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(studio).texture;
    studio.dispose(); pmrem.dispose();

    const hemi = new T.HemisphereLight(0xffffff, 0x402030, 1.4);
    const key = new T.DirectionalLight(0xffffff, 2);
    const fill = new T.DirectionalLight(0xffc9a8, .7);
    const glow = new T.PointLight(0xffb860, 20, 26, 1.7);
    scene.add(hemi, key, key.target, fill, fill.target, glow);

    const skyUniforms = {
      uZen: { value: new T.Color() }, uMid: { value: new T.Color() }, uHor: { value: new T.Color() },
      uSun: { value: new T.Color() }, uDir: { value: new T.Vector3(0, .2, -1) }, uCC: { value: new T.Color() },
      uVis: { value: 1 }, uStars: { value: 0 }, uCloud: { value: .5 }, uMoon: { value: 0 }, uTime: { value: 0 }
    };
    const sky = new T.Mesh(new T.SphereGeometry(600, 32, 20), new T.ShaderMaterial({
      uniforms: skyUniforms, side: T.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }',
      fragmentShader: NOISE + SKY + 'varying vec3 vDir; void main(){ gl_FragColor = vec4(skyColor(normalize(vDir), 1.), 1.); }'
    }));
    sky.renderOrder = -10;
    sky.frustumCulled = false;
    sky.onBeforeRender = (r, s, cam) => { sky.position.copy(cam.position); sky.updateMatrixWorld(); sky.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, sky.matrixWorld); };
    scene.add(sky);

    /* ── water with a true reflection of everything above it ── */
    const reflection = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
    const mirrorCam = new T.PerspectiveCamera();
    const textureMatrix = new T.Matrix4();
    const waterUniforms = Object.assign({
      tReflect: { value: reflection.texture }, uMatrix: { value: textureMatrix }, uReflect: { value: 1 },
      uDeep: { value: new T.Color() }, uFog: { value: new T.Color() }, uDensity: { value: .0075 }
    }, skyUniforms);
    const water = new T.Mesh(new T.PlaneGeometry(1400, 1400), new T.ShaderMaterial({
      uniforms: waterUniforms,
      vertexShader: 'uniform mat4 uMatrix; varying vec3 vW; varying vec4 vProj; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vProj = uMatrix*w; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: NOISE + SKY + `
        uniform sampler2D tReflect; uniform float uReflect, uDensity; uniform vec3 uDeep, uFog;
        varying vec3 vW; varying vec4 vProj;
        float wave(vec2 p){ return vnoise(p*.6 + uTime*vec2(.17,.12)) + .45*vnoise(p*1.6 - uTime*vec2(.21,.25)) + .18*vnoise(p*4.3 + uTime*.45); }
        void main(){
          vec2 p = vW.xz;
          float dist = length(cameraPosition - vW);
          float e = .12, h = wave(p);
          float amp = .11 / (1. + dist*.03);
          vec3 n = normalize(vec3(-(wave(p+vec2(e,0.))-h)/e*amp, 1., -(wave(p+vec2(0.,e))-h)/e*amp));
          vec3 v = normalize(cameraPosition - vW);
          float fres = .34 + .66*pow(1. - max(dot(n, v), 0.), 3.);
          vec3 r = reflect(-v, n); r.y = abs(r.y);
          vec3 refl;
          if (uReflect > .5) { vec4 q = vProj; q.xy += n.xz * q.w * .55; refl = texture2DProj(tReflect, q).rgb; }
          else refl = skyColor(r, 0.);
          vec3 col = mix(uDeep, refl, fres);
          col += uSun * pow(max(dot(r, uDir), 0.), 260.) * 2.6 * uVis;
          col = mix(col, uFog, 1. - exp(-pow(uDensity*dist*.8, 2.)));
          col = mix(col, uHor, smoothstep(170., 560., dist));
          gl_FragColor = vec4(col, 1.);
        }`
    }));
    water.rotation.x = -Math.PI / 2;
    scene.add(water);

    /* ── glow: bright areas are blurred down a mip chain and added back ── */
    const quadScene = new T.Scene();
    const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    quad.frustumCulled = false;
    quadScene.add(quad);
    const pass = (material, target) => { quad.material = material; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); };
    /* no multisampling: on integrated and phone GPUs it cost ten times the frame rate; edges are smoothed in the last pass */
    const main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType });
    const mips = Array.from({ length: 5 }, () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
    const mat = (fragmentShader, uniforms, extra) => new T.ShaderMaterial(Object.assign({ uniforms, vertexShader: QUAD, fragmentShader, depthTest: false, depthWrite: false }, extra));
    const down = mat(`
      uniform sampler2D tMap; uniform vec2 uTexel; uniform float uThreshold; varying vec2 vUv;
      vec3 get(vec2 o){ return min(texture2D(tMap, vUv + o*uTexel).rgb, vec3(12.)); }
      void main(){
        vec3 c = (get(vec2(-1,-1)) + get(vec2(1,-1)) + get(vec2(-1,1)) + get(vec2(1,1)))*.25;
        if (uThreshold > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uThreshold, uThreshold + .5, l); }
        gl_FragColor = vec4(c, 1.);
      }`, { tMap: { value: null }, uTexel: { value: new T.Vector2() }, uThreshold: { value: 0 } });
    const up = mat(`
      uniform sampler2D tMap; uniform vec2 uTexel; varying vec2 vUv;
      void main(){
        vec3 c = vec3(0.);
        for (int x=-1; x<=1; x++) for (int y=-1; y<=1; y++)
          c += texture2D(tMap, vUv + vec2(x,y)*uTexel).rgb * (x==0 ? 2. : 1.) * (y==0 ? 2. : 1.);
        gl_FragColor = vec4(c/16. * .85, 1.);
      }`, { tMap: { value: null }, uTexel: { value: new T.Vector2() } }, { blending: T.AdditiveBlending, transparent: true });
    const composite = mat(NOISE + `
      uniform sampler2D tScene, tBloom; uniform float uBloom, uExposure, uTime, uFlash; uniform vec2 uTexel; varying vec2 vUv;
      float lum(vec3 c){ float l = dot(c, vec3(.299,.587,.114)); return l / (1. + l); }
      /* FXAA: blur along an edge, never across it */
      vec3 smoothed(){
        vec3 m = texture2D(tScene, vUv).rgb;
        float nw = lum(texture2D(tScene, vUv + vec2(-1.,-1.)*uTexel).rgb), ne = lum(texture2D(tScene, vUv + vec2(1.,-1.)*uTexel).rgb);
        float sw = lum(texture2D(tScene, vUv + vec2(-1., 1.)*uTexel).rgb), se = lum(texture2D(tScene, vUv + vec2(1., 1.)*uTexel).rgb);
        float lm = lum(m), lo = min(lm, min(min(nw, ne), min(sw, se))), hi = max(lm, max(max(nw, ne), max(sw, se)));
        if (hi - lo < max(.03, hi*.1)) return m;
        vec2 dir = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));
        float shrink = max((nw + ne + sw + se) * .03, .008);
        dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + shrink), -6., 6.) * uTexel;
        return .25 * (texture2D(tScene, vUv - dir*.5).rgb + texture2D(tScene, vUv - dir*.17).rgb
                    + texture2D(tScene, vUv + dir*.17).rgb + texture2D(tScene, vUv + dir*.5).rgb);
      }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
      void main(){
        vec3 c = smoothed() + texture2D(tBloom, vUv).rgb * uBloom * .45;
        c = aces(c * uExposure * .86);
        float l = dot(c, vec3(.299,.587,.114));
        c = mix(vec3(l), c, 1.14);
        vec2 q = vUv - .5; c *= 1. - dot(q,q)*.42;
        c = pow(max(c, 0.), vec3(1./2.2));
        c = mix(c, vec3(1., .93, .78), uFlash);
        c += (h21(vUv*vec2(1271.,311.) + fract(uTime)) - .5) / 90.;
        gl_FragColor = vec4(c, 1.);
      }`, { tScene: { value: main.texture }, tBloom: { value: mips[0].texture }, uBloom: { value: .7 }, uExposure: { value: 1 }, uTime: skyUniforms.uTime, uFlash: { value: 0 }, uTexel: { value: new T.Vector2() } });

    /* ── quality steps down by itself on slower phones ── */
    const coarse = matchMedia('(pointer: coarse)').matches;
    const QUALITY = [
      { dpr: coarse ? 1.5 : 1.6, mirror: .42 },
      { dpr: 1.25, mirror: .38 },
      { dpr: 1.0, mirror: .35 },
      { dpr: .85, mirror: 0 }
    ];
    let level = 0, width = 1, height = 1;
    function resize(force) {
      const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
      if (!force && w === width && h === height) return false;
      width = w; height = h;
      const q = QUALITY[level], ratio = Math.min(devicePixelRatio || 1, q.dpr);
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      const W = Math.round(w * ratio), H = Math.round(h * ratio);
      main.setSize(W, H);
      mips.forEach((m, i) => m.setSize(Math.max(1, W >> (i + 1)), Math.max(1, H >> (i + 1))));
      if (q.mirror) reflection.setSize(Math.round(W * q.mirror), Math.round(H * q.mirror));
      waterUniforms.uReflect.value = q.mirror ? 1 : 0;
      return true;
    }
    function lowerQuality() {
      if (level >= QUALITY.length - 1) return false;
      level++;
      resize(true);
      return true;
    }
    function setQuality(n) { level = KB.clamp(n, 0, QUALITY.length - 1); resize(true); }

    const state = { dir: new T.Vector3(), exp: 1, bloom: .7, glow: 20, horizon: waterUniforms.uFog.value, night: 0 };
    function setDay(t) {
      const at = KB.clamp(t + 1, 0, rows.length - 1);
      const i = Math.min(rows.length - 2, Math.floor(at)), f = at - i;
      const a = rows[i], b = rows[i + 1];
      skyUniforms.uZen.value.lerpColors(a.zen, b.zen, f);
      skyUniforms.uMid.value.lerpColors(a.mid, b.mid, f);
      skyUniforms.uHor.value.lerpColors(a.hor, b.hor, f);
      skyUniforms.uSun.value.lerpColors(a.sun, b.sun, f);
      skyUniforms.uCC.value.lerpColors(a.cc, b.cc, f);
      skyUniforms.uDir.value.lerpVectors(a.dir, b.dir, f).normalize();
      skyUniforms.uVis.value = KB.lerp(a.vis, b.vis, f);
      skyUniforms.uStars.value = KB.lerp(a.stars, b.stars, f);
      skyUniforms.uCloud.value = KB.lerp(a.cloud, b.cloud, f);
      skyUniforms.uMoon.value = KB.lerp(a.moon, b.moon, f);
      scene.fog.color.lerpColors(a.fog, b.fog, f);
      waterUniforms.uFog.value.copy(scene.fog.color);
      waterUniforms.uDeep.value.lerpColors(a.water, b.water, f);
      hemi.color.lerpColors(a.hemiSky, b.hemiSky, f);
      hemi.groundColor.lerpColors(a.hemiGround, b.hemiGround, f);
      hemi.intensity = KB.lerp(a.hemi, b.hemi, f);
      key.color.lerpColors(a.keyColor, b.keyColor, f);
      key.intensity = KB.lerp(a.key, b.key, f);
      state.exp = KB.lerp(a.exp, b.exp, f);
      state.bloom = KB.lerp(a.bloom, b.bloom, f);
      state.glow = KB.lerp(a.glow, b.glow, f);
      state.night = skyUniforms.uStars.value;
      state.dir.copy(skyUniforms.uDir.value);
    }

    const forward = new T.Vector3(), look = new T.Vector3(), upv = new T.Vector3();
    function renderMirror(hidden) {
      const p = camera.position;
      camera.getWorldDirection(forward);
      look.copy(p).add(forward);
      upv.set(0, 1, 0).applyQuaternion(camera.quaternion);
      mirrorCam.position.set(p.x, -p.y, p.z);
      mirrorCam.up.set(upv.x, -upv.y, upv.z);
      mirrorCam.lookAt(look.x, -look.y, look.z);
      mirrorCam.far = camera.far;
      mirrorCam.updateMatrixWorld();
      mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
      textureMatrix.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1)
        .multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
      water.visible = false;
      const was = hidden.map(o => o.visible);
      hidden.forEach(o => { o.visible = false; });
      renderer.setRenderTarget(reflection);
      renderer.render(scene, mirrorCam);
      hidden.forEach((o, i) => { o.visible = was[i]; });
      water.visible = true;
    }

    function render(time, flash, notReflected) {
      skyUniforms.uTime.value = time;
      camera.updateMatrixWorld();
      if (waterUniforms.uReflect.value) renderMirror(notReflected);
      renderer.setRenderTarget(main);
      renderer.render(scene, camera);
      let source = main.texture, sw = main.width, sh = main.height;
      mips.forEach((mip, i) => {
        down.uniforms.tMap.value = source;
        down.uniforms.uTexel.value.set(.75 / sw, .75 / sh);
        down.uniforms.uThreshold.value = i === 0 ? .95 : 0;
        pass(down, mip);
        source = mip.texture; sw = mip.width; sh = mip.height;
      });
      renderer.autoClear = false;
      for (let i = mips.length - 1; i > 0; i--) {
        up.uniforms.tMap.value = mips[i].texture;
        up.uniforms.uTexel.value.set(1 / mips[i].width, 1 / mips[i].height);
        pass(up, mips[i - 1]);
      }
      renderer.autoClear = true;
      composite.uniforms.uTexel.value.set(1 / main.width, 1 / main.height);
      composite.uniforms.uBloom.value = state.bloom;
      composite.uniforms.uExposure.value = state.exp;
      composite.uniforms.uFlash.value = flash;
      pass(composite, null);
    }

    /* shaders build off the main thread where the browser can, so the gate stays responsive */
    const compile = () => { renderer.setRenderTarget(main); return renderer.compileAsync(scene, camera); };

    /* upload every mesh now, one object at a time into a single pixel, so no scene stutters on first sight */
    const warm = async () => {
      const pixel = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
      const parts = scene.children.filter(o => !o.isLight && o !== water);
      const shown = parts.map(o => o.visible);
      for (let n = 0; n < parts.length; n++) {
        parts.forEach((o, i) => { o.visible = i === n; });
        const culled = [];
        parts[n].traverse(o => { culled.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
        renderer.setRenderTarget(pixel);
        renderer.render(scene, camera);
        culled.forEach(([o, visible, frustum]) => { o.visible = visible; o.frustumCulled = frustum; });
        if (n % 4 === 3) await new Promise(done => setTimeout(done, 0));
      }
      parts.forEach((o, i) => { o.visible = shown[i]; });
      pixel.dispose();
    };

    return { compile, warm, renderer, scene, camera, hemi, key, fill, glow, state, skyUniforms, water, resize, lowerQuality, setQuality, setDay, render, QUALITY };
  };
})(window.KB || {});
