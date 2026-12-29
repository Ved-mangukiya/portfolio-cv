import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

/**
 * Generates procedural brushed anodized titanium normal/roughness canvas textures.
 * Zero external texture downloads — crisp metallic surface response in milliseconds.
 */
function createBrushedMetalTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal anisotropic brush streaks
  for (let y = 0; y < size; y += 1) {
    const base = 112 + ((Math.sin(y * 0.43) * 14 + Math.cos(y * 1.91) * 9) | 0);
    ctx.fillStyle = `rgb(${base},${base},${base})`;
    ctx.fillRect(0, y, size, 1);

    if (y % 2 === 0) {
      const speck = 96 + ((y * 73) % 58);
      const sx = (y * 131) % size;
      const len = 40 + ((y * 29) % 140);
      ctx.fillStyle = `rgba(${speck},${speck},${speck},0.35)`;
      ctx.fillRect(sx, y, len, 1);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  return tex;
}

/**
 * Generates precision engraved aperture / degree calibration dial texture.
 */
function createCalibrationDialTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = "#181816";
  ctx.fillRect(0, 0, size, size);

  // Concentric lathe grooves
  for (let r = 200; r < 508; r += 3) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 6 === 0 ? "rgba(255,255,255,0.032)" : "rgba(0,0,0,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Degree calibration ticks (72 ticks = every 5 degrees)
  for (let i = 0; i < 72; i += 1) {
    const ang = (i / 72) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % 6 === 0;
    const isCardinal = i % 18 === 0;
    const rOut = 472;
    const rIn = isCardinal ? 426 : isMajor ? 438 : 454;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
    ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
    ctx.strokeStyle = isCardinal
      ? "#c8422a"
      : isMajor
      ? "rgba(237, 234, 226, 0.78)"
      : "rgba(237, 234, 226, 0.28)";
    ctx.lineWidth = isCardinal ? 4 : isMajor ? 2.5 : 1.5;
    ctx.stroke();

    if (isMajor) {
      const deg = String((i * 5) % 360).padStart(3, "0");
      ctx.save();
      ctx.translate(cx + Math.cos(ang) * 400, cy + Math.sin(ang) * 400);
      ctx.rotate(ang + Math.PI / 2);
      ctx.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = isCardinal ? "#e36950" : "rgba(237,234,226,0.52)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(deg, 0, 0);
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates fine engraved internal QA reticle disk visible behind the physical optical lens.
 */
function createReticleTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;
  ctx.scale(0.5, 0.5);

  ctx.fillStyle = "#121210";
  ctx.fillRect(0, 0, size, size);

  // Subtle dark optical multi-coating radial falloff
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  grad.addColorStop(0, "#1f201e");
  grad.addColorStop(0.55, "#151513");
  grad.addColorStop(1, "#0b0b0a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Concentric inspection rings
  [90, 175, 270, 365, 445].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx === 1 ? "rgba(200, 66, 42, 0.55)" : `rgba(237, 234, 226, ${0.14 + idx * 0.04})`;
    ctx.lineWidth = idx === 1 ? 2.5 : 1.5;
    ctx.stroke();
  });

  // Fine hairline crosshairs
  ctx.strokeStyle = "rgba(237, 234, 226, 0.32)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 450, cy);
  ctx.lineTo(cx - 24, cy);
  ctx.moveTo(cx + 24, cy);
  ctx.lineTo(cx + 450, cy);
  ctx.moveTo(cx, cy - 450);
  ctx.lineTo(cx, cy - 24);
  ctx.moveTo(cx, cy + 24);
  ctx.lineTo(cx, cy + 450);
  ctx.stroke();

  // Vermilion center registration mark
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.strokeStyle = "#c8422a";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = "#c8422a";
  ctx.fill();

  // Rule-of-thirds corner brackets
  const b = 190;
  const bl = 34;
  ctx.strokeStyle = "rgba(237, 234, 226, 0.45)";
  ctx.lineWidth = 2;
  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + sx * b, cy + sy * (b - bl));
    ctx.lineTo(cx + sx * b, cy + sy * b);
    ctx.lineTo(cx + sx * (b - bl), cy + sy * b);
    ctx.stroke();
  });

  // Micro etched specimen typography
  ctx.font = "600 17px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = "rgba(237, 234, 226, 0.46)";
  ctx.textAlign = "center";
  ctx.fillText("QA · OPTICS · 1:1.4", cx, cy + 235);
  ctx.fillStyle = "rgba(200, 66, 42, 0.78)";
  ctx.fillText("CALIBRATED · 2026", cx, cy - 220);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an intentional studio light-tent softbox environment via PMREM.
 * Gives brushed titanium & optical glass realistic photographic reflections.
 */
function buildStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#0e0e0d");

  const addPanel = (color, intensity, w, h, pos, lookAt) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Warm overhead key softbox
  addPanel("#fff4e4", 3.6, 10, 6, [-5, 7, 5], [0, 0, 0]);
  // Crisp narrow right rim strip
  addPanel("#f3f5f8", 4.4, 2.2, 11, [8, 2.5, -2], [0, 0, 0]);
  // Subtle cool side fill panel
  addPanel("#ced8e2", 1.5, 9, 7, [-8, -1, -3], [0, 0, 0]);
  // Faint warm floor bounce
  addPanel("#d9c8b4", 0.55, 14, 14, [0, -7, 2], [0, 0, 0]);
  // Tiny vermilion kicker accent reflection
  addPanel("#c8422a", 1.6, 1.4, 5, [6, -3, 4], [0, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  envScene.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  pmrem.dispose();
  return rt;
}

/**
 * Static handcrafted SVG optical-reticle fallback for reduced motion / no WebGL.
 */
function StaticSculptureFallback() {
  return (
    <div className="sculpture-fallback" aria-hidden="true">
      <svg viewBox="0 0 420 420" fill="none">
        <rect x="46" y="46" width="328" height="328" rx="34" stroke="rgba(237,234,226,0.22)" strokeWidth="1" />
        <rect x="64" y="64" width="292" height="292" rx="22" stroke="rgba(237,234,226,0.1)" strokeWidth="1" />
        <circle cx="210" cy="210" r="126" stroke="rgba(237,234,226,0.34)" strokeWidth="1.2" />
        <circle cx="210" cy="210" r="108" stroke="#c8422a" strokeWidth="1.6" strokeDasharray="3 5" />
        <circle cx="210" cy="210" r="76" stroke="rgba(237,234,226,0.18)" strokeWidth="1" />
        <circle cx="210" cy="210" r="12" stroke="#c8422a" strokeWidth="1.5" />
        <circle cx="210" cy="210" r="2.5" fill="#c8422a" />
        <line x1="78" y1="210" x2="188" y2="210" stroke="rgba(237,234,226,0.22)" />
        <line x1="232" y1="210" x2="342" y2="210" stroke="rgba(237,234,226,0.22)" />
        <line x1="210" y1="78" x2="210" y2="188" stroke="rgba(237,234,226,0.22)" />
        <line x1="210" y1="232" x2="210" y2="342" stroke="rgba(237,234,226,0.22)" />
      </svg>
    </div>
  );
}

/**
 * Studio-photographed 3D Calibrated Optical Loupe / Aperture Assembly.
 * Lazy-loaded, pauses offscreen & when tab is hidden, gracefully degrades on reduced motion.
 */
export default function StudioSculpture3D() {
  const hostRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const { reduceMotion, isMobile } = usePerformanceTier();

  useEffect(() => {
    if (reduceMotion) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    let disposed = false;
    let renderer;
    let cleanupFn = null;

    const boot = () => {
      if (disposed || !host) return;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        setFailed(true);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTarget = buildStudioEnvMap(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    camera.position.set(0, 0.15, 7.6);

    // Subtle studio lighting rig complementing PMREM softboxes
    const keyLight = new THREE.DirectionalLight("#fff1df", 2.2);
    keyLight.position.set(-4.2, 5.2, 5.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#e6edf5", 1.9);
    rimLight.position.set(5.5, 1.8, -3.5);
    scene.add(rimLight);

    const warmKicker = new THREE.PointLight("#c8422a", 1.6, 12);
    warmKicker.position.set(3.2, -2.5, 2.8);
    scene.add(warmKicker);

    const brushedTex = createBrushedMetalTexture();
    const dialTex = createCalibrationDialTexture();
    const reticleTex = createReticleTexture();

    // Root sculptural assembly
    const assembly = new THREE.Group();
    assembly.rotation.set(0.18, -0.34, 0.04);
    scene.add(assembly);

    // 1. Machined dark-anodized titanium chamfered chassis plate
    const s = 1.68;
    const r = 0.28;
    const shape = new THREE.Shape();
    shape.moveTo(-s + r, -s);
    shape.lineTo(s - r, -s);
    shape.quadraticCurveTo(s, -s, s, -s + r);
    shape.lineTo(s, s - r);
    shape.quadraticCurveTo(s, s, s - r, s);
    shape.lineTo(-s + r, s);
    shape.quadraticCurveTo(-s, s, -s, s - r);
    shape.lineTo(-s, -s + r);
    shape.quadraticCurveTo(-s, -s, -s + r, -s);

    // Circular cutout hole for the lens barrel
    const hole = new THREE.Path();
    hole.absarc(0, 0, 1.12, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    const plateGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 4,
      curveSegments: 48,
    });
    plateGeo.center();

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: "#2a2b2e",
      metalness: 0.9,
      roughness: 0.3,
      roughnessMap: brushedTex,
      bumpMap: brushedTex,
      bumpScale: 0.012,
      envMapIntensity: 1.25,
    });
    const chassis = new THREE.Mesh(plateGeo, titaniumMat);
    assembly.add(chassis);

    // Back solid housing plate behind reticle
    const backGeo = new THREE.CylinderGeometry(1.26, 1.32, 0.22, 64);
    backGeo.rotateX(Math.PI / 2);
    const backPlate = new THREE.Mesh(backGeo, titaniumMat);
    backPlate.position.z = -0.26;
    assembly.add(backPlate);

    // 2. Engraved outer calibration dial ring
    const dialGeo = new THREE.RingGeometry(1.06, 1.46, 96);
    const dialMat = new THREE.MeshStandardMaterial({
      map: dialTex,
      metalness: 0.65,
      roughness: 0.42,
      envMapIntensity: 0.9,
    });
    const dialRing = new THREE.Mesh(dialGeo, dialMat);
    dialRing.position.z = 0.242;
    assembly.add(dialRing);

    // 3. Machined brushed steel outer collar bezel (LatheGeometry)
    const bezelPts = [
      new THREE.Vector2(1.04, 0.0),
      new THREE.Vector2(1.13, 0.0),
      new THREE.Vector2(1.16, 0.14),
      new THREE.Vector2(1.12, 0.26),
      new THREE.Vector2(1.02, 0.26),
      new THREE.Vector2(0.99, 0.1),
      new THREE.Vector2(1.04, 0.0),
    ];
    const bezelGeo = new THREE.LatheGeometry(bezelPts, 72);
    bezelGeo.rotateX(Math.PI / 2);
    const steelMat = new THREE.MeshStandardMaterial({
      color: "#b7bdc4",
      metalness: 0.95,
      roughness: 0.19,
      bumpMap: brushedTex,
      bumpScale: 0.008,
      envMapIntensity: 1.45,
    });
    const bezel = new THREE.Mesh(bezelGeo, steelMat);
    bezel.position.z = 0.1;
    assembly.add(bezel);

    // 4. Recessed optical vermilion anodized index ring (#c8422a)
    const redRingGeo = new THREE.TorusGeometry(1.01, 0.026, 20, 96);
    const vermilionMat = new THREE.MeshStandardMaterial({
      color: "#c8422a",
      metalness: 0.68,
      roughness: 0.26,
      envMapIntensity: 1.15,
    });
    const redRing = new THREE.Mesh(redRingGeo, vermilionMat);
    redRing.position.z = 0.305;
    assembly.add(redRing);

    // 5. Internal engraved QA inspection reticle plate (sits behind lens)
    const reticleGeo = new THREE.CircleGeometry(0.99, 72);
    const reticleMat = new THREE.MeshStandardMaterial({
      map: reticleTex,
      metalness: 0.35,
      roughness: 0.45,
      envMapIntensity: 0.85,
    });
    const reticle = new THREE.Mesh(reticleGeo, reticleMat);
    reticle.position.z = -0.06;
    assembly.add(reticle);

    // 6. Floating inner thin aperture ring (rotates gently with focus)
    const innerRingGroup = new THREE.Group();
    innerRingGroup.position.z = 0.04;
    const innerRingGeo = new THREE.TorusGeometry(0.76, 0.014, 12, 72);
    const innerRingMesh = new THREE.Mesh(innerRingGeo, steelMat);
    innerRingGroup.add(innerRingMesh);

    // Small vermilion index pip rotating along inner aperture ring
    const pipGeo = new THREE.BoxGeometry(0.035, 0.14, 0.03);
    const pip = new THREE.Mesh(pipGeo, vermilionMat);
    pip.position.set(0, 0.76, 0.01);
    innerRingGroup.add(pip);
    assembly.add(innerRingGroup);

    // 7. Physical convex optical glass lens element
    const lensPts = [];
    const lensSegs = 22;
    const lensRadius = 0.99;
    for (let i = 0; i <= lensSegs; i += 1) {
      const t = i / lensSegs;
      const rad = t * lensRadius;
      const zCurve = Math.cos(t * Math.PI * 0.5) * 0.24;
      lensPts.push(new THREE.Vector2(Math.max(0.001, rad), zCurve));
    }
    const lensGeo = new THREE.LatheGeometry(lensPts, 64);
    lensGeo.rotateX(Math.PI / 2);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#e9eff5",
      metalness: 0.08,
      roughness: 0.05,
      ior: 1.54,
      reflectivity: 0.96,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.28,
      envMapIntensity: 1.85,
    });
    const lens = new THREE.Mesh(lensGeo, glassMat);
    lens.position.z = 0.15;
    assembly.add(lens);

    // 8. Corner machined hex socket fasteners (4 corners)
    const boltGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.05, 6);
    boltGeo.rotateX(Math.PI / 2);
    const boltOffset = 1.32;
    [
      [-boltOffset, boltOffset],
      [boltOffset, boltOffset],
      [-boltOffset, -boltOffset],
      [boltOffset, -boltOffset],
    ].forEach(([bx, by]) => {
      const bolt = new THREE.Mesh(boltGeo, steelMat);
      bolt.position.set(bx, by, 0.23);
      assembly.add(bolt);
    });

    // 9. Right-edge machined knurled vernier focus wheel (spins on scroll)
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(1.83, 0, 0);
    const wheelCoreGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.95, 36);
    const wheelCore = new THREE.Mesh(wheelCoreGeo, steelMat);
    wheelGroup.add(wheelCore);
    // Subtle vermilion center index groove on wheel
    const grooveGeo = new THREE.TorusGeometry(0.285, 0.015, 10, 48);
    grooveGeo.rotateX(Math.PI / 2);
    const groove = new THREE.Mesh(grooveGeo, vermilionMat);
    wheelGroup.add(groove);
    assembly.add(wheelGroup);

    const resize = () => {
      const w = host.clientWidth || 420;
      const h = host.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Pointer & scroll reactive targets (damped — zero React re-renders)
    let targetRX = 0.16;
    let targetRY = -0.32;
    let inView = true;
    let rafId = 0;

    const onPointerMove = (e) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      targetRY = -0.3 + nx * 0.42;
      targetRX = 0.14 + ny * 0.28;
    };
    if (!isMobile) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    const clock = new THREE.Clock();

    const onContextLost = (e) => {
      e.preventDefault();
      setFailed(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const render = () => {
      rafId = requestAnimationFrame(render);
      if (!inView || document.hidden) return;

      const t = clock.getElapsedTime();
      const scrollNorm = Math.min(1, (window.scrollY || 0) / Math.max(1, window.innerHeight));

      // Gentle camera dolly & subtle editorial rotation
      const goalRY = targetRY + scrollNorm * 0.55 + Math.sin(t * 0.35) * 0.05;
      const goalRX = targetRX - scrollNorm * 0.22 + Math.cos(t * 0.28) * 0.035;

      assembly.rotation.y += (goalRY - assembly.rotation.y) * 0.05;
      assembly.rotation.x += (goalRX - assembly.rotation.x) * 0.05;
      assembly.position.y = Math.sin(t * 0.65) * 0.06 - scrollNorm * 0.32;

      camera.position.z = 7.6 - scrollNorm * 1.15;

      // Focus calibration motion on inner reticle ring & edge wheel
      innerRingGroup.rotation.z = t * 0.18 + scrollNorm * Math.PI * 0.65;
      dialRing.rotation.z = -scrollNorm * 0.28;
      wheelGroup.rotation.y = scrollNorm * Math.PI * 2.2 + t * 0.22;

      renderer.render(scene, camera);
    };

    render();
    setReady(true);

    cleanupFn = () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      envTarget.dispose();
      brushedTex.dispose();
      dialTex.dispose();
      reticleTex.dispose();
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
    }; // end boot

    const scheduleId =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(boot, { timeout: 350 })
        : window.setTimeout(boot, 160);

    return () => {
      disposed = true;
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(scheduleId);
      } else {
        window.clearTimeout(scheduleId);
      }
      if (cleanupFn) cleanupFn();
    };
  }, [reduceMotion, isMobile]);

  if (reduceMotion || failed) {
    return <StaticSculptureFallback />;
  }

  return (
    <div
      ref={hostRef}
      className={`studio-sculpture-3d ${ready ? "is-ready" : ""}`}
      aria-hidden="true"
    />
  );
}
