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

function GlassPrismCluster({ pointerRef, reduced }) {
  const groupRef = useRef(null);
  const ringRef = useRef(null);

  useFrame((state, delta) => {
    if (!groupRef.current || reduced) return;
    const t = state.clock.elapsedTime;
    const px = pointerRef.current?.x ?? 0;
    const py = pointerRef.current?.y ?? 0;

    groupRef.current.rotation.y +=
      (px * 0.48 + Math.sin(t * 0.35) * 0.28 - groupRef.current.rotation.y) *
      Math.min(1, delta * 3.2);
    groupRef.current.rotation.x +=
      (-py * 0.32 + Math.cos(t * 0.28) * 0.14 - groupRef.current.rotation.x) *
      Math.min(1, delta * 3.2);

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.22;
      ringRef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4) * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={reduced ? 0 : 1.35} rotationIntensity={0.22} floatIntensity={0.35}>
        <RoundedBox args={[2.1, 2.1, 0.56]} radius={0.34} smoothness={6}>
          <MeshTransmissionMaterial
            transmission={0.94}
            ior={1.48}
            thickness={1.15}
            chromaticAberration={0.055}
            roughness={0.04}
            distortion={0.08}
            distortionScale={0.22}
            temporalDistortion={0.08}
            color="#f8fafc"
            attenuationColor="#bfdbfe"
            attenuationDistance={2.2}
          />
        </RoundedBox>

        <mesh rotation={[0.4, 0.5, 0]}>
          <octahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial color="#2563eb" metalness={0.86} roughness={0.14} />
        </mesh>

        <mesh ref={ringRef} rotation={[Math.PI * 0.36, 0.2, 0]}>
          <torusGeometry args={[1.55, 0.11, 28, 72]} />
          <MeshTransmissionMaterial
            transmission={0.9}
            ior={1.45}
            thickness={0.6}
            chromaticAberration={0.04}
            roughness={0.06}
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
 * Zero Three.js chunk version dependencies; pauses off-screen via IntersectionObserver.
 */
export function ShaderBackdrop() {
  const { tier, enableFullShaders, reduceMotion } = usePerformanceTier();
  const [visible, setVisible] = useState(true);
  const hostRef = useRef(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!enableFullShaders || reduceMotion) {
    return null;
  }

  return (
    <div ref={hostRef} className="shader-backdrop" aria-hidden="true">
      <WebGLBoundary fallback={null}>
        <MeshGradient
          style={{ width: "100%", height: "100%", display: "block" }}
          colors={["#ffffff", "#dbeafe", "#eff6ff", "#93c5fd", "#e0e7ff"]}
          distortion={0.44}
          swirl={0.28}
          grainMixer={0}
          grainOverlay={0}
          speed={visible ? (tier === "high" ? 0.3 : 0.18) : 0}
        />
      </WebGLBoundary>
    </div>
  );
}

/**
 * Interactive 3D Three.js optical glass sculpture framing the hero showcase.
 * Pauses frameloop automatically when scrolled out of view.
 */
export function HeroGlassSculpture() {
  const { dpr, enable3D, reduceMotion } = usePerformanceTier();
  const wrapRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!enable3D || reduceMotion) {
    return (
      <div className="hero-3d-fallback" aria-hidden="true">
        <div className="hero-3d-fallback__orb" />
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="hero-3d-stage"
      aria-hidden="true"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        }
      }}
      onPointerLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }}
    >
      <WebGLBoundary
        fallback={
          <div className="hero-3d-fallback">
            <div className="hero-3d-fallback__orb" />
          </div>
        }
      >
        <Suspense fallback={null}>
          <Canvas
            dpr={dpr}
            frameloop={inView ? "always" : "demand"}
            style={{ width: "100%", height: "100%", display: "block" }}
            camera={{ position: [0, 0, 5.2], fov: 36 }}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          >
            <ambientLight intensity={1.1} />
            <directionalLight position={[4, 6, 5]} intensity={1.8} color="#ffffff" />
            <directionalLight position={[-5, -3, 3]} intensity={0.9} color="#60a5fa" />
            <Environment resolution={128}>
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
            <GlassPrismCluster pointerRef={pointerRef} reduced={reduceMotion} />
          </Canvas>
        </Suspense>
      </WebGLBoundary>
    </div>
  );
}
