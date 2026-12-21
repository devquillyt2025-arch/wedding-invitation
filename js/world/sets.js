'use strict';
/* The eight sets along the path, plus everything that drifts, rises and bursts. */
(KB => {
  const T = window.THREE;
  if (!T) return;

  /* far enough apart that a short phone, which pushes the camera back, never catches the set behind */
  const Z = KB.Z = { gate: 24, hero: 0, sanctum: -46, couple: -90, union: -134, noon: -180, mantapa: -234 };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const { rand, range, smooth, lerp, clamp } = KB;

  /* built one set at a time, breathing in between, so taps are still answered while it loads */
  KB.buildSets = async env => {
    const breathe = () => new Promise(done => setTimeout(done, 0));
    const { scene } = env;
    const { mat, shapes } = KB;
    const uniforms = { uTime: env.skyUniforms.uTime, uScale: { value: 600 } };
    const glowTex = KB.glowTexture();
    const updates = [];
    const notReflected = [];

    /* point sprites are sized in world units, for whichever target is being drawn */
    const sized = points => {
      points.onBeforeRender = (renderer, s, camera) => {
        const rt = renderer.getRenderTarget();
        uniforms.uScale.value = (rt ? rt.height : renderer.domElement.height) * camera.projectionMatrix.elements[5] * .5;
        points.material.uniformsNeedUpdate = true;
      };
      return points;
    };
    const sprite = (color, size, opacity = 1) => {
      const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
      s.scale.setScalar(size);
      return s;
    };
    const hdr = (r, g, b) => new T.MeshBasicMaterial({ color: new T.Color(r, g, b) });
    const additive = o => new T.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }, o));
    const set = (from, to) => {
      const group = new T.Group();
      scene.add(group);
      updates.push(c => { group.visible = c.t > from && c.t < to; });
      return group;
    };

    await breathe();
    /* ══ the antarpata, hung in a carved gateway ══ */
    {
      const group = set(-2, .9);
      const bag = new KB.Bag(), flames = new KB.Flames();
      const z = Z.gate;
      for (const side of [-1, 1]) {
        pillar(bag, side * 3.85, 0, z, 8.4, .46);
        KB.lampStand(bag, flames, [side * 4.6, 0, z + 1.6], .62);
        for (let i = 0; i < 3; i++) {
          const x = side * (3.25 - i * .28);
          KB.garland(bag, KB.line([x, 8.7, z + .45], [x, 5.6 + i * .8 + rand(-.3, .3), z + .45]), .1, KB.JASMINE);
          bag.add(mat.bloom, shapes.marigold, { p: [x, 5.45 + i * .8, z + .45], s: .15, color: '#c4123c' });
        }
      }
      arch(bag, 0, 8.25, z, 7.6, 1.7, mat.gold, '#d9a54a');
      bag.add(mat.stone, shapes.box, { p: [0, 10.15, z], s: [9.2, .42, 1], color: '#b8865e' });
      bag.add(mat.gold, shapes.box, { p: [0, 10.42, z], s: [9.5, .14, 1.15], color: '#e2b45a' });
      for (let i = 0; i < 15; i++) kalash(bag, -4.2 + i * .6, 10.5, z, .22);
      for (let i = 0; i <= 24; i++) bag.add(mat.leaf, KB.leaf(.62, .14), { p: [-3.6 + i * .3, 9.95, z + .56], r: [0, rand(-.4, .4), rand(-.12, .12)] });
      KB.garland(bag, KB.sag([-3.8, 9.75, z + .6], [0, 9.75, z + .6], .55), .15, KB.MARIGOLD);
      KB.garland(bag, KB.sag([0, 9.75, z + .6], [3.8, 9.75, z + .6], .55), .15, KB.MARIGOLD);
      bag.add(mat.stone, shapes.box, { p: [0, -.1, z + .4], s: [9.6, .5, 2.2], color: '#8a5f4c' });
      bag.build(group);
      group.add(sized(flames.build(uniforms)));

      const silk = KB.canvasTexture(1024, 1280, drawSilk);
      /* paint it again once the Kannada web font is really there */
      document.fonts?.load('700 150px "Noto Serif Kannada"', 'ಶ್ರೀ').then(() => {
        drawSilk(silk.image.getContext('2d'), 1024, 1280);
        silk.needsUpdate = true;
      }).catch(() => {});
      const drop = { value: 0 };
      const curtain = new T.Mesh(new T.PlaneGeometry(6.9, 8.6, 90, 90), new T.ShaderMaterial({
        uniforms: { map: { value: silk }, uDrop: drop, uTime: uniforms.uTime },
        transparent: true, side: T.DoubleSide,
        vertexShader: `
          uniform float uDrop, uTime; varying vec2 vUv; varying float vShade;
          void main(){
            vUv = uv; vec3 p = position;
            float d = uDrop*uDrop*(3.-2.*uDrop);
            float edge = p.x/3.45, arc = sin(uDrop*3.14159);
            float y = p.y - d*9.6 - arc*(1.-edge*edge)*.7;
            float under = max(-4.25 - y, 0.);
            y = max(y, -4.25) + .02*sin(under*11.)*min(under, 1.);
            float wind = sin(uTime*1.4 + p.x*1.3 + p.y*.7)*.07*(1.-uv.y*.7);
            p.z += (sin(p.x*4.6)*.13 + sin(p.x*10.3+1.7)*.035)*(1.+d*1.6) + wind + sin(under*5.)*min(under,1.)*.4 + sin(p.y*2.4 + uDrop*15.)*.26*arc;
            p.y = y;
            vShade = .84 + .22*cos(p.x*4.6) + .07*cos(p.x*10.3+1.7);
            gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
          }`,
        fragmentShader: `
          uniform sampler2D map; uniform float uDrop, uTime; varying vec2 vUv; varying float vShade;
          void main(){
            vec3 c = texture2D(map, vUv).rgb;
            float gold = smoothstep(.12, .4, c.g);
            float sheen = pow(max(0., sin((vUv.x*1.4 + vUv.y)*3.2 - uTime*.9)), 24.);
            c = c*vShade*(1.04 - gold*.18) + gold*c*sheen*1.6 + sheen*vec3(.05,.015,.008);
            gl_FragColor = vec4(c, 1. - smoothstep(.82, 1., uDrop));
          }`
      }));
      curtain.position.set(0, 4.55, z + .12);
      group.add(curtain);
      const rod = new T.Mesh(new T.CylinderGeometry(.09, .09, 7.2, 12), mat.gold);
      paintSolid(rod.geometry, '#e8b857');
      rod.rotation.z = Math.PI / 2;
      for (const side of [-1, 1]) {
        const knob = new T.Mesh(shapes.ball, hdr(1.4, .95, .35));
        knob.scale.setScalar(.2);
        knob.position.y = side * 3.65;
        rod.add(knob);
      }
      group.add(rod);
      KB.setCurtain = d => {
        drop.value = d;
        const k = d * d * (3 - 2 * d);
        rod.position.set(0, Math.max(.45, 8.9 - k * 9.6), z + .2);
        rod.visible = curtain.visible = d < .999;
      };
      KB.setCurtain(0);
    }

    await breathe();
    /* ══ sunrise: the great lotus ══ */
    {
      const group = set(-2, 1.6);
      const lotus = KB.lotus(1.22);
      lotus.position.set(0, .46, Z.hero);
      group.add(lotus);
      const bag = new KB.Bag(), pad = KB.pad();
      [[-6.4, -2.5, .38], [6.8, -3.8, .44], [-4.9, 4.2, .26], [5.3, 3.6, .3], [-9.5, -9, .5], [9.8, -10, .46]]
        .forEach(([x, z, s]) => KB.lotusInto(bag, x, .08, Z.hero + z, s, rand(.45, .75), ['#fff5ea', '#ffa9c2', '#e2497f']));
      [[0, 0, 4.6], [-7, -2, 1.7], [6.5, -3.4, 2], [-4.4, 4.8, 1.3], [5.8, 4.1, 1.5], [-9.8, -8.6, 1.9], [10, -9.6, 1.8], [-3.6, -6.4, 1.4], [4.1, -7.2, 1.2], [-11, 1, 1.5], [11.4, 2.4, 1.6]]
        .forEach(([x, z, s]) => bag.add(mat.leaf, pad, { p: [x, rand(0, .02), Z.hero + z], r: [0, rand(0, 6), 0], s: [s, s, s] }));
      bag.build(group);
      const heart = sprite('#ffc46a', 6, .55);
      heart.position.set(0, 2.1, Z.hero);
      group.add(heart);
      updates.push(c => {
        if (!group.visible) return;
        lotus.setBloom(clamp(c.open * .92 + .08 * Math.sin(c.time * .5)));
        lotus.rotation.y = c.time * .06 + c.t * .5;
        heart.material.opacity = .3 + .2 * c.open + .05 * Math.sin(c.time * 2);
      });
    }

    await breathe();
    /* ══ the sanctum: prabhavali, shankha, chakra and the purna kumbha ══ */
    {
      const group = set(-.4, 2.5);
      const z = Z.sanctum;
      const bag = new KB.Bag(), flames = new KB.Flames();
      [[6.2, .5, .25, '#8c6152'], [5.3, .45, .72, '#a8765e'], [4.5, .4, 1.14, '#bf8c68']].forEach(([r, h, y, color]) => {
        bag.add(mat.stone, new T.CylinderGeometry(r, r + .15, h, 40), { p: [0, y, z], color });
        bag.add(mat.gold, new T.TorusGeometry(r + .02, .05, 6, 80), { p: [0, y + h / 2, z], r: [Math.PI / 2, 0, 0], color: '#e6b85e' });
      });
      const cy = 5.3, R = 4.1;
      for (let i = 0; i <= 44; i++) {
        const a = -.55 + i / 44 * (Math.PI + 1.1);
        const x = Math.cos(a), y = Math.sin(a);
        bag.add(mat.gold, new T.ConeGeometry(.15, i % 2 ? .5 : .82, 8), { p: [x * (R + .45), cy + y * (R + .45), z - .6], r: [0, 0, a - Math.PI / 2], color: i % 2 ? '#ffd27a' : '#f0a83c' });
        bag.add(mat.gold, shapes.ball, { p: [x * (R - .02), cy + y * (R - .02), z - .34], s: .11, color: '#ffe3a0' });
      }
      const arc = Math.PI + 1.1;
      bag.add(mat.gold, new T.TorusGeometry(R, .26, 10, 120, arc), { p: [0, cy, z - .6], r: [0, 0, -.55], color: '#e1ab4c' });
      bag.add(mat.gold, new T.TorusGeometry(R - .46, .08, 8, 110, arc), { p: [0, cy, z - .6], r: [0, 0, -.55], color: '#ffd47e' });
      for (const side of [-1, 1]) {
        pillar(bag, side * (Math.cos(-.55) * R), 1.3, z - .6, cy + Math.sin(-.55) * R - 1.3, .26);
        KB.lampStand(bag, flames, [side * 5.5, .5, z + 1.2], .95);
      }
      KB.garland(bag, KB.sag([-3.9, 7.4, z], [0, 9.3, z - .2], .6), .15, KB.MARIGOLD);
      KB.garland(bag, KB.sag([0, 9.3, z - .2], [3.9, 7.4, z], .6), .15, KB.MARIGOLD);
      kumbha(bag, 0, 1.34, z + .5, 1.25);
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2, x = Math.cos(a) * 5, zz = z + Math.sin(a) * 5;
        KB.diya(bag, [x, .95, zz], .3);
        flames.add(x, 1.28, zz, .62);
      }
      bag.build(group);
      group.add(sized(flames.build(uniforms)));

      const halo = new T.Mesh(new T.PlaneGeometry(7.4, 7.4), additive({ map: KB.mandalaTexture('#ffc466'), color: new T.Color(.9, .66, .4), opacity: .7 }));
      halo.position.set(0, cy, z - .9);
      group.add(halo);
      const core = sprite('#ffb551', 8, .5);
      core.position.set(0, cy, z - 1.1);
      group.add(core);

      /* chakra */
      const chakra = new T.Group(), cb = new KB.Bag();
      cb.add(mat.gold, new T.TorusGeometry(.8, .11, 10, 48), { color: '#ffcf6a' });
      cb.add(mat.gold, new T.TorusGeometry(.58, .035, 8, 40), { color: '#ffe3a0' });
      cb.add(mat.gold, new T.TorusGeometry(.2, .08, 8, 24), { color: '#ffcf6a' });
      cb.add(mat.gold, shapes.ball, { s: .1, color: '#ff6a4a' });
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        cb.add(mat.gold, new T.CylinderGeometry(.028, .05, .62, 6), { p: [Math.cos(a) * .48, Math.sin(a) * .48, 0], r: [0, 0, a - Math.PI / 2], color: '#f7bd52' });
        cb.add(mat.gold, new T.ConeGeometry(.09, .34, 6), { p: [Math.cos(a) * 1.04, Math.sin(a) * 1.04, 0], r: [0, 0, a - Math.PI / 2], color: '#ffb13c' });
      }
      cb.build(chakra);
      chakra.position.set(-2.15, cy + .1, z);
      group.add(chakra);

      /* shankha */
      const shankha = new T.Group();
      const ivory = new T.Color('#d9c6a6'), blush = new T.Color('#b4683f');
      const conch = KB.surface(56, 40, (u, v) => {
        const profile = u < .5 ? .1 + .62 * Math.pow(Math.sin(u / .5 * Math.PI / 2), 1.6) : .72 * Math.pow(1 - (u - .5) / .5, 1.15);
        const whorl = u > .5 ? 1 + .17 * Math.pow(((u - .5) * 11 - v + 8) % 1, 2) : 1 + .025 * Math.sin(v * 44);
        const a = v * Math.PI * 2;
        const lip = u > .12 && u < .55 ? 1 + .34 * Math.pow(Math.max(0, Math.cos(a - .9)), 6) * Math.sin((u - .12) / .43 * Math.PI) : 1;
        return [Math.cos(a) * profile * whorl * lip, u * 2.2 - 1, Math.sin(a) * profile * whorl * lip * .82];
      }, (u, v, c) => { c.lerpColors(ivory, blush, Math.max(0, Math.sin(u * 34 - v * 6.28)) * .55); });
      const shell = new KB.Bag();
      shell.add(mat.conch, conch);
      shell.add(mat.gold, new T.TorusGeometry(.71, .045, 6, 48), { p: [0, .1, 0], r: [Math.PI / 2, 0, 0], s: [1, .82, 1], color: '#ffd27a' });
      shell.add(mat.gold, new T.ConeGeometry(.09, .3, 10), { p: [0, 1.3, 0], color: '#ffd27a' });
      shell.add(mat.gold, new T.CylinderGeometry(.13, .09, .22, 12), { p: [0, -1.05, 0], color: '#ffd27a' });
      shell.build(shankha);
      shankha.position.set(2.15, cy + .05, z);
      shankha.rotation.z = -.5;
      group.add(shankha);

      updates.push(c => {
        if (!group.visible) return;
        chakra.rotation.z = -c.time * .5;
        chakra.position.y = cy + .1 + Math.sin(c.time) * .12;
        shankha.position.y = cy + .05 + Math.sin(c.time + 2) * .12;
        shankha.rotation.y = c.time * .45;
        halo.rotation.z = c.time * .05;
        const gone = range(c.t, 1.2, 1.55);
        halo.material.opacity = .7 * (1 - gone);
        core.material.opacity = .5 * (1 - gone);
        halo.visible = core.visible = gone < 1;
      });
    }

    await breathe();
    /* ══ bride and groom: peacock feathers, a rose lotus and the exchange of garlands ══ */
    {
      const group = set(.6, 3.5);
      const z = Z.couple;
      const featherMap = KB.canvasTexture(512, 1024, drawFeather);
      const featherMat = new T.MeshStandardMaterial({ map: featherMap, emissiveMap: featherMap, emissive: '#8a8a8a', alphaTest: .3, side: T.DoubleSide, metalness: .25, roughness: .45 });
      const featherGeo = new T.PlaneGeometry(2.4, 4.8, 6, 20);
      featherGeo.translate(0, 2.4, 0);
      const fp = featherGeo.attributes.position;
      for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.pow(fp.getY(i) / 4.8, 2) * -.7 + Math.abs(fp.getX(i)) * .1);
      featherGeo.computeVertexNormals();
      const feathers = [[-.62, -.5, .92], [.08, -.2, 1.08], [-.95, -.95, .72]].map(([x, tilt, s], i) => {
        const f = new T.Mesh(featherGeo, featherMat);
        f.position.set(-2.4 + x * .5, 2.3, z - 1 - i * .25);
        f.rotation.z = -tilt * .8;
        f.scale.setScalar(s);
        f.userData.base = -tilt * .8;
        group.add(f);
        return f;
      });
      const rose = KB.lotus(.72, ['#fff0ec', '#ff7aa0', '#c01f5c']);
      rose.position.set(3, 4.3, z - 1);
      rose.rotation.x = 1.05;
      rose.setBloom(.82);
      group.add(rose);
      for (const [x, color] of [[-3, '#35d0c8'], [3, '#ff6f9e']]) {
        const g = sprite(color, 7.5, .3);
        g.position.set(x, 4.6, z - 2.2);
        group.add(g);
      }
      /* the two varamalas */
      const loop = (pattern) => {
        const pts = [];
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * Math.PI * 2;
          const pinch = 1 - .22 * Math.max(0, Math.sin(a));
          pts.push(V(Math.cos(a) * 1.55 * pinch, Math.sin(a) * 2.05 - .18 * Math.cos(a * 2), 0));
        }
        const bag = new KB.Bag(), curve = new T.CatmullRomCurve3(pts, true);
        KB.garland(bag, curve, .17, pattern, { gap: 1.2 });
        for (let i = 0; i < 12; i++) bag.add(mat.bloom, shapes.marigold, { p: [rand(-.24, .24), -2.25 - rand(0, .6), rand(-.2, .2)], s: .15, color: i % 3 ? '#d81e4b' : '#ffc41f' });
        bag.add(mat.gold, shapes.ball, { p: [0, -2.15, 0], s: .2, color: '#ffd06a' });
        const g = bag.build();
        group.add(g);
        return g;
      };
      const malaA = loop(KB.MARIGOLD), malaB = loop(KB.ROSE);
      const base = new KB.Bag(), pad = KB.pad(), flames = new KB.Flames();
      [[-3.6, 0, 2], [3.4, -.6, 2.2], [0, 1.6, 1.6], [-6, -3, 1.4], [6.4, -2.4, 1.5]].forEach(([x, dz, s]) => base.add(mat.leaf, pad, { p: [x, .02, z + dz], r: [0, rand(0, 6), 0], s }));
      for (let i = 0; i < 14; i++) {
        const x = rand(-6.5, 6.5), dz = rand(-2, 5);
        KB.diya(base, [x, .02, z + dz], .34);
        flames.add(x, .38, z + dz, .7);
      }
      base.build(group);
      group.add(sized(flames.build(uniforms)));
      updates.push(c => {
        if (!group.visible) return;
        const meet = smooth(range(c.t, 1.25, 2.05));
        malaA.position.set(lerp(-4.6, -.7, meet), 4.7 + Math.sin(c.time * .9) * .1, z);
        malaB.position.set(lerp(4.6, .7, meet), 4.7 + Math.sin(c.time * .9 + 1.6) * .1, z);
        malaA.rotation.y = lerp(1.3, .5, meet) + Math.sin(c.time * .4) * .08;
        malaB.rotation.y = lerp(-1.3, -.5, meet) - Math.sin(c.time * .4) * .08;
        feathers.forEach((f, i) => { f.rotation.z = f.userData.base + Math.sin(c.time * .8 + i) * .04; });
        rose.rotation.y = c.time * .15;
      });
    }

    await breathe();
    /* ══ thousands of motes: two hearts drift together and become one ══ */
    {
      const group = set(1.7, 3.8);
      const N = matchMedia('(pointer: coarse)').matches ? 6500 : 10000;
      const galaxy = new Float32Array(N * 3), twin = new Float32Array(N * 3), one = new Float32Array(N * 3);
      const color = new Float32Array(N * 3), seed = new Float32Array(N);
      const teal = new T.Color('#2fe0d4'), rose = new T.Color('#ff4f8b'), c = new T.Color();
      const heart = (scale, cx, depth) => {
        const t = rand(0, Math.PI * 2);
        const fill = rand() < .55 ? rand(.93, 1.03) : Math.sqrt(rand());
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        return [cx + x * fill * scale, y * fill * scale, rand(-1, 1) * depth * Math.sqrt(Math.max(0, 1 - fill * fill * .9))];
      };
      for (let i = 0; i < N; i++) {
        const left = i % 2 === 0;
        const arm = i % 3, r = Math.pow(rand(), .7) * 9;
        const a = arm / 3 * Math.PI * 2 + r * .72 + rand(-.3, .3);
        galaxy.set([Math.cos(a) * r, rand(-.5, .5) * (1.6 - r / 9) + Math.sin(a) * r * .46, Math.sin(a) * r * .55], i * 3);
        twin.set(heart(.138, left ? -2.45 : 2.45, .75), i * 3);
        if (rand() < .17) {
          const ring = i % 2 ? 1 : -1, ta = rand(0, Math.PI * 2), rr = 4.1 + rand(-.07, .07);
          one.set([Math.cos(ta) * rr, Math.sin(ta) * rr * .34 + Math.cos(ta) * ring * 1.15, Math.sin(ta) * rr * .7], i * 3);
        } else one.set(heart(.218, 0, 1.15), i * 3);
        c.copy(left ? teal : rose).offsetHSL(rand(-.03, .03), 0, rand(-.08, .16));
        color.set([c.r, c.g, c.b], i * 3);
        seed[i] = rand();
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(galaxy, 3));
      g.setAttribute('aTwin', new T.BufferAttribute(twin, 3));
      g.setAttribute('aOne', new T.BufferAttribute(one, 3));
      g.setAttribute('aColor', new T.BufferAttribute(color, 3));
      g.setAttribute('aSeed', new T.BufferAttribute(seed, 1));
      const u = { uMorph: { value: 0 }, uTime: uniforms.uTime, uScale: uniforms.uScale };
      const motes = new T.Points(g, new T.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `
          attribute vec3 aTwin, aOne, aColor; attribute float aSeed;
          uniform float uMorph, uTime, uScale; varying vec3 vC; varying float vA;
          void main(){
            float a = clamp(uMorph*1.35 - aSeed*.35, 0., 1.); a = a*a*(3.-2.*a);
            float b = clamp((uMorph-1.)*1.35 - aSeed*.35, 0., 1.); b = b*b*(3.-2.*b);
            float spin = (1.-a)*uTime*.09;
            vec3 g = vec3(position.x*cos(spin) - position.z*sin(spin), position.y, position.x*sin(spin) + position.z*cos(spin));
            vec3 p = mix(mix(g, aTwin, a), aOne, b);
            float turn = sin(b*3.14159)*(2.2 - aSeed);
            p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
            p *= 1. + b*.045*pow(max(0., sin(uTime*3.6)), 8.);
            p += .045*vec3(sin(uTime*1.3+aSeed*40.), cos(uTime*1.1+aSeed*71.), sin(uTime+aSeed*13.));
            vec3 gold = mix(vec3(1.,.62,.16), vec3(1.,.86,.55), aSeed);
            vC = mix(aColor, gold, b*.88);
            vA = .5 + .5*sin(uTime*(1.5+aSeed*3.) + aSeed*50.);
            vec4 mv = modelViewMatrix*vec4(p,1.);
            gl_Position = projectionMatrix*mv;
            gl_PointSize = min((.05 + .1*aSeed*aSeed) * uScale / -mv.z, uScale*.016);
          }`,
        fragmentShader: `
          varying vec3 vC; varying float vA;
          void main(){
            float d = length(gl_PointCoord - .5)*2.;
            if (d > 1.) discard;
            float k = pow(1.-d, 1.6);
            gl_FragColor = vec4(vC*(.8 + vA*.9), k*.9);
          }`
      }));
      motes.frustumCulled = false;
      motes.position.set(0, 6.6, Z.union);
      group.add(sized(motes));
      const bloom = sprite('#ff7aa8', 15, 0);
      bloom.position.set(0, 6.3, Z.union - 1.5);
      group.add(bloom);
      let morph = 0, since = 0;
      updates.push(ctx => {
        if (!group.visible) { morph = 0; since = 0; return; }
        /* once the guest arrives the union plays by itself, then holds */
        since = Math.abs(ctx.t - 3) < .3 ? since + ctx.dt : Math.max(0, since - ctx.dt * 2);
        let goal = clamp((since - .2) / 1.5) + clamp((since - 2.6) / 2.2);
        if (ctx.t > 3.3) goal = 2;
        if (ctx.still) goal = 2;
        morph += (goal - morph) * Math.min(1, ctx.dt * 4);
        u.uMorph.value = ctx.still ? 2 : morph;
        motes.rotation.y = Math.sin(ctx.time * .25) * .28;
        bloom.material.opacity = .28 * clamp(morph - 1) * (1 - range(ctx.t, 3.1, 3.4));
        bloom.visible = bloom.material.opacity > .005;
        bloom.material.color.set('#ffb04a');
      });
    }

    await breathe();
    /* ══ noon: the sun dial that locks at 12:53 ══ */
    {
      const group = set(2.8, 5.4);
      const z = Z.noon, cy = 6.9;
      const dial = new T.Group();
      dial.position.set(0, cy, z);
      group.add(dial);
      const ringOf = (radius, build) => { const g = new T.Group(), bag = new KB.Bag(); build(bag, radius); bag.build(g); dial.add(g); return g; };
      ringOf(4.2, (bag, r) => {
        bag.add(mat.gold, new T.TorusGeometry(r, .13, 10, 140), { color: '#f0b64c' });
        bag.add(mat.gold, new T.TorusGeometry(r + .42, .045, 8, 140), { color: '#ffdc8c' });
        for (let i = 0; i < 60; i++) {
          const a = i / 60 * Math.PI * 2, major = i % 5 === 0;
          bag.add(mat.gold, shapes.box, { p: [Math.sin(a) * (r - (major ? .42 : .28)), Math.cos(a) * (r - (major ? .42 : .28)), 0], r: [0, 0, -a], s: [major ? .12 : .035, major ? .52 : .2, .08], color: major ? '#fff0b8' : '#e0a843' });
          if (major) {
            bag.add(mat.gold, shapes.ball, { p: [Math.sin(a) * (r + .42), Math.cos(a) * (r + .42), 0], s: .17, color: i % 15 ? '#ffd47a' : '#ff5a54' });
            bag.add(mat.gold, new T.ConeGeometry(.16, .62, 8), { p: [Math.sin(a) * (r + .9), Math.cos(a) * (r + .9), 0], r: [0, 0, -a], color: '#f2ae3c' });
          }
        }
      });
      const inner = [3.2, 2.55].map((radius, n) => ringOf(radius, (bag, r) => {
        bag.add(mat.gold, new T.TorusGeometry(r, .06, 8, 120), { color: n ? '#ffe09a' : '#e9a540' });
        for (let i = 0; i < 24; i++) {
          const a = i / 24 * Math.PI * 2;
          bag.add(mat.gold, shapes.ball, { p: [Math.cos(a) * r, Math.sin(a) * r, 0], s: i % 2 ? .07 : .12, color: '#ffd47a' });
        }
      }));
      const hand = (len, wid, color) => {
        const g = new T.Group(), bag = new KB.Bag();
        bag.add(mat.cloth, shapes.box, { p: [0, len * .42, .52], s: [wid, len * .84, .08], color });
        bag.add(mat.gold, shapes.box, { p: [0, len * .42, .57], s: [wid * .24, len * .8, .02], color: '#ffd47a' });
        bag.add(mat.cloth, new T.ConeGeometry(wid * 1.9, len * .22, 4), { p: [0, len * .93, .52], color });
        bag.build(g);
        dial.add(g);
        return g;
      };
      const hourHand = hand(2.35, .24, '#8c1030'), minuteHand = hand(3.55, .16, '#8c1030');
      const sun = new T.Mesh(shapes.ball, hdr(3.4, 2.4, 1.05));
      sun.scale.setScalar(.38);
      sun.position.z = .2;
      dial.add(sun);
      const corona = sprite('#ffb23c', 4.4, .5);
      corona.position.z = .3;
      dial.add(corona);
      const rays = new T.Mesh(new T.PlaneGeometry(17, 17), additive({ map: KB.canvasTexture(512, 512, drawRays), color: new T.Color(1, .82, .5), opacity: .55 }));
      rays.position.z = -.8;
      dial.add(rays);
      const shaft = new T.Mesh(new T.CylinderGeometry(.5, 3.6, 7, 48, 1, true), new T.ShaderMaterial({
        uniforms: { uTime: uniforms.uTime, uPower: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform float uTime, uPower; varying vec2 vUv; void main(){ float s = .55 + .45*sin(vUv.x*75. + uTime*.7)*sin(vUv.x*31. - uTime*.4); gl_FragColor = vec4(1., .78, .42, .13*vUv.y*vUv.y*s*uPower); }'
      }));
      shaft.position.set(0, 3.5, z);
      group.add(shaft);
      const bag = new KB.Bag(), flames = new KB.Flames(), pad = KB.pad();
      for (const side of [-1, 1]) {
        KB.lampStand(bag, flames, [side * 6, 0, z + .5], 1.05);
        bag.add(mat.leaf, pad, { p: [side * 6, .02, z + .5], s: 2 });
      }
      bag.build(group);
      group.add(sized(flames.build(uniforms)));
      updates.push(c => {
        if (!group.visible) return;
        const lock = smooth(range(c.t, 3.35, 4));
        const free = 1 - lock;
        inner[0].rotation.set(free * 1.15, free * c.time * .7, 0);
        inner[1].rotation.set(free * c.time * .6, free * -1.2, c.time * .1);
        /* 12:53 — hour hand just past twelve, minute hand at fifty-three */
        hourHand.rotation.z = -(26.5 * Math.PI / 180) + free * Math.PI * 4;
        minuteHand.rotation.z = -(318 * Math.PI / 180) + free * Math.PI * 12;
        rays.rotation.z = c.time * .045;
        corona.scale.setScalar(3.6 + lock * .9 + Math.sin(c.time * 2) * .18);
        const near = 1 - range(c.t, 4.08, 4.4);
        rays.material.opacity = (.12 + lock * .26) * near;
        corona.material.opacity = .5 * near;
        shaft.material.uniforms.uPower.value = lock * near;
        rays.visible = corona.visible = shaft.visible = near > 0;
      });
    }

    await breathe();
    /* ══ the kalyana mantapa ══ */
    {
      const group = new T.Group();
      scene.add(group);
      const z = Z.mantapa;
      const bag = new KB.Bag(), flames = new KB.Flames();
      const stoneA = '#c79a76', stoneB = '#e3bd8f', stoneC = '#a8745c', red = '#8e2f3c';
      [[13.4, .5, .2, stoneC], [12.1, .5, .68, stoneA], [10.9, .5, 1.16, stoneB]].forEach(([w, h, y, color]) => {
        bag.add(mat.stone, shapes.box, { p: [0, y, z], s: [w, h, w], color });
        bag.add(mat.gold, shapes.box, { p: [0, y + h / 2, z], s: [w + .14, .08, w + .14], color: '#d9a548' });
        bag.add(mat.stone, shapes.box, { p: [0, y - h / 2 + .1, z], s: [w + .1, .1, w + .1], color: red });
      });
      for (let i = 0; i < 5; i++) {
        bag.add(mat.stone, shapes.box, { p: [0, 1.25 - i * .29, z + 5.7 + i * .5], s: [4.2 + i * .34, .28, .62], color: i % 2 ? stoneA : stoneB });
        bag.add(mat.cloth, shapes.box, { p: [0, 1.4 - i * .29, z + 5.7 + i * .5], s: [1.5, .02, .5], color: '#a50f2d' });
      }
      const floor = 1.41, top = 6.55;
      const posts = [[-4.6, 4.6], [4.6, 4.6], [-4.6, -4.6], [4.6, -4.6], [-1.75, 4.6], [1.75, 4.6], [-1.75, -4.6], [1.75, -4.6], [-4.6, 0], [4.6, 0]];
      posts.forEach(([x, dz]) => pillar(bag, x, floor, z + dz, top - floor, .33));
      /* cusped arches in every bay */
      for (const dz of [4.6, -4.6]) {
        arch(bag, 0, top - 1.25, z + dz, 3.0, 1.15, mat.gold, '#e0ac4c');
        for (const s of [-1, 1]) arch(bag, s * 3.18, top - 1.05, z + dz, 2.35, .95, mat.gold, '#e0ac4c');
      }
      for (const x of [-4.6, 4.6]) for (const s of [-1, 1]) arch(bag, x, top - 1.6, z + s * 2.3, 4.1, 1.5, mat.gold, '#cf9a40', Math.PI / 2);
      /* beam, frieze and sloping eave */
      for (const s of [-1, 1]) {
        bag.add(mat.stone, shapes.box, { p: [0, top + .26, z + s * 4.6], s: [10, .52, .72], color: stoneB });
        bag.add(mat.stone, shapes.box, { p: [s * 4.6, top + .26, z], s: [.72, .52, 10], color: stoneB });
        bag.add(mat.stone, shapes.box, { p: [0, top + .26, z + s * 4.98], s: [10.1, .2, .05], color: red });
        for (let i = -15; i <= 15; i++) {
          bag.add(mat.gold, shapes.box, { p: [i * .32, top + .06, z + s * 4.99], s: [.13, .12, .08], color: '#ffd078' });
          bag.add(mat.gold, shapes.box, { p: [s * 4.99, top + .06, z + i * .32], s: [.08, .12, .13], color: '#ffd078' });
        }
      }
      const slab = (half, topHalf, y, h, material, color) => bag.add(material, new T.CylinderGeometry(topHalf * Math.SQRT2, half * Math.SQRT2, h, 4, 1), { p: [0, y, z], r: [0, Math.PI / 4, 0], color });
      slab(5.95, 4.9, top + .85, .66, mat.stone, '#9c4a3e');
      slab(6.02, 5.98, top + .54, .12, mat.gold, '#e6b556');
      slab(5.02, 4.96, top + 1.24, .14, mat.gold, '#e6b556');
      for (let i = -6; i <= 6; i++) for (const s of [-1, 1]) {
        bag.add(mat.gold, new T.TorusGeometry(.26, .07, 6, 14, Math.PI), { p: [i * .72, top + 1.3, z + s * 4.85], color: '#f2c062' });
        bag.add(mat.gold, new T.TorusGeometry(.26, .07, 6, 14, Math.PI), { p: [s * 4.85, top + 1.3, z + i * .72], r: [0, Math.PI / 2, 0], color: '#f2c062' });
      }
      for (const x of [-4.55, 4.55]) for (const dz of [-4.55, 4.55]) {
        bag.add(mat.stone, shapes.box, { p: [x, top + 1.7, z + dz], s: [.95, .8, .95], color: stoneB });
        dome(bag, x, top + 2.1, z + dz, .62);
      }
      /* the three-tier vimana */
      [[7.0, top + 1.8, stoneA], [5.5, top + 2.85, stoneB], [4.1, top + 3.86, stoneA]].forEach(([w, y, color], tier) => {
        bag.add(mat.stone, shapes.box, { p: [0, y, z], s: [w, .96, w], color });
        bag.add(mat.gold, shapes.box, { p: [0, y + .53, z], s: [w + .34, .12, w + .34], color: '#e6b556' });
        const n = 7 - tier * 2;
        for (let i = 0; i < n; i++) {
          const o = (i - (n - 1) / 2) * (w / n);
          for (const s of [-1, 1]) {
            bag.add(mat.stone, shapes.box, { p: [o, y - .08, z + s * (w / 2 + .03)], s: [w / n * .42, .55, .08], color: red });
            bag.add(mat.gold, new T.TorusGeometry(w / n * .24, .05, 6, 12, Math.PI), { p: [o, y + .2, z + s * (w / 2 + .08)], color: '#ffd078' });
            bag.add(mat.stone, shapes.box, { p: [s * (w / 2 + .03), y - .08, z + o], s: [.08, .55, w / n * .42], color: red });
          }
        }
      });
      dome(bag, 0, top + 4.45, z, 2.05);

      /* toran of mango leaves, marigold swags and jasmine curtains */
      for (let i = -14; i <= 14; i++) bag.add(mat.leaf, KB.leaf(.66, .15), { p: [i * .33, top + .02, z + 5.02], r: [0, rand(-.5, .5), rand(-.14, .14)] });
      const front = [-4.6, -1.75, 1.75, 4.6];
      for (let i = 0; i < 3; i++) {
        KB.garland(bag, KB.sag([front[i], top - .02, z + 5.04], [front[i + 1], top - .02, z + 5.04], .5), .15, KB.MARIGOLD);
        KB.garland(bag, KB.sag([front[i], top - .02, z + 5], [front[i + 1], top - .02, z + 5], .95), .09, KB.JASMINE);
      }
      for (const x of [-4.6, 4.6]) {
        KB.garland(bag, KB.sag([x * 1.085, top, z + 4.6], [x * 1.085, top, z], .7), .13, KB.MARIGOLD);
        KB.garland(bag, KB.sag([x * 1.085, top, z], [x * 1.085, top, z - 4.6], .7), .13, KB.MARIGOLD);
      }
      posts.filter(p => p[1] === 4.6).forEach(([x]) => {
        for (const o of [-.42, .42]) {
          KB.garland(bag, KB.line([x + o, top - .1, z + 5.06], [x + o, 3.2 + rand(-.3, .5), z + 5.06]), .085, KB.JASMINE);
          bag.add(mat.bloom, shapes.marigold, { p: [x + o, 3.05, z + 5.06], s: .17, color: '#d81e4b' });
        }
      });

      /* the sacred fire, pots, lamps, banana plants */
      [[1.5, .2], [1.15, .42], [.8, .62]].forEach(([w, y]) => bag.add(mat.stone, shapes.box, { p: [0, floor + y - .1, z], s: [w, .22, w], color: red }));
      for (let i = 0; i < 9; i++) flames.add(rand(-.22, .22), floor + .95 + rand(0, .28), z + rand(-.22, .22), rand(.8, 1.5));
      for (const s of [-1, 1]) {
        kumbha(bag, s * 2.75, floor, z + 5, .66);
        KB.lampStand(bag, flames, [s * 3.5, .4, z + 7.2], .78);
        bag.add(mat.stone, new T.CylinderGeometry(1, 1.15, .45, 20), { p: [s * 3.5, .2, z + 7.2], color: stoneC });
        banana(bag, s * 6.25, .45, z + 6.2, s);
        banana(bag, s * 6.3, .45, z - 6.2, s);
      }
      for (let i = -7; i <= 7; i++) {
        for (const [x, dz] of [[i * .86, 6.5], [i * .86, -6.5], [6.5, i * .86], [-6.5, i * .86]]) {
          if (dz === 6.5 && Math.abs(x) < 2.9) continue;
          KB.diya(bag, [x, .48, z + dz], .2);
          flames.add(x, .72, z + dz, .46);
        }
      }
      bag.build(group);
      group.add(sized(flames.build(uniforms)));

      const rangoli = new T.Mesh(new T.PlaneGeometry(7.6, 7.6), new T.MeshBasicMaterial({ map: KB.mandalaTexture('#ffe9d8'), transparent: true, opacity: .7, depthWrite: false }));
      rangoli.rotation.x = -Math.PI / 2;
      rangoli.position.set(0, floor + .012, z);
      group.add(rangoli);
      const inside = new T.PointLight('#ffb25c', 40, 17, 1.6), steps = new T.PointLight('#ff9a50', 20, 15, 1.7);
      inside.position.set(0, 4.6, z);
      steps.position.set(0, 3.4, z + 8);
      scene.add(inside, steps);
      const fire = sprite('#ff9a3c', 3.6, .55);
      fire.position.set(0, floor + 1.1, z);
      group.add(fire);
      updates.push(c => {
        group.visible = true;
        const near = range(c.t, 3.6, 5);
        inside.intensity = near * (26 + env.state.night * 30) * (1 + Math.sin(c.time * 11) * .04);
        steps.intensity = near * (8 + env.state.night * 22);
        fire.material.opacity = .45 + Math.sin(c.time * 9) * .08;
      });
    }

    await breathe();
    /* ══ the land around: hills, islands, palms, distant gopurams ══ */
    {
      const hills = [[400, 46, .3], [300, 26, .55]].map(([radius, height, shade], layer) => {
        const n = 220, pos = [], index = [];
        const phase = rand(0, 10);
        for (let i = 0; i <= n; i++) {
          const a = i / n * Math.PI * 2;
          const h = height * (.35 + .65 * Math.abs(Math.sin(a * 5 + phase) * .6 + Math.sin(a * 13 + phase * 2) * .28 + Math.sin(a * 31) * .12));
          pos.push(Math.sin(a) * radius, -2, Math.cos(a) * radius - 80, Math.sin(a) * radius, h * (layer ? .8 : 1), Math.cos(a) * radius - 80);
          if (i < n) { const k = i * 2; index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        g.setIndex(index);
        const m = new T.MeshBasicMaterial({ fog: false, side: T.DoubleSide });
        const mesh = new T.Mesh(g, m);
        mesh.renderOrder = -5 + layer;
        scene.add(mesh);
        return { m, shade };
      });
      const dark = new T.Color('#160c2a');
      const silhouette = new T.MeshBasicMaterial({ vertexColors: true });
      const bag = new KB.Bag();
      const island = (x, z, rx, rz) => bag.add(silhouette, shapes.ball, { p: [x, -.6, z], s: [rx, 1.6, rz], color: '#2a1832' });
      for (let z = 30; z > -310; z -= 17) {
        for (const side of [-1, 1]) {
          const x = side * rand(30, 50), dz = z + rand(-7, 7);
          island(x, dz, rand(6, 11), rand(7, 12));
          const count = 1 + Math.floor(rand(0, 2.6));
          for (let i = 0; i < count; i++) palm(bag, silhouette, x + rand(-4, 4), dz + rand(-4, 4), rand(6, 11), -side * rand(.4, 1.6));
        }
      }
      for (const [x, z, s] of [[-52, -276, 1.3], [58, -256, 1], [-70, -186, .9], [66, -118, .8], [-64, -46, .8]]) {
        island(x, z, 13 * s, 9 * s);
        for (let i = 0; i < 7; i++) bag.add(silhouette, shapes.box, { p: [x, (1.6 + i * 2.1) * s, z], s: [(9 - i * 1.05) * s, 2 * s, (6 - i * .65) * s], color: i % 2 ? '#3a2040' : '#2a1832' });
        for (let i = -1; i <= 1; i++) bag.add(silhouette, new T.ConeGeometry(.32 * s, 1.6 * s, 8), { p: [x + i * 1.1 * s, 16.7 * s, z], color: '#3a2040' });
      }
      const land = bag.build();
      scene.add(land);
      updates.push(() => {
        hills.forEach(h => h.m.color.lerpColors(env.skyUniforms.uHor.value, dark, h.shade + env.state.night * .18));
        silhouette.color.copy(env.skyUniforms.uHor.value).multiplyScalar(1.4).addScalar(.22);
      });
    }

    await breathe();
    /* ══ lamps and lily pads floating beside the whole path ══ */
    {
      const bag = new KB.Bag(), flames = new KB.Flames(), pad = KB.pad();
      for (let i = 0; i < 90; i++) {
        const side = i % 2 ? 1 : -1, x = side * rand(7.5, 22), z = rand(-256, 34);
        if (Math.abs(z - Z.mantapa) < 14 && Math.abs(x) < 12) continue;
        bag.add(mat.leaf, pad, { p: [x, .015, z], r: [0, rand(0, 6), 0], s: rand(.5, 1.25) });
        if (i % 3 === 0) { KB.diya(bag, [x, .08, z], .36); flames.add(x, .46, z, .75); }
        if (i % 7 === 1) KB.lotusInto(bag, x, .06, z, rand(.2, .34), rand(.3, .9), ['#fff3e6', '#ff93b4', '#d92f72']);
      }
      bag.build(scene);
      scene.add(sized(flames.build(uniforms)));
    }

    await breathe();
    /* ══ a flotilla of lamps gathers around the mantapa at dusk ══ */
    {
      const group = set(4.9, 9);
      const bag = new KB.Bag(), flames = new KB.Flames();
      for (let i = 0; i < 150; i++) {
        const a = rand(0, Math.PI * 2), r = rand(10.5, 27);
        const x = Math.cos(a) * r, z = Z.mantapa + Math.sin(a) * r;
        KB.diya(bag, [x, .03, z], .3);
        flames.add(x, .36, z, .7);
      }
      bag.build(group);
      group.add(sized(flames.build(uniforms)));
    }

    await breathe();
    /* ══ sky lanterns ══ */
    {
      const N = 190;
      const shell = new T.CylinderGeometry(.46, .3, .92, 10, 6, true);
      const sp = shell.attributes.position, sc = new Float32Array(sp.count * 3);
      for (let i = 0; i < sp.count; i++) {
        const y = sp.getY(i), k = (y + .46) / .92;
        const bulge = 1 + Math.sin(k * Math.PI) * .18;
        sp.setX(i, sp.getX(i) * bulge); sp.setZ(i, sp.getZ(i) * bulge);
        sc.set([lerp(2.6, .95, k), lerp(1.35, .2, k), lerp(.4, .05, k)], i * 3);
      }
      shell.setAttribute('color', new T.BufferAttribute(sc, 3));
      const mesh = new T.InstancedMesh(shell, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), N);
      mesh.frustumCulled = false;
      scene.add(mesh);
      const data = Array.from({ length: N }, () => ({
        x: rand(-34, 34), z: Z.mantapa + rand(-38, 24), y: rand(0, 42), speed: rand(.5, 1.25), phase: rand(0, 6), size: rand(.55, 1.15), order: rand()
      }));
      const m = new T.Matrix4(), q = new T.Quaternion(), p = V(0, 0, 0), s = V(1, 1, 1), e = new T.Euler();
      updates.push(c => {
        const rise = smooth(range(c.t, 5.55, 6.9));
        mesh.visible = rise > 0;
        if (!mesh.visible) return;
        for (let i = 0; i < N; i++) {
          const d = data[i];
          const y = (d.y + c.time * d.speed) % 42;
          const on = d.order < rise ? Math.min(1, (rise - d.order) * 5) : 0;
          const fade = Math.min(1, y / 1.5) * Math.min(1, (42 - y) / 5);
          p.set(d.x + Math.sin(c.time * .3 + d.phase) * 1.2, y + .6, d.z + Math.cos(c.time * .24 + d.phase) * 1.1);
          s.setScalar(d.size * on * fade);
          q.setFromEuler(e.set(Math.sin(c.time * .5 + d.phase) * .08, d.phase, Math.cos(c.time * .4 + d.phase) * .08));
          mesh.setMatrixAt(i, m.compose(p, q, s));
        }
        mesh.instanceMatrix.needsUpdate = true;
      });
    }

    await breathe();
    /* ══ fireworks over the night ══ */
    {
      const SHELLS = 7, EACH = 160, N = SHELLS * EACH;
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = new Float32Array(N * 3), alpha = new Float32Array(N);
      const age = new Float32Array(SHELLS).fill(9);
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('aColor', new T.BufferAttribute(col, 3));
      g.setAttribute('aAlpha', new T.BufferAttribute(alpha, 1));
      const works = new T.Points(g, new T.ShaderMaterial({
        uniforms: { uScale: uniforms.uScale }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: 'attribute vec3 aColor; attribute float aAlpha; uniform float uScale; varying vec3 vC; varying float vA; void main(){ vC = aColor; vA = aAlpha; vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; gl_PointSize = .38*uScale*(.35+.65*aAlpha) / -mv.z; }',
        fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord-.5)*2.; if (d>1. || vA<=0.) discard; gl_FragColor = vec4(vC*2.4, pow(1.-d,1.5)*vA); }'
      }));
      works.frustumCulled = false;
      scene.add(sized(works));
      const hues = ['#ff5c8a', '#ffc447', '#46e0d0', '#b88cff', '#ff8a3c', '#fff0c8'], c = new T.Color();
      let next = 0, wait = .2;
      const launch = () => {
        const s = next++ % SHELLS;
        age[s] = 0;
        const x = rand(-22, 22), y = rand(17, 32), z = Z.mantapa - rand(10, 34);
        c.set(KB.pick(hues));
        for (let i = 0; i < EACH; i++) {
          const k = (s * EACH + i) * 3;
          const u = rand(-1, 1), a = rand(0, Math.PI * 2), r = Math.sqrt(1 - u * u), v = i % 5 ? rand(6.4, 7.4) : rand(2.5, 4);
          pos.set([x, y, z], k);
          vel.set([Math.cos(a) * r * v, u * v, Math.sin(a) * r * v], k);
          col.set(i % 5 ? [c.r, c.g, c.b] : [1, .86, .6], k);
        }
        g.attributes.aColor.needsUpdate = true;
      };
      updates.push(ctx => {
        const on = ctx.t > 6.6 && !ctx.still;
        if (on && (wait -= ctx.dt) <= 0) { launch(); wait = rand(.45, 1.15); }
        let alive = false;
        for (let s = 0; s < SHELLS; s++) {
          if (age[s] > 2.4) { alpha.fill(0, s * EACH, (s + 1) * EACH); continue; }
          alive = true;
          age[s] += ctx.dt;
          const drag = Math.pow(.22, ctx.dt);
          for (let i = s * EACH; i < (s + 1) * EACH; i++) {
            const k = i * 3;
            vel[k] *= drag; vel[k + 1] = vel[k + 1] * drag - 1.6 * ctx.dt; vel[k + 2] *= drag;
            pos[k] += vel[k] * ctx.dt; pos[k + 1] += vel[k + 1] * ctx.dt; pos[k + 2] += vel[k + 2] * ctx.dt;
            alpha[i] = Math.max(0, 1 - age[s] / 2.2) * (age[s] > 1.2 ? .6 + .4 * Math.sin(i + ctx.time * 30) : 1);
          }
        }
        works.visible = alive;
        if (alive) { g.attributes.position.needsUpdate = true; g.attributes.aAlpha.needsUpdate = true; }
      });
    }

    await breathe();
    /* ══ akshata and petals: thrown on request ══ */
    const burst = (() => {
      const make = (geo, material, count) => {
        const mesh = new T.InstancedMesh(geo, material, count);
        mesh.frustumCulled = false;
        mesh.visible = false;
        scene.add(mesh);
        const items = Array.from({ length: count }, () => ({ life: 0, p: V(0, 0, 0), v: V(0, 0, 0), e: new T.Euler(), spin: V(0, 0, 0), s: 1 }));
        return { mesh, items, at: 0 };
      };
      const grain = shapes.bud.clone();
      grain.scale(1, 2.3, 1);
      const petal = KB.surface(6, 4, (u, v) => {
        const s = v * 2 - 1, w = Math.sin(Math.PI * Math.min(1, u * .85 + .1)) * .6;
        return [s * w, u * 1.5 - .75, -s * s * w * .5 + Math.sin(u * 3) * .25];
      });
      const rice = make(grain, new T.MeshBasicMaterial({ color: new T.Color(1.35, .98, .24) }), 900);
      const petals = make(petal, new T.MeshBasicMaterial({ side: T.DoubleSide }), 320);
      const tints = ['#ff4f7e', '#ff8fb0', '#ff9d1c', '#ffd23c', '#fff0e2'];
      const tc = new T.Color();
      for (let i = 0; i < 320; i++) petals.mesh.setColorAt(i, tc.set(KB.pick(tints)));
      const spawn = (pool, origin, spread, velocity, scatter, size, life) => {
        const it = pool.items[pool.at++ % pool.items.length];
        it.life = life * rand(.7, 1.1);
        it.p.set(origin.x + rand(-spread.x, spread.x), origin.y + rand(-spread.y, spread.y), origin.z + rand(-spread.z, spread.z));
        it.v.set(velocity.x + rand(-scatter, scatter), velocity.y + rand(-scatter, scatter), velocity.z + rand(-scatter, scatter) * .5);
        it.e.set(rand(0, 6), rand(0, 6), rand(0, 6));
        it.spin.set(rand(-5, 5), rand(-5, 5), rand(-5, 5));
        it.s = size * rand(.7, 1.3);
        pool.mesh.visible = true;
      };
      const m = new T.Matrix4(), q = new T.Quaternion(), s = V(1, 1, 1);
      updates.push(c => {
        for (const [pool, gravity, drag] of [[rice, -7.5, .6], [petals, -2.6, .28]]) {
          if (!pool.mesh.visible) continue;
          let alive = false;
          pool.items.forEach((it, i) => {
            if (it.life > 0) {
              alive = true;
              it.life -= c.dt;
              it.v.multiplyScalar(Math.pow(drag, c.dt));
              it.v.y += gravity * c.dt;
              it.p.addScaledVector(it.v, c.dt);
              it.e.x += it.spin.x * c.dt; it.e.y += it.spin.y * c.dt; it.e.z += it.spin.z * c.dt;
              s.setScalar(it.s * Math.min(1, it.life * 2.5));
            } else s.setScalar(0);
            pool.mesh.setMatrixAt(i, m.compose(it.p, q.setFromEuler(it.e), s));
          });
          pool.mesh.instanceMatrix.needsUpdate = true;
          pool.mesh.visible = alive;
        }
      });
      return {
        /* a shower across the whole view, thrown from above */
        shower(camera, amount = 1) {
          /* find the real top edge of the screen: the camera's centre is shifted to make room for text */
          const onScreen = (x, y) => V(x, y, .5).unproject(camera).sub(camera.position).normalize().multiplyScalar(9).add(camera.position);
          const top = onScreen(0, 1.08), corner = onScreen(1, 1.08);
          const side = V(1, 0, 0).applyQuaternion(camera.quaternion);
          const spread = V(top.distanceTo(corner), .9, 1.6);
          for (let i = 0; i < 620 * amount; i++) spawn(rice, top, spread, side.clone().multiplyScalar(rand(-1, 1)).setY(rand(-3.5, 1)), .9, .032, 3.4);
          for (let i = 0; i < 150 * amount; i++) spawn(petals, top, spread, V(rand(-1, 1), rand(-1.6, .4), 0), .8, .14, 4.4);
        },
        at(point) {
          const none = V(.05, .05, .05);
          for (let i = 0; i < 40; i++) spawn(rice, point, none, V(0, 1.6, 0), 2.6, .028, 1.8);
          for (let i = 0; i < 16; i++) spawn(petals, point, none, V(0, 1.2, 0), 2, .12, 2.4);
        }
      };
    })();

    await breathe();
    /* ══ petals and fireflies in the air around the guest ══ */
    {
      const N = 80, BOX = 22;
      const petal = KB.surface(5, 3, (u, v) => {
        const s = v * 2 - 1, w = Math.sin(Math.PI * Math.min(1, u * .85 + .1)) * .09;
        return [s * w, u * .22 - .11, -s * s * w * .6];
      });
      const air = new T.InstancedMesh(petal, new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: true, opacity: .92 }), N);
      air.frustumCulled = false;
      scene.add(air);
      notReflected.push(air);
      const tints = ['#ff7aa2', '#ffa9bd', '#ffb13c', '#ffe1c2'], tc = new T.Color();
      const seeds = Array.from({ length: N }, (_, i) => {
        air.setColorAt(i, tc.set(tints[i % tints.length]));
        return { x: rand(-BOX, BOX) / 2, y: rand(0, 13), z: rand(-BOX, -3), fall: rand(.35, .8), phase: rand(0, 6) };
      });
      const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(0, 0, 0), s = V(1, 1, 1);
      updates.push(c => {
        seeds.forEach((d, i) => {
          const y = ((d.y - c.time * d.fall) % 13 + 13) % 13;
          p.set(c.camera.position.x + d.x + Math.sin(c.time * .6 + d.phase) * .8, y + Math.max(0, c.camera.position.y - 7), c.camera.position.z + d.z);
          q.setFromEuler(e.set(c.time * d.fall + d.phase, c.time * .7 + d.phase, d.phase));
          air.setMatrixAt(i, m.compose(p, q, s));
        });
        air.instanceMatrix.needsUpdate = true;
      });

      const F = 260, fpos = new Float32Array(F * 3), fseed = new Float32Array(F);
      for (let i = 0; i < F; i++) { fpos.set([rand(-13, 13), rand(.2, 9), rand(-24, -3)], i * 3); fseed[i] = rand(); }
      const fg = new T.BufferGeometry();
      fg.setAttribute('position', new T.BufferAttribute(fpos, 3));
      fg.setAttribute('aSeed', new T.BufferAttribute(fseed, 1));
      const flies = new T.Points(fg, new T.ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `
          attribute float aSeed; uniform float uTime, uScale; varying float vA;
          void main(){
            vec3 p = position + .7*vec3(sin(uTime*.4+aSeed*40.), sin(uTime*.55+aSeed*17.), cos(uTime*.33+aSeed*29.));
            vA = pow(.5 + .5*sin(uTime*(1.+aSeed*2.) + aSeed*60.), 3.);
            vec4 mv = modelViewMatrix*vec4(p,1.);
            gl_Position = projectionMatrix*mv;
            gl_PointSize = min((.05 + .07*aSeed)*uScale / -mv.z, uScale*.012);
          }`,
        fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord-.5)*2.; if (d>1.) discard; gl_FragColor = vec4(1.9, 1.3, .55, pow(1.-d, 2.)*vA); }'
      }));
      flies.frustumCulled = false;
      scene.add(sized(flies));
      notReflected.push(flies);
      updates.push(c => { flies.position.set(c.camera.position.x, 0, c.camera.position.z); });
    }

return { update: c => updates.forEach(fn => fn(c)), burst, notReflected };

    /* ── builders ── */
    function pillar(bag, x, y, z, h, r) {
      const profile = [[0, 0], [1.55, 0], [1.6, .04], [1.25, .07], [1.35, .11], [.95, .14], [1.05, .18], [.86, .2], [.8, .5], [.98, .53], [.98, .56], [.76, .59], [.7, .8], [1.05, .84], [.8, .87], [1.2, .91], [1.6, .96], [1.7, 1], [0, 1]]
        .map(([pr, ph]) => new T.Vector2(pr * r, ph * h));
      bag.add(KB.mat.stone, new T.LatheGeometry(profile, 12), { p: [x, y, z], color: '#d9ae84' });
      bag.add(KB.mat.stone, KB.shapes.box, { p: [x, y + .16, z], s: [r * 3.5, .32, r * 3.5], color: '#8e2f3c' });
      bag.add(KB.mat.stone, KB.shapes.box, { p: [x, y + h - .05, z], s: [r * 3.7, .14, r * 3.7], color: '#c28f6c' });
      for (const [at, rr] of [[.54, 1.02], [.855, 1.1], [.22, .92]]) bag.add(KB.mat.gold, new T.TorusGeometry(r * rr, r * .09, 6, 20), { p: [x, y + h * at, z], r: [Math.PI / 2, 0, 0], color: '#e6b556' });
    }
    function arch(bag, x, y, z, width, height, material, color, turn = 0) {
      const w = width / 2, lobes = 4;
      const shape = new T.Shape();
      shape.moveTo(-w, 0);
      shape.lineTo(-w, height);
      shape.lineTo(w, height);
      shape.lineTo(w, 0);
      shape.lineTo(w * .9, 0);
      const curve = k => [w * .9 * Math.cos(k * Math.PI / 2), height * .82 * Math.sin(k * Math.PI / 2)];
      const points = [];
      for (let i = 0; i <= lobes; i++) points.push(curve(i / lobes));
      for (let i = lobes - 1; i >= 0; i--) points.push([-points[i][0], points[i][1]]);
      for (let i = 1; i < points.length; i++) {
        const [ax, ay] = points[i - 1], [bx, by] = points[i];
        shape.quadraticCurveTo((ax + bx) / 2 * .8, (ay + by) / 2 - height * .06, bx, by);
      }
      shape.lineTo(-w, 0);
      const geo = new T.ExtrudeGeometry(shape, { depth: .14, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 1, curveSegments: 5 });
      geo.translate(0, 0, -.07);
      bag.add(material, geo, { p: [x, y, z], r: [0, turn, 0], color });
    }
    function kalash(bag, x, y, z, s) {
      const profile = [[0, 0], [.55, .02], [.4, .2], [1, .7], [.95, 1.1], [.4, 1.45], [.62, 1.62], [.25, 1.8], [.34, 2.15], [0, 2.7]].map(p => new T.Vector2(...p));
      bag.add(KB.mat.gold, new T.LatheGeometry(profile, 14), { p: [x, y, z], s, color: '#f5c35c' });
    }
    function dome(bag, x, y, z, r) {
      const profile = [[1.08, 0], [1.14, .1], [.98, .18], [1.12, .45], [1.04, .75], [.72, 1.02], [.34, 1.16], [.2, 1.24], [.34, 1.32], [0, 1.36]].map(([a, b]) => new T.Vector2(a * r, b * r));
      bag.add(KB.mat.gold, new T.LatheGeometry(profile, 16), { p: [x, y, z], color: '#d99b3e' });
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * Math.PI * 2;
        bag.add(KB.mat.gold, KB.shapes.ball, { p: [x + Math.sin(a) * r * 1.13, y + r * .45, z + Math.cos(a) * r * 1.13], s: [r * .06, r * .24, r * .06], color: '#ffdc8c' });
      }
      kalash(bag, x, y + r * 1.3, z, r * .3);
    }
    function kumbha(bag, x, y, z, s) {
      const pot = [[0, 0], [.34, 0], [.3, .1], [.72, .36], [.78, .66], [.6, .92], [.34, 1.02], [.32, 1.16], [.5, 1.26], [0, 1.24]].map(p => new T.Vector2(...p));
      bag.add(KB.mat.brass, new T.LatheGeometry(pot, 22), { p: [x, y, z], s, color: '#f0b654' });
      bag.add(KB.mat.cloth, new T.TorusGeometry(.74, .05, 6, 30), { p: [x, y + .6 * s, z], r: [Math.PI / 2, 0, 0], s, color: '#c4123c' });
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2;
        const m = new T.Matrix4().makeTranslation(x + Math.sin(a) * .3 * s, y + 1.2 * s, z + Math.cos(a) * .3 * s)
          .multiply(new T.Matrix4().makeRotationY(a))
          .multiply(new T.Matrix4().makeRotationX(Math.PI + .95))
          .multiply(new T.Matrix4().makeScale(s, s, s));
        bag.add(KB.mat.leaf, KB.leaf(.95, .2), { m });
      }
      bag.add(KB.mat.cloth, KB.shapes.ball, { p: [x, y + 1.55 * s, z], s: [.34 * s, .42 * s, .34 * s], color: '#8a5a2c' });
      bag.add(KB.mat.cloth, new T.ConeGeometry(.16, .26, 10), { p: [x, y + 2.02 * s, z], s, color: '#a8763c' });
    }
    function banana(bag, x, y, z, side) {
      bag.add(KB.mat.leaf, new T.CylinderGeometry(.14, .26, 3.6, 9), { p: [x, y + 1.8, z], color: '#5d8a3c' });
      for (let i = 0; i < 8; i++) {
        const len = rand(2.4, 3.3), wid = rand(.42, .6), a = new T.Color('#2a7a35'), b = new T.Color('#74b83c');
        const leaf = KB.surface(12, 4, (u, v) => {
          const s = v * 2 - 1, w = wid * Math.sin(Math.PI * Math.min(.97, u * .88 + .08));
          return [s * w, Math.sin(u * 2.5) * len * .42, u * len * .8 + Math.abs(s) * .02];
        }, (u, v, c) => { c.lerpColors(a, b, u * .5 + Math.sin(u * 30) * .08); if (Math.abs(v - .5) < .1) c.set('#b9d46a'); });
        bag.add(KB.mat.leaf, leaf, { p: [x, y + 3.2 + rand(-.3, .35), z], r: [rand(-.2, .2), i / 8 * Math.PI * 2 + rand(-.3, .3), 0], order: 'YXZ' });
      }
      bag.add(KB.mat.bloom, KB.shapes.marigold, { p: [x - side * .3, y + 2.6, z + .3], s: [.2, .34, .2], color: '#8a1438' });
    }
    function palm(bag, material, x, z, h, lean) {
      const curve = new T.QuadraticBezierCurve3(new T.Vector3(x, .4, z), new T.Vector3(x, h * .6, z), new T.Vector3(x + lean, h, z));
      bag.add(material, new T.TubeGeometry(curve, 8, .2, 6), { color: '#2c1830' });
      for (let i = 0; i < 8; i++) {
        const len = rand(2.6, 3.8);
        const frond = KB.surface(8, 2, (u, v) => {
          const s = v * 2 - 1, w = .48 * Math.sin(Math.PI * Math.min(.98, u * .9 + .06)) * (1 - u * .35);
          return [s * w, Math.sin(u * 2.9) * 1.1 - u * u * 1.1 + Math.abs(s) * -.18, u * len];
        });
        bag.add(material, frond, { p: [x + lean, h, z], r: [0, i / 8 * Math.PI * 2 + rand(-.3, .3), 0], color: '#2a1a34' });
      }
    }
    function paintSolid(geo, color) {
      const c = new T.Color(color), n = geo.attributes.position.count, data = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) data.set([c.r, c.g, c.b], i * 3);
      geo.setAttribute('color', new T.BufferAttribute(data, 3));
    }
  };

  /* ── painted textures ── */
  function drawSilk(x, w, h) {
    const base = x.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#9c1236'); base.addColorStop(.5, '#7d0b30'); base.addColorStop(1, '#4e0724');
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 4) { x.fillStyle = i % 8 ? 'rgba(255,190,190,.05)' : 'rgba(20,0,10,.1)'; x.fillRect(i, 0, 2, h); }
    for (let j = 0; j < h; j += 5) { x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(0, j, w, 2); }
    const gold = x.createLinearGradient(0, 0, w, h);
    gold.addColorStop(0, '#f6c655'); gold.addColorStop(.3, '#c9821c'); gold.addColorStop(.55, '#f9d374'); gold.addColorStop(.8, '#b36f14'); gold.addColorStop(1, '#efbb4c');
    x.fillStyle = gold; x.strokeStyle = gold;
    const line = (inset, lw) => { x.lineWidth = lw; x.strokeRect(inset, inset, w - inset * 2, h - inset * 2); };
    line(26, 16); line(52, 4); line(148, 4); line(166, 10);
    /* temple border: rows of little gopurams facing inwards */
    const spire = () => { x.beginPath(); x.moveTo(-22, 0); x.lineTo(0, -54); x.lineTo(22, 0); x.fill(); x.beginPath(); x.arc(0, -64, 6, 0, 7); x.fill(); };
    for (let px = 90; px < w - 80; px += 52) {
      x.save(); x.translate(px, 134); spire(); x.restore();
      x.save(); x.translate(px, h - 134); x.rotate(Math.PI); spire(); x.restore();
    }
    for (let py = 190; py < h - 180; py += 52) {
      x.save(); x.translate(134, py); x.rotate(-Math.PI / 2); spire(); x.restore();
      x.save(); x.translate(w - 134, py); x.rotate(Math.PI / 2); spire(); x.restore();
    }
    /* scattered butis */
    for (let row = 0, py = 260; py < h - 250; py += 92, row++) {
      for (let px = 250 + (row % 2) * 46; px < w - 230; px += 92) {
        if (Math.hypot(px - w / 2, py - h * .36) < 300) continue;
        for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; x.beginPath(); x.ellipse(px + Math.cos(a) * 9, py + Math.sin(a) * 9, 7, 3.5, a, 0, 7); x.fill(); }
      }
    }
    const cx = w / 2, cy = h * .36;
    x.save(); x.translate(cx, cy);
    const ring = (r, lw) => { x.lineWidth = lw; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); };
    ring(150, 8); ring(170, 3); ring(232, 4);
    for (let i = 0; i < 24; i++) {
      x.save(); x.rotate(i / 24 * 6.283);
      x.beginPath(); x.moveTo(0, -176); x.quadraticCurveTo(30, -208, 0, -258); x.quadraticCurveTo(-30, -208, 0, -176); x.lineWidth = 5; x.stroke();
      x.beginPath(); x.arc(0, -280, 7, 0, 7); x.fill();
      x.restore();
    }
    x.font = '700 150px "Noto Serif Kannada", serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('ಶ್ರೀ', 0, 8);
    x.restore();
  }

  function drawFeather(x, w, h) {
    const cx = w / 2, eyeY = h * .27;
    x.lineCap = 'round';
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 150; i++) {
        const k = i / 150, y = h * .93 - k * h * .74;
        const len = 60 + Math.sin(Math.min(1, k * .85 + .08) * Math.PI) * 190;
        const hue = k > .6 ? 120 - (k - .6) * 150 : 150 - k * 40;
        x.strokeStyle = 'hsla(' + (hue + rand(-12, 12)) + ',' + rand(55, 85) + '%,' + rand(26, 50) + '%,' + rand(.6, .95) + ')';
        x.lineWidth = rand(1.6, 3.4);
        x.beginPath();
        x.moveTo(cx, y);
        x.quadraticCurveTo(cx + side * len * .5, y - len * .25, cx + side * len * rand(.82, 1), y - len * rand(.55, .8));
        x.stroke();
      }
    }
    for (let i = 0; i < 260; i++) {
      const a = i / 260 * 6.283, r = rand(150, 215);
      x.strokeStyle = 'hsla(' + rand(38, 95) + ',75%,' + rand(38, 60) + '%,.85)';
      x.lineWidth = rand(1.5, 3);
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * 60, eyeY + Math.sin(a) * 76);
      x.lineTo(cx + Math.cos(a) * r, eyeY + Math.sin(a) * r * 1.2 - 14);
      x.stroke();
    }
    const oval = (rx, ry, dy, color) => { x.fillStyle = color; x.beginPath(); x.ellipse(cx, eyeY + dy, rx, ry, 0, 0, 7); x.fill(); };
    oval(128, 162, 0, '#8a7a1e'); oval(114, 146, 2, '#d8b342'); oval(96, 122, 8, '#1d8f5e'); oval(82, 100, 16, '#0fc0b4'); oval(58, 72, 28, '#172a92'); oval(34, 42, 40, '#0b0c3c');
    x.fillStyle = '#082d38';
    x.beginPath(); x.moveTo(cx, eyeY + 90); x.quadraticCurveTo(cx - 24, eyeY + 60, cx, eyeY + 62); x.quadraticCurveTo(cx + 24, eyeY + 60, cx, eyeY + 90); x.fill();
    x.fillStyle = 'rgba(160,255,240,.5)';
    x.beginPath(); x.ellipse(cx - 16, eyeY + 18, 10, 18, .5, 0, 7); x.fill();
    x.strokeStyle = '#e8d9a2'; x.lineWidth = 7;
    x.beginPath(); x.moveTo(cx, h); x.quadraticCurveTo(cx + 12, h * .66, cx, eyeY + 92); x.stroke();
  }

  function drawRays(x, w) {
    const c = w / 2;
    x.translate(c, c);
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * 6.283 + rand(-.03, .03), len = c * rand(.5, 1), half = rand(.008, .028);
      const g = x.createRadialGradient(0, 0, c * .08, 0, 0, len);
      g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, len, a - half, a + half); x.fill();
    }
  }
})(window.KB || {});
