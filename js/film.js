/* Noor Mahal: the WebGL "film" behind the page (Three.js r149).
   Layers, back to front:
   1. Photo plane: cover-fit photos with a slow camera push, mouse parallax,
      a heat-shimmer breath, warm grade, light leak, film grain, and a
      noise dissolve with a glowing gold edge between scenes.
   2. Real 3D rose and marigold petals (instanced), lit, drifting in a wind
      field that reacts to scrolling.
   3. Gold dust bokeh (points shader), soft and out of focus near the lens.
   4. A monogram made of gold particles for the opening, which explodes on tap. */
window.FILM = (() => {
  const T = window.THREE;

  function create(canvas, opts) {
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); }
    catch (e) { return null; }
    if (!renderer.getContext()) return null;
    const small = innerWidth < 760, reduce = opts.reduce;
    const DPR = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
    renderer.setPixelRatio(DPR);
    renderer.autoClear = false;
    renderer.outputEncoding = T.sRGBEncoding;

    /* ---------------- 1. photo plane ---------------- */
    const black = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
    const U = {
      tA: { value: black }, tB: { value: black }, rA: { value: 1 }, rB: { value: 1 }, scr: { value: 1 },
      mixv: { value: 0 }, zA: { value: 1 }, zB: { value: 1 }, fA: { value: new T.Vector2(.5, .5) }, fB: { value: new T.Vector2(.5, .5) },
      time: { value: 0 }, mouse: { value: new T.Vector2() }, dim: { value: 0 }, blur: { value: 0 }, reveal: { value: 0 }, res: { value: new T.Vector2(1, 1) }
    };
    const photoMat = new T.ShaderMaterial({
      uniforms: U, depthTest: false, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader: `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D tA, tB; uniform float rA, rB, scr, mixv, zA, zB, time, dim, blur, reveal;
        uniform vec2 fA, fB, mouse, res;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.03; a *= .5; } return v; }
        vec2 cover(vec2 uv, float img, float z, vec2 foc){
          vec2 s = scr > img ? vec2(1., img/scr) : vec2(scr/img, 1.);
          s /= (z * 1.04);
          vec2 h = s * .5, c = clamp(foc, h, 1. - h);
          vec2 p = c + (uv - .5) * s;
          p += mouse * .012 * s;
          p += .0018 * vec2(sin(time*.6 + uv.y*4.), cos(time*.5 + uv.x*4.));
          return p;
        }
        vec3 tex(sampler2D t, vec2 p){ return texture2D(t, p, blur * 4.5).rgb; }
        void main(){
          vec2 uv = vUv;
          vec3 col = tex(tA, cover(uv, rA, zA, fA));
          if (mixv > .001) {
            vec3 b = tex(tB, cover(uv, rB, zB, fB));
            float n = fbm(uv * vec2(scr, 1.) * 2.6 + time * .03);
            float w = .16, p = mixv * (1. + 2.*w) - w;
            float e = smoothstep(n - w, n + w, p);
            col = mix(col, b, e);
            col += vec3(1., .72, .32) * pow(e * (1. - e) * 4., 3.) * .9;
          }
          if (reveal < .999) {
            float n2 = fbm(uv * vec2(scr, 1.) * 3.2 + 7.3);
            float q = reveal * 1.4 - .2, r = smoothstep(n2 - .12, n2 + .12, q);
            col = mix(vec3(0.), col, r) + vec3(1., .7, .3) * pow(r*(1.-r)*4., 3.) * .8;
          }
          col = pow(col, vec3(1.04)) * vec3(1.05, 1.0, .93);
          vec2 lp = vec2(.75 + .2*sin(time*.11), .15 + .1*cos(time*.13));
          col += vec3(1., .55, .2) * .10 * smoothstep(.75, 0., distance(uv*vec2(scr,1.), lp*vec2(scr,1.)));
          float v = smoothstep(1.25, .35, length((uv - .5) * vec2(1.1, 1.3)));
          col *= mix(.45, 1., v);
          col *= 1. - dim;
          col += (hash(uv * res + fract(time)) - .5) * .045;
          gl_FragColor = vec4(col, 1.);
        }`
    });
    const photoScene = new T.Scene(), photoCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    photoScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), photoMat));

    /* ---------------- 3D world ---------------- */
    const scene = new T.Scene();
    scene.fog = new T.Fog(0x1a0d08, 10, 26);
    const cam = new T.PerspectiveCamera(45, 1, .1, 60); cam.position.set(0, 0, 10);
    scene.add(new T.AmbientLight(0xffe2c4, .55));
    const key = new T.DirectionalLight(0xffd9a8, 1.25); key.position.set(-4, 6, 8); scene.add(key);
    const rim = new T.PointLight(0xff9a4a, 1.4, 30); rim.position.set(5, -2, 4); scene.add(rim);

    /* ---------------- 2. petals ---------------- */
    const shape = new T.Shape();
    shape.moveTo(0, -.5); shape.bezierCurveTo(.55, -.35, .62, .35, .12, .62); shape.quadraticCurveTo(0, .52, -.12, .62); shape.bezierCurveTo(-.62, .35, -.55, -.35, 0, -.5);
    const pg = new T.ShapeGeometry(shape, 14);
    const pos = pg.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, .38 * x * x - .14 * (y + .5) * (y + .5) + .05 * Math.sin(y * 4)); }
    pg.computeVertexNormals();
    const vc = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), x = pos.getX(i), k = .5 + .5 * Math.min(1, (y + .5) / 1.05) + .12 * Math.abs(x); vc[i * 3] = vc[i * 3 + 1] = vc[i * 3 + 2] = Math.min(1.1, k); }
    pg.setAttribute('color', new T.BufferAttribute(vc, 3));
    const pmat = new T.MeshPhongMaterial({ side: T.DoubleSide, vertexColors: true, shininess: 60, specular: 0x6a4a3a, emissive: 0x1a0404 });
    const NP = reduce ? 0 : small ? 90 : 170;
    const petals = new T.InstancedMesh(pg, pmat, Math.max(1, NP));
    petals.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const pal = [0x7d0a1e, 0x9b1028, 0xb5173a, 0x8e0f24, 0xd8466a, 0xf2a6a0, 0xf7e6d4, 0xb5173a, 0xe8891c, 0x9b1028];
    const P = [], m4 = new T.Matrix4(), q = new T.Quaternion(), e3 = new T.Euler(), v3 = new T.Vector3(), s3 = new T.Vector3();
    const spawn = (p, top) => {
      p.x = (Math.random() - .5) * 18; p.y = top ? 7 + Math.random() * 4 : (Math.random() - .5) * 14; p.z = -7 + Math.random() * 13;
      p.vx = 0; p.vy = -(.35 + Math.random() * .55); p.vz = 0;
      p.rx = Math.random() * 6; p.ry = Math.random() * 6; p.rz = Math.random() * 6;
      p.sx = (Math.random() - .5) * 1.6; p.sy = (Math.random() - .5) * 1.6; p.sz = (Math.random() - .5) * 1.2;
      p.k = .12 + Math.random() * .16; p.ph = Math.random() * 6;
    };
    for (let i = 0; i < NP; i++) { const p = {}; spawn(p, false); P.push(p); petals.setColorAt(i, new T.Color(pal[i % pal.length])); }
    if (NP) { petals.instanceColor.needsUpdate = true; scene.add(petals); } else petals.count = 0;

    /* ---------------- 3. gold dust ---------------- */
    const ND = reduce ? 0 : small ? 380 : 700;
    const dg = new T.BufferGeometry(), dp = new Float32Array(ND * 3), dr = new Float32Array(ND);
    for (let i = 0; i < ND; i++) { dp[i * 3] = (Math.random() - .5) * 22; dp[i * 3 + 1] = (Math.random() - .5) * 14; dp[i * 3 + 2] = -8 + Math.random() * 17; dr[i] = Math.random(); }
    dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('aR', new T.BufferAttribute(dr, 1));
    const DU = { time: { value: 0 }, lift: { value: 0 }, amt: { value: 1 }, px: { value: DPR } };
    const dust = new T.Points(dg, new T.ShaderMaterial({
      uniforms: DU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `uniform float time, lift, px; attribute float aR; varying float vA, vS;
        void main(){ vec3 p = position;
          p.y = mod(p.y + time * (.12 + aR * .25) + lift + 7., 14.) - 7.;
          p.x += sin(time * .3 + aR * 20.) * .4;
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          float d = -mv.z; vS = smoothstep(4., .5, abs(d - 9.)) ;
          gl_PointSize = px * (2. + 26. * smoothstep(6., 1.2, d) + 3. * aR) * (8. / d);
          vA = (.35 + .65 * abs(sin(time * (.6 + aR) + aR * 30.)));
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float amt; varying float vA, vS;
        void main(){ vec2 c = gl_PointCoord - .5; float d = length(c);
          float core = smoothstep(.5, .0, d); float ring = smoothstep(.5, .42, d) * .25;
          float a = mix(core * core, core * .35 + ring, 1. - vS) * vA * amt;
          gl_FragColor = vec4(vec3(1., .82, .5) * a, a); }`
    }));
    if (ND) scene.add(dust);

    /* ---------------- 4. particle monogram ---------------- */
    let mono = null;
    const MU = { form: { value: 0 }, boom: { value: 0 }, time: { value: 0 }, px: { value: DPR } };
    function monogram(text, font) {
      const W = 900, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const ls = String(text).split('\n');
      x.font = `italic 300 100px ${font}`;
      const mw = Math.max(...ls.map(l => x.measureText(l).width));
      const fs = Math.min(280, 100 * W * .94 / mw, H * .9 / (ls.length * 1.02));
      x.font = `italic ${fs < 200 ? 400 : 300} ${fs}px ${font}`;
      ls.forEach((l, i) => x.fillText(l, W / 2, H / 2 + 10 + (i - (ls.length - 1) / 2) * fs * 1.02));
      const d = x.getImageData(0, 0, W, H).data, pts = [], step = small ? 3 : 2;
      for (let yy = 0; yy < H; yy += step) for (let xx = 0; xx < W; xx += step) if (d[(yy * W + xx) * 4 + 3] > 128) pts.push(xx, yy);
      const n = pts.length / 2, g = new T.BufferGeometry(), tg = new Float32Array(n * 3), st = new Float32Array(n * 3), rr = new Float32Array(n);
      const sc = (small ? 5.4 : 7.2) / W;
      for (let i = 0; i < n; i++) {
        tg[i * 3] = (pts[i * 2] - W / 2) * sc; tg[i * 3 + 1] = -(pts[i * 2 + 1] - H / 2) * sc + (small ? .9 : .6); tg[i * 3 + 2] = 0;
        const a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), R = 6 + Math.random() * 6;
        st[i * 3] = R * Math.sin(b) * Math.cos(a); st[i * 3 + 1] = R * Math.sin(b) * Math.sin(a); st[i * 3 + 2] = R * Math.cos(b) - 4; rr[i] = Math.random();
      }
      g.setAttribute('position', new T.BufferAttribute(tg, 3)); g.setAttribute('aS', new T.BufferAttribute(st, 3)); g.setAttribute('aR', new T.BufferAttribute(rr, 1));
      mono = new T.Points(g, new T.ShaderMaterial({
        uniforms: MU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `uniform float form, boom, time, px; attribute vec3 aS; attribute float aR; varying float vA;
          void main(){
            float f = clamp(form * 1.6 - aR * .6, 0., 1.); f = 1. - pow(1. - f, 3.);
            vec3 p = mix(aS, position, f);
            p += (1. - f) * vec3(sin(time + aR * 40.), cos(time * .8 + aR * 30.), 0.) * .6;
            p.xy += vec2(sin(time * 1.3 + aR * 50.), cos(time * 1.1 + aR * 60.)) * .015 * f;
            vec3 dir = normalize(position + vec3((aR - .5) * 2., (fract(aR * 7.) - .5) * 2., 1.5));
            p += dir * boom * (6. + aR * 10.) + vec3(0., 0., boom * boom * 8.);
            vec4 mv = modelViewMatrix * vec4(p, 1.);
            gl_PointSize = px * (2.2 + aR * 2.4 + boom * 6.) * (10. / -mv.z);
            vA = (.55 + .45 * sin(time * 3. + aR * 90.)) * (1. - boom) * smoothstep(0., .3, form);
            gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d) * vA;
          gl_FragColor = vec4(vec3(1., .84, .52) * a * 1.9, a); }`
      }));
      scene.add(mono);
    }

    /* ---------------- textures ---------------- */
    const loader = new T.TextureLoader(), tex = {};
    const big = Math.max(innerWidth, innerHeight) * DPR > 1300;
    function load(name, cb) {
      if (tex[name]) { tex[name].then(cb); return; }
      tex[name] = new Promise(res => loader.load(/[./]/.test(name) ? name : `media/${name}-${big ? 'l' : 'm'}.webp`, t => {
        t.encoding = T.sRGBEncoding; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1;
        t.userData.r = t.image.width / t.image.height; res(t);
      }, undefined, () => res(null)));
      tex[name].then(cb);
    }
    const shown = { a: null, b: null };
    function use(slot, name) {
      if (shown[slot] === name) return;
      shown[slot] = name;
      load(name, t => { if (!t || shown[slot] !== name) return; U['t' + slot.toUpperCase()].value = t; U['r' + slot.toUpperCase()].value = t.userData.r; });
    }

    /* ---------------- state + loop ---------------- */
    let W = 1, H = 1, wind = 0, scrollV = 0, lastY = scrollY, burst = 0, running = true, mx = 0, my = 0;
    function size() {
      W = innerWidth; H = innerHeight;
      renderer.setSize(W, H, false);
      U.scr.value = W / H; U.res.value.set(W * DPR, H * DPR);
      cam.aspect = W / H; cam.position.z = W < H ? 13 : 10; cam.updateProjectionMatrix();
    }
    addEventListener('resize', size); size();
    addEventListener('pointermove', e => { mx = (e.clientX / W - .5) * 2; my = (e.clientY / H - .5) * 2; }, { passive: true });
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(loop); });

    const clock = new T.Clock();
    function loop() {
      if (!running) return;
      const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
      U.time.value = t; DU.time.value = t; MU.time.value = t;
      const y = scrollY; scrollV += ((y - lastY) - scrollV) * .1; lastY = y;
      wind += (scrollV * .02 - wind) * .05;
      DU.lift.value += scrollV * .004;
      U.mouse.value.x += ((opts.autoDrift ? Math.sin(t * .2) * .3 : 0) + mx - U.mouse.value.x) * .04;
      U.mouse.value.y += (-my - U.mouse.value.y) * .04;
      cam.position.x += (mx * .35 - cam.position.x) * .03; cam.position.y += (-my * .25 - cam.position.y) * .03; cam.lookAt(0, 0, 0);

      for (let i = 0; i < NP; i++) {
        const p = P[i];
        if (p.boom) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 1.2 * dt; p.boom -= dt * .4; if (p.z > 9.5 || p.boom <= 0) { spawn(p, true); p.boom = 0; } }
        else {
          p.vy += (-(.35 + p.k) - p.vy) * .02;
          p.x += (Math.sin(t * .4 + p.ph + p.y * .3) * .35 + wind * 2.2) * dt; p.y += (p.vy - scrollV * .012) * dt; p.z += Math.cos(t * .3 + p.ph) * .15 * dt;
          if (p.y < -8 || p.y > 12 || Math.abs(p.x) > 12) spawn(p, p.y < -8 || Math.abs(p.x) > 12);
        }
        p.rx += p.sx * dt; p.ry += p.sy * dt; p.rz += p.sz * dt;
        e3.set(p.rx, p.ry, p.rz); q.setFromEuler(e3); v3.set(p.x, p.y, p.z); s3.setScalar(p.k * 2.2);
        m4.compose(v3, q, s3); petals.setMatrixAt(i, m4);
      }
      if (NP) petals.instanceMatrix.needsUpdate = true;
      burst = Math.max(0, burst - dt * .25);

      if (opts.onFrame) try { opts.onFrame(); } catch (e) { console.error(e); }
      renderer.clear();
      renderer.render(photoScene, photoCam);
      renderer.render(scene, cam);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    return {
      load, use, monogram,
      set(o) {
        if (o.a) use('a', o.a); if (o.b) use('b', o.b);
        for (const k of ['mixv', 'zA', 'zB', 'dim', 'blur', 'reveal']) if (k in o) U[k].value = o[k];
        if (o.fA) U.fA.value.set(o.fA[0], 1 - o.fA[1]); if (o.fB) U.fB.value.set(o.fB[0], 1 - o.fB[1]);
        if ('dust' in o) DU.amt.value = o.dust;
        if ('petals' in o && NP) petals.count = Math.round(NP * o.petals);
      },
      mono: MU,
      burst() {
        burst = 1;
        P.forEach((p, i) => { if (i % 3) return; p.boom = 1; const a = Math.random() * 6.28, r = Math.random() * 1.5; p.x = Math.cos(a) * r; p.y = Math.sin(a) * r; p.z = -2; const s = 4 + Math.random() * 7; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s + 1; p.vz = 9 + Math.random() * 7; });
      }
    };
  }
  return { create };
})();
