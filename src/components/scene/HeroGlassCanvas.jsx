import { Component, useEffect, useRef, useState } from "react";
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
 * Vintage archival paper + multi-ink atmospheric backdrop:
 * - Desktop: MeshGradient paused automatically on background tabs and when hero scrolls offscreen.
 * - Mobile / Touch / Reduced Motion: Lightweight 0%-WebGL pure CSS ambient wash fallback.
 */
export function ShaderBackdrop() {
  const { enableFullShaders, reduceMotion } = usePerformanceTier();
  const [paused, setPaused] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const hostRef = useRef(null);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!enableFullShaders || typeof IntersectionObserver === "undefined") return undefined;
    const heroEl = document.getElementById("top");
    if (!heroEl) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0.02 }
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, [enableFullShaders]);

  if (!enableFullShaders || reduceMotion) {
    return <div className="shader-backdrop shader-backdrop--css" aria-hidden="true" />;
  }

  return (
    <div ref={hostRef} className="shader-backdrop" aria-hidden="true">
      <WebGLBoundary fallback={<div className="shader-backdrop shader-backdrop--css" />}>
        <MeshGradient
          style={{ width: "100%", height: "100%", display: "block" }}
          colors={["#faf3e6", "#fde68a", "#fed7aa", "#bfdbfe", "#bbf7d0"]}
          distortion={0.4}
          swirl={0.26}
          grainMixer={0.18}
          grainOverlay={0.05}
          speed={!paused && heroVisible ? 0.24 : 0}
        />
      </WebGLBoundary>
    </div>
  );
}
