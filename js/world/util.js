'use strict';
/* Small helpers shared by the world: easing, a seeded random, geometry merging, canvas textures. */
window.KB = window.KB || {};
(KB => {
  const T = window.THREE;
  if (!T) return;

  KB.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  KB.lerp = (a, b, t) => a + (b - a) * t;
  KB.smooth = t => { t = KB.clamp(t); return t * t * (3 - 2 * t); };
  KB.range = (v, a, b) => KB.clamp((v - a) / (b - a));

  let seed = 20270208;
  KB.rand = (a = 0, b = 1) => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a);
  };
  KB.pick = list => list[Math.floor(KB.rand(0, list.length))];

  /* Surface from a function (u,v in 0…1) → [x,y,z], with a colour per vertex. */
  KB.surface = (nu, nv, shape, paint) => {
    const pos = [], col = [], uv = [], index = [], c = new T.Color();
    for (let i = 0; i <= nu; i++) {
      for (let j = 0; j <= nv; j++) {
        const u = i / nu, v = j / nv;
        pos.push(...shape(u, v));
        uv.push(v, u);
        if (paint) { paint(u, v, c); col.push(c.r, c.g, c.b); }
      }
    }
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j, b = a + nv + 1;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (paint) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };

  /* Rough up a solid so it catches light like petals or stone. */
  KB.jitter = (geo, amount) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const p = g.attributes.position, seen = new Map(), v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const key = v.x.toFixed(3) + ',' + v.y.toFixed(3) + ',' + v.z.toFixed(3);
      if (!seen.has(key)) seen.set(key, 1 + KB.rand(-amount, amount));
      v.multiplyScalar(seen.get(key));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  };

  /* Collects many parts and merges them into one mesh per material: few draw calls, rich detail.
     Parts are only referenced until build(), then written straight into the final buffers. */
  const q = new T.Quaternion(), e = new T.Euler(), vp = new T.Vector3(), vs = new T.Vector3();
  const flat = new WeakMap(), normalMatrix = new T.Matrix3();
  KB.Bag = class {
    constructor() { this.lists = new Map(); }
    add(material, geometry, o = {}) {
      let g = geometry;
      if (geometry.index) {
        if (!flat.has(geometry)) flat.set(geometry, geometry.toNonIndexed());
        g = flat.get(geometry);
      }
      const m = new T.Matrix4();
      if (o.m) m.copy(o.m);
      else {
        const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0];
        const s = o.s === undefined ? [1, 1, 1] : Array.isArray(o.s) ? o.s : [o.s, o.s, o.s];
        m.compose(vp.set(p[0], p[1], p[2]), q.setFromEuler(e.set(r[0], r[1], r[2], o.order || 'XYZ')), vs.set(s[0], s[1], s[2]));
      }
      const color = o.color !== undefined ? new T.Color(o.color) : g.attributes.color ? null : new T.Color(0xffffff);
      if (!this.lists.has(material)) this.lists.set(material, []);
      this.lists.get(material).push({ g, m, color });
      return this;
    }
    build(parent = new T.Group()) {
      for (const [material, list] of this.lists) {
        const total = list.reduce((sum, part) => sum + part.g.attributes.position.count, 0);
        const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3), uv = new Float32Array(total * 2);
        let at = 0;
        for (const { g, m, color } of list) {
          const P = g.attributes.position.array, N = g.attributes.normal.array, n = g.attributes.position.count;
          const C = g.attributes.color?.array, U = g.attributes.uv?.array;
          const a = m.elements, b = normalMatrix.getNormalMatrix(m).elements;
          for (let i = 0, k = 0, w = at * 3; i < n; i++, k += 3, w += 3) {
            const x = P[k], y = P[k + 1], z = P[k + 2], nx = N[k], ny = N[k + 1], nz = N[k + 2];
            pos[w] = a[0] * x + a[4] * y + a[8] * z + a[12];
            pos[w + 1] = a[1] * x + a[5] * y + a[9] * z + a[13];
            pos[w + 2] = a[2] * x + a[6] * y + a[10] * z + a[14];
            const X = b[0] * nx + b[3] * ny + b[6] * nz, Y = b[1] * nx + b[4] * ny + b[7] * nz, Z = b[2] * nx + b[5] * ny + b[8] * nz;
            const len = Math.sqrt(X * X + Y * Y + Z * Z) || 1;
            nor[w] = X / len; nor[w + 1] = Y / len; nor[w + 2] = Z / len;
            col[w] = color ? color.r : C[k];
            col[w + 1] = color ? color.g : C[k + 1];
            col[w + 2] = color ? color.b : C[k + 2];
          }
          if (U) uv.set(U, at * 2);
          at += n;
        }
        const out = new T.BufferGeometry();
        out.setAttribute('position', new T.BufferAttribute(pos, 3));
        out.setAttribute('normal', new T.BufferAttribute(nor, 3));
        out.setAttribute('color', new T.BufferAttribute(col, 3));
        out.setAttribute('uv', new T.BufferAttribute(uv, 2));
        out.computeBoundingSphere();
        parent.add(new T.Mesh(out, material));
      }
      this.lists.clear();
      return parent;
    }
  };

  KB.canvasTexture = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  KB.glowTexture = () => KB.canvasTexture(128, 128, (x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(.25, 'rgba(255,255,255,.45)');
    g.addColorStop(.6, 'rgba(255,255,255,.1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
  });

  /* A ringed mandala, used for the sanctum halo and the floor rangoli. */
  KB.mandalaTexture = (color = '#ffd27a', size = 1024) => KB.canvasTexture(size, size, (x, w) => {
    const c = w / 2;
    x.translate(c, c);
    x.strokeStyle = x.fillStyle = color;
    const circle = (r, lw) => { x.lineWidth = lw; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); };
    const petals = (n, r0, r1, half, lw) => {
      x.lineWidth = lw;
      for (let i = 0; i < n; i++) {
        x.save(); x.rotate(i * Math.PI * 2 / n);
        x.beginPath();
        x.moveTo(0, -r0);
        x.quadraticCurveTo(half, -(r0 + r1) / 2, 0, -r1);
        x.quadraticCurveTo(-half, -(r0 + r1) / 2, 0, -r0);
        x.stroke(); x.restore();
      }
    };
    const dots = (n, r, rad) => {
      for (let i = 0; i < n; i++) {
        const a = i * Math.PI * 2 / n;
        x.beginPath(); x.arc(Math.cos(a) * r, Math.sin(a) * r, rad, 0, 7); x.fill();
      }
    };
    const k = w / 1024;
    circle(60 * k, 6 * k); dots(12, 36 * k, 7 * k); petals(12, 62 * k, 170 * k, 50 * k, 5 * k);
    circle(185 * k, 4 * k); dots(40, 208 * k, 6 * k); circle(232 * k, 3 * k);
    petals(20, 236 * k, 350 * k, 58 * k, 5 * k); petals(20, 260 * k, 320 * k, 26 * k, 3 * k);
    circle(362 * k, 6 * k); dots(72, 386 * k, 5 * k); circle(408 * k, 2 * k);
    petals(48, 410 * k, 480 * k, 24 * k, 4 * k); dots(48, 498 * k, 5 * k);
  });
})(window.KB);
