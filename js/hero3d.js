/* 3D hero: real gear photos (shipped in /images, from Unsplash) as floating cards in a Three.js scene. */
function mountHero(el) {
  let gl = null;
  try { const c = document.createElement('canvas'); gl = c.getContext('webgl') || c.getContext('experimental-webgl'); } catch (e) { }
  if (!window.THREE || !gl) { el.innerHTML = `<div class="hero-fallback">${art('bundle', 2)}</div>`; return; }
  const T = THREE;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  el.innerHTML = ''; el.appendChild(renderer.domElement); renderer.domElement.setAttribute('aria-label', 'Floating photos of a cinema camera, gimbal and studio lights'); renderer.domElement.setAttribute('role', 'img');
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.set(0, 0.6, 17); camera.lookAt(0, 0, 0);
  const root = new T.Group(); scene.add(root);
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dirty = true;

  // stage floor glow + ring
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d');
  const gr = cx.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(184,165,255,.55)'); gr.addColorStop(0.5, 'rgba(116,87,245,.22)'); gr.addColorStop(1, 'rgba(16,24,39,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
  const floor = mesh(new T.CircleGeometry(6.5, 64), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false }), 0, -3.2, 0); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const ring = mesh(new T.TorusGeometry(4.2, 0.012, 8, 120), new T.MeshBasicMaterial({ color: 0xb8a5ff, transparent: true, opacity: 0.5 }), 0, -3.19, 0); ring.rotation.x = Math.PI / 2; root.add(ring);

  const halo = mesh(new T.PlaneGeometry(11, 9), new T.MeshBasicMaterial({ map: floor.material.map, transparent: true, opacity: 0.55, depthWrite: false }), 0, 0.2, -3); halo.renderOrder = -1; root.add(halo);

  // photo cards: [image, width, height, x, y, z, tilt-y, tilt-z, float phase]
  const CARDS = [
    ['gimbal-red', 3.1, 3.9, 0.1, 0.1, 0.4, -0.08, 0.0, 0],
    ['softbox-blue', 3.3, 2.2, -2.7, 1.55, -1.4, 0.22, 0.03, 2],
    ['cinema-red', 2.2, 3.1, 3.0, 0.85, -0.7, -0.2, -0.03, 4],
    ['gimbal-ronin', 2.5, 1.65, -2.55, -1.6, 1.5, 0.2, -0.04, 1],
    ['led-panels', 2.6, 1.7, 2.55, -1.75, 1.7, -0.2, 0.04, 3],
    ['studio-purple', 2.0, 1.5, 0.4, 2.55, -1.9, 0.05, 0.02, 5]
  ];
  const floats = [], cards = [];
  CARDS.forEach(([name, w, h, x, y, z, ry, rz, ph], idx) => {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, rz); g.userData = { y, ph };
    const glow = { material: { opacity: 0 } };
    const card = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    card.renderOrder = idx + 1;
    g.add(card); root.add(g); floats.push(g); cards.push({ card, glow, w, h, name });
  });
  // draw the photo into a rounded-corner canvas (cover crop) so the card has real corners and a soft edge
  cards.forEach(c => {
    const im = new Image();
    im.onload = () => {
      const S = 768, cw = c.w >= c.h ? S : Math.round(S * c.w / c.h), ch = c.w >= c.h ? Math.round(S * c.h / c.w) : S;
      const k = document.createElement('canvas'); k.width = cw; k.height = ch; const x = k.getContext('2d');
      const r = Math.round(Math.min(cw, ch) * 0.07);
      x.beginPath(); x.moveTo(r, 0); x.arcTo(cw, 0, cw, ch, r); x.arcTo(cw, ch, 0, ch, r); x.arcTo(0, ch, 0, 0, r); x.arcTo(0, 0, cw, 0, r); x.closePath(); x.save(); x.clip();
      const s = Math.max(cw / im.width, ch / im.height), dw = im.width * s, dh = im.height * s; x.drawImage(im, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      const vg = x.createLinearGradient(0, ch * 0.55, 0, ch); vg.addColorStop(0, 'rgba(16,24,39,0)'); vg.addColorStop(1, 'rgba(16,24,39,.28)'); x.fillStyle = vg; x.fillRect(0, 0, cw, ch); x.restore();
      x.lineWidth = 3; x.strokeStyle = 'rgba(214,204,255,.55)'; x.beginPath(); x.moveTo(r, 1.5); x.arcTo(cw - 1.5, 1.5, cw - 1.5, ch - 1.5, r); x.arcTo(cw - 1.5, ch - 1.5, 1.5, ch - 1.5, r); x.arcTo(1.5, ch - 1.5, 1.5, 1.5, r); x.arcTo(1.5, 1.5, cw - 1.5, 1.5, r); x.closePath(); x.stroke();
      const tex = new T.CanvasTexture(k); tex.generateMipmaps = false; tex.minFilter = T.LinearFilter; tex.magFilter = T.LinearFilter;
      c.card.material.map = tex; c.card.material.needsUpdate = true; c.born = performance.now(); dirty = true;
      if (reduce) { c.card.material.opacity = 1; c.glow.material.opacity = 0.22; }
    };
    im.src = (window.HERO_IMGS && HERO_IMGS[c.name]) || 'images/' + c.name + '.jpg';
  });

  // violet sparkles
  const sp = []; const sg = new T.SphereGeometry(0.035, 8, 8), sm = new T.MeshBasicMaterial({ color: 0xcdbfff });
  for (let i = 0; i < 16; i++) { const o = mesh(sg, sm, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6.5, -2 + Math.random() * 4.5); o.userData = { p: Math.random() * 6, s: 0.5 + Math.random() }; root.add(o); sp.push(o); }

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = e => { const r = el.getBoundingClientRect(); mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
  window.addEventListener('pointermove', onMove, { passive: true });
  let t = 0, raf = 0, visible = true;
  function size() { const w = el.clientWidth || 600, h = el.clientHeight || 480; renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; camera.aspect = w / h; camera.fov = w / h < 0.9 ? 44 : 30; camera.updateProjectionMatrix(); dirty = true; if (reduce) renderer.render(scene, camera); }
  function frame() {
    if (!el.isConnected) { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); ro.disconnect(); renderer.dispose(); return; }
    raf = requestAnimationFrame(frame); if (!visible) return;
    t += 0.016; mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    root.rotation.y = Math.sin(t * 0.35) * 0.22 + mouse.x * 0.28; root.rotation.x = mouse.y * 0.07;
    floats.forEach(g => { g.position.y = g.userData.y + Math.sin(t * 0.9 + g.userData.ph) * 0.09; });
    const now = performance.now();
    cards.forEach(c => { if (c.born) { const a = Math.min(1, (now - c.born) / 700); c.card.material.opacity = a; c.glow.material.opacity = 0.22 * a + Math.sin(t * 1.4) * 0.03 * a; } });
    sp.forEach(o => { o.position.y += Math.sin(t * o.userData.s + o.userData.p) * 0.004; o.scale.setScalar(0.7 + Math.sin(t * 2 * o.userData.s + o.userData.p) * 0.3); });
    renderer.render(scene, camera);
  }
  const ro = new ResizeObserver(size); ro.observe(el); size();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(el);
  if (reduce) { const iv = setInterval(() => { renderer.render(scene, camera); }, 400); setTimeout(() => clearInterval(iv), 4000); } else frame();
}
