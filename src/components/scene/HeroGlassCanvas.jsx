import { Component, Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { MeshGradient } from "@paper-design/shaders-react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

class WebGLBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {}
  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}

/**
 * Intentionally anchors the 3D crystal to real layout landmarks across compact vintage sections:
 * underlaps card clusters cleanly and overlaps open editorial corners/seams without blocking text or video players.
 */
function resolveAnchorTarget(vw, vh, isMob, size) {
  const specs = [
    {
      sel: "#top .idcard",
      over: false,
      dx: isMob ? 0.34 : 0.42,
      dy: -0.32,
      scale: isMob ? 0.84 : 1.0,
    },
    {
      sel: "#work .section__head",
      over: true,
      dx: isMob ? 0.35 : 0.46,
      dy: -0.06,
      scale: isMob ? 0.7 : 0.78,
    },
    {
      sel: "#craft .stack-deck, #craft .background-grid",
      over: false,
      dx: isMob ? -0.32 : -0.44,
      dy: -0.1,
      scale: isMob ? 0.82 : 0.94,
    },
    {
      sel: "#projects .docs-card",
      over: true,
      dx: isMob ? 0.36 : 0.48,
      dy: -0.36,
      scale: isMob ? 0.68 : 0.75,
    },
    {
      sel: "#contact .contact__card",
      over: true,
      dx: isMob ? 0.36 : 0.44,
      dy: 0.36,
      scale: isMob ? 0.7 : 0.78,
    },
  ];

  const centerScreenY = vh * 0.46;
  const nodes = specs
    .map((spec) => {
      const el = document.querySelector(spec.sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      const anchorCenterY = r.top + r.height * 0.5;
      const anchorX = Math.max(size * 0.35, Math.min(vw - size * 0.35, r.left + r.width * (0.5 + spec.dx)));
      const anchorY = Math.max(size * 0.3, Math.min(vh - size * 0.3, r.top + r.height * (0.5 + spec.dy)));
      return {
        ...spec,
        centerY: anchorCenterY,
        x: anchorX - size * 0.5,
        y: anchorY - size * 0.5,
      };
    })
    .filter(Boolean);

  if (!nodes.length) {
    return { x: vw * 0.72 - size * 0.5, y: vh * 0.25 - size * 0.5, scale: 0.9, over: false };
  }

  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    if (centerScreenY >= a.centerY && centerScreenY <= b.centerY) {
      const span = b.centerY - a.centerY || 1;
      const raw = (centerScreenY - a.centerY) / span;
      const u = raw * raw * (3 - 2 * raw);
      return {
        x: a.x + (b.x - a.x) * u,
        y: a.y + (b.y - a.y) * u,
        scale: a.scale + (b.scale - a.scale) * u,
        over: raw < 0.5 ? a.over : b.over,
      };
    }
  }

  const chosen = centerScreenY < nodes[0].centerY ? nodes[0] : nodes[nodes.length - 1];
  return { x: chosen.x, y: chosen.y, scale: chosen.scale, over: chosen.over };
}

function GlassPrismCluster({ pointerRef, scrollRef, reduced, tier }) {
  const groupRef = useRef(null);
  const ringRef = useRef(null);
  const res = tier === "high" ? 256 : 144;
  const samples = tier === "high" ? 4 : 2;

  useFrame((state, delta) => {
    if (!groupRef.current || reduced) return;
    const t = state.clock.elapsedTime;
    const px = pointerRef.current?.x ?? 0;
    const py = pointerRef.current?.y ?? 0;
    const sp = scrollRef.current ?? 0;

    const targetY = px * 0.38 + sp * Math.PI * 2.4 + Math.sin(t * 0.35) * 0.2;
    const targetX = -py * 0.25 + Math.sin(sp * Math.PI * 3.0) * 0.38 + Math.cos(t * 0.28) * 0.1;
    const damp = Math.min(1, delta * 4.5);

    groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * damp;
    groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * damp;

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.24;
      ringRef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4 + sp * 4.0) * 0.16;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={reduced ? 0 : 1.25} rotationIntensity={0.18} floatIntensity={0.28}>
        <RoundedBox args={[2.0, 2.0, 0.52]} radius={0.34} smoothness={4}>
          <MeshTransmissionMaterial
            transmission={0.94}
            ior={1.48}
            thickness={1.1}
            chromaticAberration={0.065}
            roughness={0.04}
            distortion={0.07}
            distortionScale={0.2}
            temporalDistortion={0.05}
            resolution={res}
            samples={samples}
            color="#fdf8ef"
            attenuationColor="#fde68a"
            attenuationDistance={2.2}
          />
        </RoundedBox>

        <mesh rotation={[0.42, 0.5, 0]}>
          <octahedronGeometry args={[0.48, 0]} />
          <meshStandardMaterial color="#b45309" metalness={0.86} roughness={0.18} />
        </mesh>

        <mesh ref={ringRef} rotation={[Math.PI * 0.36, 0.2, 0]}>
          <torusGeometry args={[1.48, 0.1, 24, 56]} />
          <MeshTransmissionMaterial
            transmission={0.9}
            ior={1.45}
            thickness={0.55}
            chromaticAberration={0.045}
            roughness={0.06}
            resolution={res}
            samples={samples}
            color="#fff7ed"
            attenuationColor="#ea580c"
            attenuationDistance={1.8}
          />
        </mesh>
      </Float>
    </group>
  );
}

/**
 * Vintage archival paper + multi-ink WebGL MeshGradient backdrop (cream, ochre amber, terracotta peach, sage mint, sky slate).
 */
export function ShaderBackdrop() {
  const { tier, enableFullShaders, reduceMotion } = usePerformanceTier();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (!enableFullShaders || reduceMotion) {
    return null;
  }

  return (
    <div className="shader-backdrop" aria-hidden="true">
      <WebGLBoundary fallback={null}>
        <MeshGradient
          style={{ width: "100%", height: "100%", display: "block" }}
          colors={["#faf3e6", "#fde68a", "#fed7aa", "#bfdbfe", "#bbf7d0"]}
          distortion={0.42}
          swirl={0.28}
          grainMixer={0.2}
          grainOverlay={0.06}
          speed={paused ? 0 : tier === "high" ? 0.24 : 0.14}
        />
      </WebGLBoundary>
    </div>
  );
}

export function HeroGlassSculpture() {
  const { dpr, tier, isMobile, enable3D, reduceMotion } = usePerformanceTier();
  const orbitRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!enable3D || reduceMotion) return undefined;
    const node = orbitRef.current;
    if (!node) return undefined;

    let currentP = 0;
    let currentX = 0;
    let currentY = 0;
    let currentS = 1;
    let lastOver = false;
    let initialized = false;
    let rafId = 0;

    const onPointer = (e) => {
      if (window.innerWidth > 0 && window.innerHeight > 0) {
        pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      }
    };

    const tick = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const rawP = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      currentP += (rawP - currentP) * 0.12;
      scrollRef.current = currentP;

      const isMob = vw < 768;
      const size = isMob ? 210 : 340;
      const target = resolveAnchorTarget(vw, vh, isMob, size);

      if (!initialized) {
        currentX = target.x;
        currentY = target.y;
        currentS = target.scale;
        initialized = true;
      } else {
        currentX += (target.x - currentX) * 0.14;
        currentY += (target.y - currentY) * 0.14;
        currentS += (target.scale - currentS) * 0.14;
      }

      if (target.over !== lastOver) {
        lastOver = target.over;
        node.classList.toggle("is-over", target.over);
      }

      node.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) scale(${currentS.toFixed(3)})`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [enable3D, reduceMotion, isMobile]);

  if (!enable3D || reduceMotion) {
    return null;
  }

  return (
    <div ref={orbitRef} className="hero-3d-orbit" aria-hidden="true">
      <WebGLBoundary fallback={null}>
        <Suspense fallback={null}>
          <Canvas
            dpr={dpr}
            frameloop={paused ? "demand" : "always"}
            style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
            camera={{ position: [0, 0, 5.2], fov: 36 }}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          >
            <ambientLight intensity={1.15} />
            <directionalLight position={[4, 6, 5]} intensity={1.85} color="#fffdfa" />
            <directionalLight position={[-5, -3, 3]} intensity={1.0} color="#1d4ed8" />
            <directionalLight position={[3, -4, 2]} intensity={0.85} color="#ea580c" />
            <Environment resolution={96}>
              <Lightformer form="rect" intensity={2.3} color="#fdf8ef" position={[0, 4, 3]} scale={[8, 2, 1]} />
              <Lightformer form="rect" intensity={2.2} color="#1d4ed8" position={[-4, 1, 2]} scale={[3, 6, 1]} />
              <Lightformer form="rect" intensity={2.1} color="#d97706" position={[4, -1, 2]} scale={[3, 6, 1]} />
              <Lightformer form="ring" intensity={1.6} color="#15803d" position={[0, 0, -4]} scale={[5, 5, 1]} />
            </Environment>
            <GlassPrismCluster pointerRef={pointerRef} scrollRef={scrollRef} reduced={reduceMotion} tier={tier} />
          </Canvas>
        </Suspense>
      </WebGLBoundary>
    </div>
  );
}
