/* ==========================================================================
   Hero 3D Hexagonal Warp Tunnel (Three.js + Canvas 2D Fallback)
   Centered strictly at (0, 0, -10) -> exact screen center (50vw, 50vh)
   matching the logo emblem center.
   ========================================================================== */

(function initHeroScene() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas) return;

  if (typeof window.THREE !== "undefined") {
    try {
      startThreeTunnel(canvas);
      return;
    } catch (_err) {
      // Fall back to 2D canvas if WebGL is unavailable
    }
  }

  startCanvas2DTunnelFallback(canvas);

  function startThreeTunnel(targetCanvas) {
    const THREE = window.THREE;
    const width = targetCanvas.clientWidth || window.innerWidth;
    const height = targetCanvas.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      canvas: targetCanvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05020f, 0.016);

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 300);
    camera.position.set(0, 0, 0);
    camera.lookAt(0, 0, -10);

    // Outer hexagon (r=1) + inner hexagon hole (r=0.55) matching reference r8()
    const shape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
      const x = Math.cos(angle) * 1;
      const y = Math.sin(angle) * 1;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const hole = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
      const x = Math.cos(angle) * 0.55;
      const y = Math.sin(angle) * 0.55;
      if (i === 0) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    hole.closePath();
    shape.holes.push(hole);

    const outerPts = shape.getPoints(32);
    const innerPts = shape.holes[0].getPoints(32);
    const closedOuter = [...outerPts, outerPts[0]];
    const closedInner = [...innerPts, innerPts[0]];

    const palette = [0xc026d3, 0x9333ea, 0x7c3aed, 0xa855f7, 0xd946ef];
    const RING_COUNT = 40;
    const RING_SPACING = 7;
    const TUNNEL_LENGTH = RING_COUNT * RING_SPACING;
    const rings = [];

    for (let i = 0; i < RING_COUNT; i++) {
      const scale = 3.5 + Math.random() * 2;
      const color = palette[i % palette.length];
      const outerGeo = new THREE.BufferGeometry().setFromPoints(
        closedOuter.map((p) => new THREE.Vector3(p.x * scale, p.y * scale, 0))
      );
      const innerGeo = new THREE.BufferGeometry().setFromPoints(
        closedInner.map((p) => new THREE.Vector3(p.x * scale, p.y * scale, 0))
      );
      const mat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.7,
      });

      const ringGroup = new THREE.Group();
      ringGroup.add(new THREE.Line(outerGeo, mat));
      ringGroup.add(new THREE.Line(innerGeo, mat.clone()));
      ringGroup.position.z = -i * RING_SPACING;
      ringGroup.rotation.z = Math.random() * Math.PI * 2;

      scene.add(ringGroup);
      rings.push({
        group: ringGroup,
        speed: 0.12 + Math.random() * 0.05,
        rotSpeed: (Math.random() - 0.5) * 0.004,
      });
    }

    // 500 streaming particles centered around (0, 0, -z)
    const PARTICLE_COUNT = 500;
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = -Math.random() * 200;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xc084fc,
      size: 0.07,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    function handleResize() {
      const w = targetCanvas.clientWidth || window.innerWidth;
      const h = targetCanvas.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    window.addEventListener("resize", handleResize);

    function animate() {
      requestAnimationFrame(animate);

      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        ring.group.position.z += ring.speed;
        ring.group.rotation.z += ring.rotSpeed;
        if (ring.group.position.z > 5) {
          ring.group.position.z -= TUNNEL_LENGTH;
        }
      }

      const posAttr = particleGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const zIdx = i * 3 + 2;
        arr[zIdx] += 0.25;
        if (arr[zIdx] > 5) {
          arr[zIdx] = -200;
        }
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    }

    animate();
  }

  function startCanvas2DTunnelFallback(targetCanvas) {
    const ctx = targetCanvas.getContext("2d");
    if (!ctx) return;

    const palette = [
      "rgba(192, 38, 211, 0.7)",
      "rgba(147, 51, 234, 0.7)",
      "rgba(124, 58, 237, 0.7)",
      "rgba(168, 85, 247, 0.7)",
      "rgba(217, 70, 239, 0.7)",
    ];

    const rings = Array.from({ length: 32 }, (_, i) => ({
      z: i * 8 + 4,
      angle: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.004,
      speed: 0.14 + Math.random() * 0.05,
      scale: 3.5 + Math.random() * 2,
      color: palette[i % palette.length],
    }));

    const dots = Array.from({ length: 180 }, () => ({
      x: (Math.random() - 0.5) * 14,
      y: (Math.random() - 0.5) * 14,
      z: Math.random() * 180 + 2,
    }));

    function resize() {
      targetCanvas.width = targetCanvas.clientWidth || window.innerWidth;
      targetCanvas.height = targetCanvas.clientHeight || window.innerHeight;
    }

    resize();
    window.addEventListener("resize", resize);

    function drawHex(cx, cy, radius, angle, color, alpha) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = angle + (i / 6) * Math.PI * 2 - Math.PI / 6;
        const x = cx + Math.cos(a) * radius;
        const y = cy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    function draw() {
      requestAnimationFrame(draw);
      const w = targetCanvas.width;
      const h = targetCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const fov = Math.min(w, h) * 0.85;

      rings.forEach((ring) => {
        ring.z -= ring.speed;
        ring.angle += ring.rotSpeed;
        if (ring.z < 0.8) ring.z += 256;

        const factor = fov / ring.z;
        const outerR = ring.scale * factor;
        const innerR = outerR * 0.55;
        const fogAlpha = Math.max(0, Math.min(0.75, Math.exp(-0.016 * ring.z)));

        drawHex(cx, cy, outerR, ring.angle, ring.color, fogAlpha);
        drawHex(cx, cy, innerR, ring.angle, ring.color, fogAlpha);
      });

      ctx.globalAlpha = 1;
      dots.forEach((d) => {
        d.z -= 0.25;
        if (d.z < 1) d.z = 180;
        const factor = fov / d.z;
        const sx = cx + d.x * factor;
        const sy = cy + d.y * factor;
        const size = Math.max(1, 0.07 * factor);
        const alpha = Math.max(0, Math.min(0.6, Math.exp(-0.016 * d.z) * 0.7));
        ctx.fillStyle = `rgba(192, 132, 252, ${alpha})`;
        ctx.fillRect(sx, sy, size, size);
      });
    }

    draw();
  }
})();
