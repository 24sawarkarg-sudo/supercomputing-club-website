(() => {
  const container = document.getElementById('gpu-3d-bg');
  if (!container || typeof THREE === 'undefined') return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Scene, Camera, Renderer ───────────────────────────────────────────────
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070908, 0.045);

  const camera = new THREE.PerspectiveCamera(
    48,
    container.clientWidth / (container.clientHeight || window.innerHeight),
    0.1,
    100
  );
  camera.position.set(0, 3.2, 13.5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight || window.innerHeight);
  container.appendChild(renderer.domElement);

  // ── Soft Glow Particle Sprite ─────────────────────────────────────────────
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 64;
  spriteCanvas.height = 64;
  const sctx = spriteCanvas.getContext('2d');
  const rad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  rad.addColorStop(0, 'rgba(255,255,255,1)');
  rad.addColorStop(0.28, 'rgba(200,243,107,0.85)');
  rad.addColorStop(0.65, 'rgba(200,243,107,0.18)');
  rad.addColorStop(1, 'rgba(200,243,107,0)');
  sctx.fillStyle = rad;
  sctx.fillRect(0, 0, 64, 64);
  const particleTex = new THREE.CanvasTexture(spriteCanvas);

  // ── Root Group ────────────────────────────────────────────────────────────
  const root = new THREE.Group();
  scene.add(root);

  // ── 1. 3D Tensor Wave Particle Lattice ───────────────────────────────────
  const cols = 56;
  const rows = 40;
  const spacing = 0.44;
  const total = cols * rows;

  const positions = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  const baseX = new Float32Array(total);
  const baseZ = new Float32Array(total);

  const cAccent = new THREE.Color(0xc8f36b);
  const cMid = new THREE.Color(0x5b8f3a);
  const cDim = new THREE.Color(0x233824);

  let idx = 0;
  for (let ix = 0; ix < cols; ix++) {
    for (let iz = 0; iz < rows; iz++) {
      const x = (ix - cols / 2) * spacing;
      const z = (iz - rows / 2) * spacing;
      baseX[idx] = x;
      baseZ[idx] = z;

      positions[idx * 3] = x;
      positions[idx * 3 + 1] = 0;
      positions[idx * 3 + 2] = z;

      const mix = ((ix + iz) % 7 === 0) ? cAccent : ((ix % 2 === 0) ? cMid : cDim);
      colors[idx * 3] = mix.r;
      colors[idx * 3 + 1] = mix.g;
      colors[idx * 3 + 2] = mix.b;
      idx++;
    }
  }

  const latticeGeo = new THREE.BufferGeometry();
  latticeGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  latticeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const latticeMat = new THREE.PointsMaterial({
    size: 0.14,
    map: particleTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const latticePoints = new THREE.Points(latticeGeo, latticeMat);
  latticePoints.position.y = -1.6;
  root.add(latticePoints);

  // ── 2. Subtle 3D Tensor Wireframe Plane ───────────────────────────────────
  const wireGeo = new THREE.PlaneGeometry(cols * spacing, rows * spacing, 28, 20);
  wireGeo.rotateX(-Math.PI / 2);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xc8f36b,
    wireframe: true,
    transparent: true,
    opacity: 0.055
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  wireMesh.position.y = -1.65;
  root.add(wireMesh);

  // ── 3. Floating Ambient Compute Nodes (Upper Field) ───────────────────────
  const floatCount = 140;
  const floatPos = new Float32Array(floatCount * 3);
  for (let i = 0; i < floatCount; i++) {
    floatPos[i * 3] = (Math.random() - 0.5) * 22;
    floatPos[i * 3 + 1] = Math.random() * 8 - 1.5;
    floatPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
  }
  const floatGeo = new THREE.BufferGeometry();
  floatGeo.setAttribute('position', new THREE.BufferAttribute(floatPos, 3));
  const floatMat = new THREE.PointsMaterial({
    size: 0.18,
    map: particleTex,
    color: 0xc8f36b,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const floatPoints = new THREE.Points(floatGeo, floatMat);
  root.add(floatPoints);

  // ── Mouse & Scroll Interaction ────────────────────────────────────────────
  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;
  let scrollProgress = 0;

  window.addEventListener('mousemove', e => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = window.scrollY / maxScroll;
  }, { passive: true });

  // ── Resize Handler ────────────────────────────────────────────────────────
  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  // ── Animation Loop ────────────────────────────────────────────────────────
  const animate = now => {
    requestAnimationFrame(animate);
    const t = now * 0.001;

    if (!prefersReduced) {
      const posAttr = latticeGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < total; i++) {
        const x = baseX[i];
        const z = baseZ[i];
        arr[i * 3 + 1] =
          Math.sin(x * 0.42 + t * 1.15) * 0.48 +
          Math.cos(z * 0.48 + t * 0.9) * 0.42;
      }
      posAttr.needsUpdate = true;

      currentMouseX += (targetMouseX - currentMouseX) * 0.04;
      currentMouseY += (targetMouseY - currentMouseY) * 0.04;

      root.rotation.y = currentMouseX * 0.14 + scrollProgress * 0.25;
      root.rotation.x = currentMouseY * 0.07 - 0.04;
      floatPoints.rotation.y = t * 0.03;
    }

    renderer.render(scene, camera);
  };

  animate(performance.now());
})();
