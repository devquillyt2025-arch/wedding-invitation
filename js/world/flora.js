'use strict';
/* Flowers, leaves, garlands, lotuses, lamps — and the materials everything is made of. */
(KB => {
  const T = window.THREE;
  if (!T) return;

  const std = o => new T.MeshStandardMaterial(Object.assign({ vertexColors: true }, o));
  KB.mat = {
    stone: std({ roughness: .86, metalness: .02 }),
    gold: std({ roughness: .28, metalness: .88, emissive: '#2a1600' }),
    brass: std({ roughness: .36, metalness: .82 }),
    bloom: std({ roughness: .78, metalness: 0, flatShading: true, emissive: '#2a0c04' }),
    leaf: std({ roughness: .62, metalness: .02, side: T.DoubleSide, emissive: '#06140a' }),
    petal: std({ roughness: .5, metalness: 0, side: T.DoubleSide, emissive: '#3a0a22', emissiveIntensity: .75 }),
    cloth: std({ roughness: .55, metalness: .2, side: T.DoubleSide, emissive: '#200006' }),
    conch: std({ roughness: .34, metalness: .12, side: T.DoubleSide })
  };

  const marigold = KB.jitter(new T.IcosahedronGeometry(1, 1), .2);
  const bud = new T.SphereGeometry(1, 6, 4);
  const tiny = KB.jitter(new T.IcosahedronGeometry(1, 0), .28);
  KB.shapes = { marigold, bud, ball: new T.SphereGeometry(1, 16, 12), box: new T.BoxGeometry(1, 1, 1) };

  /* A garland is a string of flower heads along a curve; `pattern` lists [colour, size] in order. */
  const point = new T.Vector3();
  KB.MARIGOLD = [['#ff8a00', 1], ['#ff9d0a', 1], ['#ffc41f', .95], ['#ff8a00', 1], ['#fff4df', .62], ['#fff4df', .62]];
  KB.JASMINE = [['#fffaf0', .72], ['#fff2dc', .66], ['#fffaf0', .72], ['#fffaf0', .72], ['#c4123c', .86]];
  KB.ROSE = [['#d81e4b', 1], ['#ff6f91', .92], ['#fff4ea', .66], ['#d81e4b', 1], ['#ffb3c4', .85]];
  KB.garland = (bag, curve, size, pattern, o = {}) => {
    const n = Math.max(2, Math.round(curve.getLength() / (size * (o.gap || 1.35))));
    for (let i = 0; i <= n; i++) {
      curve.getPointAt(i / n, point);
      const [color, k] = pattern[i % pattern.length];
      bag.add(KB.mat.bloom, size < .12 ? tiny : marigold, {
        p: [point.x + KB.rand(-.2, .2) * size, point.y + KB.rand(-.2, .2) * size, point.z + KB.rand(-.2, .2) * size],
        r: [KB.rand(0, 6), KB.rand(0, 6), KB.rand(0, 6)], s: size * k, color
      });
    }
  };
  KB.sag = (from, to, drop) => {
    const a = new T.Vector3(...from), b = new T.Vector3(...to);
    const m = a.clone().lerp(b, .5); m.y -= drop * 2;
    return new T.QuadraticBezierCurve3(a, m, b);
  };
  KB.line = (from, to) => new T.LineCurve3(new T.Vector3(...from), new T.Vector3(...to));

  /* mango leaf, hanging from the origin */
  KB.leaf = (len, wid, base = '#1f6b34', tip = '#57a447') => {
    const a = new T.Color(base), b = new T.Color(tip);
    return KB.surface(8, 4, (u, v) => {
      const s = v * 2 - 1, w = wid * Math.sin(Math.PI * Math.min(.98, u * .94 + .03)) * (1 - u * .25);
      return [s * w, -u * len, Math.abs(s) * w * .55 + Math.sin(u * 2.4) * len * .08];
    }, (u, v, c) => { c.lerpColors(a, b, u * .7 + Math.abs(v - .5) * .5); if (Math.abs(v - .5) < .05) c.set('#a9c86a'); });
  };

  /* a lotus petal standing on the origin, cupped towards the flower's heart */
  const lotusPetal = (len, wid, colors) => {
    const [base, mid, tip] = colors.map(c => new T.Color(c));
    return KB.surface(16, 8, (u, v) => {
      const s = v * 2 - 1;
      const end = u > .82 ? (u - .82) / .18 : 0;
      const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, u * .86 + .07)), .72) * (1 - end * end * .94);
      return [s * w, u * len, -s * s * w * .5 + Math.sin(u * Math.PI) * len * .15 - end * end * len * .03];
    }, (u, v, c) => {
      const s = Math.abs(v * 2 - 1);
      if (u < .45) c.lerpColors(base, mid, u / .45); else c.lerpColors(mid, tip, (u - .45) / .55);
      c.lerp(base, Math.max(0, .45 - s) * .55 * (1 - u));
      if (Math.sin(v * 46) > .86) c.multiplyScalar(.88);
    });
  };

  const layers = [
    { n: 11, len: 3.5, wid: .95, r: .55, open: 1.42, shut: .2, y: 0 },
    { n: 10, len: 3.05, wid: .84, r: .48, open: 1.05, shut: .13, y: .1 },
    { n: 9, len: 2.5, wid: .68, r: .42, open: .72, shut: .07, y: .2 },
    { n: 7, len: 1.85, wid: .5, r: .36, open: .42, shut: .02, y: .3 }
  ];
  const place = new T.Matrix4(), turn = new T.Matrix4(), lean = new T.Matrix4();
  const petalMatrix = (out, layer, i, offset, k) => {
    const a = (i + offset) / layer.n * Math.PI * 2;
    out.makeTranslation(Math.sin(a) * layer.r, layer.y, Math.cos(a) * layer.r);
    turn.makeRotationY(a);
    lean.makeRotationX(KB.lerp(layer.shut, layer.open, k));
    return out.multiply(turn).multiply(lean);
  };

  /* a lotus that never moves is baked into the shared meshes, costing no extra draw calls */
  const shapes = new Map();
  KB.lotusInto = (bag, x, y, z, scale, bloom, colors) => {
    const key = colors.join();
    if (!shapes.has(key)) shapes.set(key, layers.map(l => lotusPetal(l.len, l.wid, colors)));
    const world = new T.Matrix4().makeTranslation(x, y, z).scale(new T.Vector3(scale, scale, scale));
    layers.forEach((layer, li) => {
      for (let i = 0; i < layer.n; i++) bag.add(KB.mat.petal, shapes.get(key)[li], { m: petalMatrix(place, layer, i, li * .5, KB.smooth(bloom)).premultiply(world) });
    });
    bag.add(KB.mat.gold, new T.CylinderGeometry(.55, .34, .7, 12), { p: [x, y + .55 * scale, z], s: scale, color: '#f0b53e' });
  };

  KB.lotus = (scale = 1, colors = ['#fff3e6', '#ff93b4', '#d92f72']) => {
    const group = new T.Group();
    const pivots = [];
    layers.forEach((layer, li) => {
      const geo = lotusPetal(layer.len, layer.wid, colors);
      const mesh = new T.InstancedMesh(geo, KB.mat.petal, layer.n);
      mesh.frustumCulled = false;
      group.add(mesh);
      pivots.push({ mesh, layer, offset: li * .5 });
    });
    const bag = new KB.Bag();
    bag.add(KB.mat.gold, new T.CylinderGeometry(.55, .34, .7, 24), { p: [0, .55, 0], color: '#f0b53e' });
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996, r = .5 + KB.rand(0, .16), h = KB.rand(.55, 1.05);
      bag.add(KB.mat.gold, new T.CylinderGeometry(.014, .014, h, 4), { p: [Math.cos(a) * r, .6 + h / 2, Math.sin(a) * r], r: [Math.sin(a) * .28, 0, -Math.cos(a) * .28], color: '#ffd66a' });
      bag.add(KB.mat.gold, bud, { p: [Math.cos(a) * (r + h * .14), .62 + h, Math.sin(a) * (r + h * .14)], s: .048, color: '#ffe9a0' });
    }
    bag.build(group);

    const m = new T.Matrix4();
    let last = -1;
    group.setBloom = b => {
      if (Math.abs(b - last) < .001) return;
      last = b;
      const k = KB.smooth(b);
      for (const { mesh, layer, offset } of pivots) {
        for (let i = 0; i < layer.n; i++) mesh.setMatrixAt(i, petalMatrix(m, layer, i, offset, k));
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
    group.setBloom(0);
    group.scale.setScalar(scale);
    return group;
  };

  /* a lily pad with its notch */
  KB.pad = () => {
    const a = new T.Color('#0f4a38'), b = new T.Color('#3f8a52');
    return KB.surface(4, 28, (u, v) => {
      const t = .22 + v * (Math.PI * 2 - .44), r = u * (1 + Math.sin(t * 9) * .015);
      return [Math.cos(t) * r, .03 + u * u * u * .08, Math.sin(t) * r];
    }, (u, v, c) => { c.lerpColors(a, b, u * u); if (Math.sin(v * 70) > .93 && u > .15) c.lerp(b, .55); });
  };

  /* lamp bowl; flames are drawn separately as glowing points */
  const bowl = new T.LatheGeometry([[0, 0], [.34, .02], [.5, .12], [1, .34], [1.02, .42], [.82, .4], [0, .3]].map(p => new T.Vector2(...p)), 20);
  KB.diya = (bag, p, s) => bag.add(KB.mat.brass, bowl, { p, s, color: '#e2a54a' });

  /* tall temple lamp (deepa sthamba) */
  const stem = new T.LatheGeometry([[0, 0], [.9, 0], [.95, .12], [.4, .3], [.16, .6], [.22, 1.1], [.12, 1.4], [.12, 2.6], [.26, 2.8], [.12, 3], [.12, 3.6], [.72, 3.82], [.78, 3.95], [.5, 3.9], [.14, 3.96], [.1, 4.5], [.24, 4.7], [0, 5.05]].map(p => new T.Vector2(...p)), 24);
  KB.lampStand = (bag, flames, p, s) => {
    bag.add(KB.mat.brass, stem, { p, s, color: '#e8ae52' });
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      flames.add(p[0] + Math.cos(a) * .66 * s, p[1] + 4.2 * s, p[2] + Math.sin(a) * .66 * s, .85 * s);
    }
    flames.add(p[0], p[1] + 5.35 * s, p[2], 1.1 * s);
  };

  /* every flame in the world is one point sprite that flickers in the shader */
  KB.Flames = class {
    constructor() { this.data = []; }
    add(x, y, z, size) { this.data.push(x, y, z, size, KB.rand(0, 100)); return this; }
    build(uniforms) {
      const n = this.data.length / 5;
      const pos = new Float32Array(n * 3), size = new Float32Array(n), phase = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        pos.set(this.data.slice(i * 5, i * 5 + 3), i * 3);
        size[i] = this.data[i * 5 + 3]; phase[i] = this.data[i * 5 + 4];
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('aSize', new T.BufferAttribute(size, 1));
      g.setAttribute('aPhase', new T.BufferAttribute(phase, 1));
      const points = new T.Points(g, new T.ShaderMaterial({
        uniforms, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `
          attribute float aSize, aPhase; uniform float uTime, uScale; varying float vP;
          void main(){
            vP = aPhase;
            vec4 mv = modelViewMatrix*vec4(position,1.);
            gl_Position = projectionMatrix*mv;
            gl_PointSize = aSize * uScale * (1. + .08*sin(uTime*9.+aPhase)) / -mv.z;
          }`,
        fragmentShader: `
          uniform float uTime; varying float vP;
          void main(){
            vec2 p = gl_PointCoord - .5;
            float sway = sin(uTime*7. + vP + p.y*7.)*.03 * max(0., -p.y+.2);
            vec2 q = vec2((p.x + sway)*3.4, (p.y - .07)*1.9);
            q.x *= 1. + max(0., -q.y)*1.5;
            float core = smoothstep(.5, .12, length(q));
            float halo = pow(max(0., 1. - length(p)*2.), 2.6);
            vec3 c = vec3(1., .78, .32)*core*3.2 + vec3(1., .42, .08)*halo*.75;
            float a = max(core, halo);
            if (a < .01) discard;
            gl_FragColor = vec4(c, a);
          }`
      }));
      points.frustumCulled = false;
      return points;
    }
  };
})(window.KB || {});
