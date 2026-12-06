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

const KEYFRAMES_DESKTOP = [
  { p: 0.0, x: 0.76, y: 0.27, s: 1.0, over: false },
  { p: 0.18, x: 0.13, y: 0.34, s: 0.86, over: true },
  { p: 0.4, x: 0.85, y: 0.44, s: 0.94, over: false },
  { p: 0.64, x: 0.8, y: 0.26, s: 0.78, over: true },
  { p: 0.84, x: 0.15, y: 0.56, s: 0.9, over: false },
  { p: 1.0, x: 0.78, y: 0.62, s: 0.82, over: true },
];

const KEYFRAMES_MOBILE = [
  { p: 0.0, x: 0.74, y: 0.28, s: 0.92, over: false },
  { p: 0.22, x: 0.18, y: 0.38, s: 0.78, over: true },
  { p: 0.48, x: 0.82, y: 0.48, s: 0.86, over: false },
  { p: 0.72, x: 0.78, y: 0.26, s: 0.76, over: true },
  { p: 1.0, x: 0.22, y: 0.62, s: 0.84, over: false },
];

function sampleSpline(frames, p) {
  if (p <= frames[0].p) return frames[0];
  const last = frames[frames.length - 1];
  if (p >= last.p) return last;
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (p >= a.p && p <= b.p) {
      const span = b.p - a.p || 1;
      const raw = (p - a.p) / span;
      // Smoothstep easing between spline stops
      const u = raw * raw * (3 - 2 * raw);
      return {
        x: a.x + (b.x - a.x) * u,
        y: a.y + (b.y - a.y) * u,
        s: a.s + (b.s - a.s) * u,
        over: raw < 0.5 ? a.over : b.over,
      };
    }
  }
  return last;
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

    const targetY = px * 0.42 + sp * Math.PI * 2.2 + Math.sin(t * 0.35) * 0.22;
    const targetX = -py * 0.28 + Math.sin(sp * Math.PI * 3.0) * 0.4 + Math.cos(t * 0.28) * 0.12;
    const damp = Math.min(1, delta * 4.5);

    groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * damp;
    groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * damp;

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.24;
      ringRef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4 + sp * 4.0) * 0.18;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={reduced ? 0 : 1.25} rotationIntensity={0.2} floatIntensity={0.3}>
        <RoundedBox args={[2.05, 2.05, 0.54]} radius={0.34} smoothness={4}>
          <MeshTransmissionMaterial
            transmission={0.94}
            ior={1.48}
            thickness={1.1}
            chromaticAberration={0.05}
            roughness={0.04}
            distortion={0.07}
            distortionScale={0.2}
            temporalDistortion={0.06}
            resolution={res}
            samples={samples}
            color="#f8fafc"
            attenuationColor="#bfdbfe"
            attenuationDistance={2.2}
          />
        </RoundedBox>

        <mesh rotation={[0.4, 0.5, 0]}>
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial color="#2563eb" metalness={0.86} roughness={0.14} />
        </mesh>

        <mesh ref={ringRef} rotation={[Math.PI * 0.36, 0.2, 0]}>
          <torusGeometry args={[1.52, 0.105, 24, 56]} />
          <MeshTransmissionMaterial
            transmission={0.9}
            ior={1.45}
            thickness={0.55}
            chromaticAberration={0.035}
            roughness={0.06}
            resolution={res}
            samples={samples}
            color="#eff6ff"
            attenuationColor="#93c5fd"
            attenuationDistance={1.8}
          />
        </mesh>
      </Float>
    </group>
  );
}

/**
 * Calm alabaster/sky WebGL MeshGradient ambient lighting layer.
 * Pauses on background tab visibility for zero battery waste.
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
          colors={["#ffffff", "#dbeafe", "#eff6ff", "#93c5fd", "#e0e7ff"]}
          distortion={0.44}
          swirl={0.28}
          grainMixer={0.12}
          grainOverlay={0.04}
          speed={paused ? 0 : tier === "high" ? 0.28 : 0.16}
        />
      </WebGLBoundary>
    </div>
  );
}

/**
 * Fixed GPU-composited 3D glass prism that orbits across the page with scroll,
 * alternating cleanly between underlapping glass cards (z-index: 1) and overlapping margins (z-index: 6).
 */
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
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const rawP = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      currentP += (rawP - currentP) * 0.12;
      scrollRef.current = currentP;

      const frames = window.innerWidth < 768 ? KEYFRAMES_MOBILE : KEYFRAMES_DESKTOP;
      const sample = sampleSpline(frames, currentP);
      const size = window.innerWidth < 768 ? 230 : 380;
      const targetX = window.innerWidth * sample.x - size * 0.5;
      const targetY = window.innerHeight * sample.y - size * 0.5;

      if (!initialized) {
        currentX = targetX;
        currentY = targetY;
        currentS = sample.s;
        initialized = true;
      } else {
        currentX += (targetX - currentX) * 0.14;
        currentY += (targetY - currentY) * 0.14;
        currentS += (sample.s - currentS) * 0.14;
      }

      if (sample.over !== lastOver) {
        lastOver = sample.over;
        node.classList.toggle("is-over", sample.over);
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
            <ambientLight intensity={1.1} />
            <directionalLight position={[4, 6, 5]} intensity={1.8} color="#ffffff" />
            <directionalLight position={[-5, -3, 3]} intensity={0.9} color="#60a5fa" />
            <Environment resolution={96}>
              <Lightformer
                form="rect"
                intensity={2.4}
                color="#ffffff"
                position={[0, 4, 3]}
                scale={[8, 2, 1]}
              />
              <Lightformer
                form="rect"
                intensity={2.2}
                color="#3b82f6"
                position={[-4, 1, 2]}
                scale={[3, 6, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.8}
                color="#818cf8"
                position={[4, -1, 2]}
                scale={[3, 6, 1]}
              />
              <Lightformer
                form="ring"
                intensity={1.6}
                color="#bfdbfe"
                position={[0, 0, -4]}
                scale={[5, 5, 1]}
              />
            </Environment>
            <GlassPrismCluster pointerRef={pointerRef} scrollRef={scrollRef} reduced={reduceMotion} tier={tier} />
          </Canvas>
        </Suspense>
      </WebGLBoundary>
    </div>
  );
}
