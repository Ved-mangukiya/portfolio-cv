import { Component, useEffect, useState } from "react";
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
 * Vintage archival paper + multi-ink WebGL MeshGradient backdrop.
 * Zero Three.js overhead; pauses when tab is inactive.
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
