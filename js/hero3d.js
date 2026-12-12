/* 3D hero: a procedural cinema camera on a gimbal with studio lights, built in Three.js (no external assets). */
function mountHero(el) {
  let gl = null;
  try { const c = document.createElement('canvas'); gl = c.getContext('webgl') || c.getContext('experimental-webgl'); } catch (e) { }
  if (!window.THREE || !gl) { el.innerHTML = `<div class="hero-fallback">${art('bundle', 2)}</div>`; return; }
  const T = THREE;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  el.innerHTML = ''; el.appendChild(renderer.domElement); renderer.domElement.setAttribute('aria-label', '3D camera, gimbal and studio light'); renderer.domElement.setAttribute('role', 'img');
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.set(0, 2.4, 17); camera.lookAt(0, 0.5, 0);

  scene.add(new T.HemisphereLight(0xdfe3ff, 0x1a2136, 1.0));
  const key = new T.DirectionalLight(0xffffff, 1.15); key.position.set(4, 6, 6); scene.add(key);
  const vio = new T.PointLight(0x7457f5, 1.8, 24); vio.position.set(-5, 2, 4); scene.add(vio);
  const lav = new T.PointLight(0xb8a5ff, 1.2, 20); lav.position.set(5, 0, -2); scene.add(lav);

  const M = {
    body: new T.MeshStandardMaterial({ color: 0x242c42, metalness: 0.55, roughness: 0.38 }),
    dark: new T.MeshStandardMaterial({ color: 0x131826, metalness: 0.5, roughness: 0.5 }),
    metal: new T.MeshStandardMaterial({ color: 0xcfd3e2, metalness: 0.7, roughness: 0.28 }),
    violet: new T.MeshStandardMaterial({ color: 0x7457f5, metalness: 0.35, roughness: 0.35, emissive: 0x2c1b8f, emissiveIntensity: 0.6 }),
    glass: new T.MeshStandardMaterial({ color: 0x3a2f8a, metalness: 0.9, roughness: 0.08, emissive: 0x1a1260, emissiveIntensity: 0.9 }),
    glow: new T.MeshBasicMaterial({ color: 0xfaf8ff }),
    glowS: new T.MeshBasicMaterial({ color: 0xe6deff, side: T.DoubleSide }),
    fabric: new T.MeshStandardMaterial({ color: 0x2a3250, metalness: 0.1, roughness: 0.85, side: T.DoubleSide })
  };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
  const root = new T.Group(); scene.add(root);

  // stage floor glow
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d');
  const gr = cx.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(184,165,255,.55)'); gr.addColorStop(0.5, 'rgba(116,87,245,.22)'); gr.addColorStop(1, 'rgba(16,24,39,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
  const floor = mesh(new T.CircleGeometry(6, 64), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false }), 0, -1.95, 0); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const ring = mesh(new T.TorusGeometry(3.7, 0.012, 8, 120), new T.MeshBasicMaterial({ color: 0xb8a5ff, transparent: true, opacity: 0.55 }), 0, -1.94, 0); ring.rotation.x = Math.PI / 2; root.add(ring);

  // camera + gimbal rig
  const rig = new T.Group(); rig.position.set(0.2, 0.2, 0); root.add(rig);
  rig.add(mesh(new T.BoxGeometry(1.5, 1.0, 1.2), M.body, 0, 0.7, 0));
  rig.add(mesh(new T.BoxGeometry(1.52, 0.12, 0.5), M.dark, 0, 0.72, 0.1));
  const lens = mesh(new T.CylinderGeometry(0.46, 0.5, 1.1, 48), M.dark, 0, 0.7, 1.1); lens.rotation.x = Math.PI / 2; rig.add(lens);
  [0.85, 1.2, 1.5].forEach((z, i) => { const r = mesh(new T.TorusGeometry(0.5 + i * 0.01, 0.035, 12, 48), i === 1 ? M.violet : M.metal, 0, 0.7, z); rig.add(r); });
  const front = mesh(new T.CylinderGeometry(0.36, 0.36, 0.05, 48), M.glass, 0, 0.7, 1.64); front.rotation.x = Math.PI / 2; rig.add(front);
  const hood = mesh(new T.CylinderGeometry(0.66, 0.54, 0.5, 40, 1, true), M.dark, 0, 0.7, 1.75); hood.rotation.x = Math.PI / 2; hood.material = M.fabric; rig.add(hood);
  rig.add(mesh(new T.BoxGeometry(0.2, 0.18, 0.5), M.violet, -0.5, 1.28, -0.2));
  rig.add(mesh(new T.CylinderGeometry(0.035, 0.035, 1.0, 12), M.metal, 0, 1.3, 0.15)).rotation.z = Math.PI / 2;
  rig.add(mesh(new T.BoxGeometry(0.7, 0.45, 0.35), M.dark, 0.1, 0.78, -0.75));
  // gimbal arc + grip
  const arc = mesh(new T.TorusGeometry(1.42, 0.07, 16, 80, Math.PI), M.metal, 0, 0.7, 0); arc.rotation.z = Math.PI; arc.rotation.y = Math.PI / 2; rig.add(arc);
  const arc2 = mesh(new T.TorusGeometry(1.1, 0.06, 16, 80, Math.PI * 1.1), M.dark, 0, 0.7, 0); arc2.rotation.z = Math.PI * 0.05; rig.add(arc2);
  [-1.1, 1.1].forEach(x => { const m = mesh(new T.CylinderGeometry(0.2, 0.2, 0.34, 28), M.violet, x, 0.7, 0); m.rotation.z = Math.PI / 2; rig.add(m); });
  rig.add(mesh(new T.CylinderGeometry(0.2, 0.2, 0.3, 28), M.body, 0, -0.1, 0));
  rig.add(mesh(new T.CylinderGeometry(0.15, 0.17, 1.7, 28), M.dark, 0, -1.05, 0));
  rig.add(mesh(new T.SphereGeometry(0.06, 16, 16), M.violet, 0.15, -0.6, 0.12));

  // softbox light on a stand (left)
  const L = new T.Group(); L.position.set(-3.1, -0.15, -0.4); L.rotation.y = 0.5; root.add(L);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; const leg = mesh(new T.CylinderGeometry(0.025, 0.04, 2.2, 8), M.dark, Math.cos(a) * 0.42, -1.0, Math.sin(a) * 0.42); leg.rotation.z = Math.cos(a) * 0.38; leg.rotation.x = -Math.sin(a) * 0.38; L.add(leg); }
  L.add(mesh(new T.CylinderGeometry(0.05, 0.05, 2.0, 12), M.metal, 0, -0.1, 0));
  const sb = new T.Group(); sb.position.set(0, 1.35, 0); sb.rotation.y = 0.35; L.add(sb);
  const frus = mesh(new T.CylinderGeometry(0.62, 0.95, 0.8, 4, 1, true), M.fabric, 0, 0, 0); frus.rotation.x = Math.PI / 2; frus.rotation.z = Math.PI / 4; frus.position.z = -0.15; sb.add(frus);
  const face = mesh(new T.PlaneGeometry(1.34, 1.34), M.glowS, 0, 0, 0.26); sb.add(face);
  const head = mesh(new T.BoxGeometry(0.4, 0.36, 0.34), M.body, 0, 0, -0.62); sb.add(head);
  const spot = new T.PointLight(0xe9e2ff, 1.3, 9); spot.position.set(0, 0, 1.1); sb.add(spot);

  // ring light (right)
  const R = new T.Group(); R.position.set(3.0, -0.3, -0.6); R.rotation.y = -0.5; root.add(R);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 1; const leg = mesh(new T.CylinderGeometry(0.02, 0.035, 2.0, 8), M.dark, Math.cos(a) * 0.36, -0.95, Math.sin(a) * 0.36); leg.rotation.z = Math.cos(a) * 0.34; leg.rotation.x = -Math.sin(a) * 0.34; R.add(leg); }
  R.add(mesh(new T.CylinderGeometry(0.04, 0.04, 1.6, 12), M.metal, 0, -0.2, 0));
  R.add(mesh(new T.TorusGeometry(0.78, 0.11, 18, 64), M.glow, 0, 1.0, 0));
  R.add(mesh(new T.TorusGeometry(0.78, 0.15, 12, 64), new T.MeshBasicMaterial({ color: 0xb8a5ff, transparent: true, opacity: 0.22 }), 0, 1.0, 0));

  // floating accessories
  const floats = [];
  const bat = new T.Group(); bat.add(mesh(new T.BoxGeometry(0.62, 0.42, 0.28), M.dark)); bat.add(mesh(new T.BoxGeometry(0.4, 0.06, 0.3), M.violet, 0, 0.1, 0)); bat.position.set(-1.9, 2.0, 1.2); root.add(bat); floats.push([bat, 0]);
  const mic = new T.Group(); const mb = mesh(new T.CylinderGeometry(0.1, 0.1, 1.2, 16), M.metal); mic.add(mb); mic.add(mesh(new T.SphereGeometry(0.2, 16, 16), M.dark, 0, 0.7, 0)); mic.rotation.z = 0.9; mic.position.set(2.2, 2.0, 1.0); root.add(mic); floats.push([mic, 2]);
  const refl = mesh(new T.CylinderGeometry(0.62, 0.62, 0.03, 40), new T.MeshStandardMaterial({ color: 0xf0d58c, metalness: 0.5, roughness: 0.35, emissive: 0x5a4412, emissiveIntensity: 0.5 }), 2.5, -1.2, 1.9); refl.rotation.x = 0.35; refl.rotation.z = 0.5; root.add(refl); floats.push([refl, 4]);
  const cube = mesh(new T.OctahedronGeometry(0.2), M.violet, -2.4, -1.1, 2.0); root.add(cube); floats.push([cube, 1]);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = e => { const r = el.getBoundingClientRect(); mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
  window.addEventListener('pointermove', onMove, { passive: true });
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0, raf = 0, visible = true;
  function size() { const w = el.clientWidth || 600, h = el.clientHeight || 480; renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; camera.aspect = w / h; camera.fov = w / h < 0.9 ? 42 : 30; camera.updateProjectionMatrix(); }
  function frame() {
    if (!el.isConnected) { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); ro.disconnect(); renderer.dispose(); return; }
    raf = requestAnimationFrame(frame); if (!visible) return;
    t += 0.016; mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    root.rotation.y = Math.sin(t * 0.35) * 0.28 - 0.5 + mouse.x * 0.3; root.rotation.x = mouse.y * 0.06;
    rig.position.y = 0.2 + Math.sin(t * 0.9) * 0.06; rig.rotation.z = Math.sin(t * 0.6) * 0.03;
    floats.forEach(([o, p]) => { o.position.y += Math.sin(t * 1.1 + p) * 0.0035; o.rotation.y += 0.008; });
    face.material.color.setScalar(0.92 + Math.sin(t * 2) * 0.03);
    renderer.render(scene, camera);
  }
  const ro = new ResizeObserver(size); ro.observe(el); size();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(el);
  if (reduce) { renderer.render(scene, camera); } else frame();
}
