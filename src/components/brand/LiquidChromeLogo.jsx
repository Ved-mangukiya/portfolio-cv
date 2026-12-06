import { useEffect, useState } from "react";
import { LiquidMetal } from "@paper-design/shaders-react";
import { usePerformanceTier } from "../../hooks/usePerformanceTier";

function buildMonogramDataUrl() {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(18, 18, 220, 220, 56);
  ctx.fill();

  ctx.globalCompositeOperation = "destination-out";
  ctx.font = "800 108px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("VM", 128, 134);
  ctx.globalCompositeOperation = "source-over";

  return canvas.toDataURL("image/png");
}

export function LiquidChromeLogo({ size = 34 }) {
  const { reduceMotion, enableFullShaders } = usePerformanceTier();
  const [maskUrl, setMaskUrl] = useState("");
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setMaskUrl(buildMonogramDataUrl());
  }, []);

  if (reduceMotion || !enableFullShaders || !maskUrl) {
    return (
      <span className="brand__mark" aria-hidden="true">
        VM
      </span>
    );
  }

  return (
    <span
      className="brand__chrome-wrap"
      style={{ width: `${size}px`, height: `${size}px` }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      aria-hidden="true"
    >
      <LiquidMetal
        width={size}
        height={size}
        style={{ width: `${size}px`, height: `${size}px`, display: "block" }}
        colorBack="#00000000"
        colorTint="#2563eb"
        image={maskUrl}
        repetition={2.1}
        shiftRed={0.28}
        shiftBlue={-0.32}
        contour={0.62}
        softness={0.22}
        distortion={0.34}
        angle={hovered ? 128 : 42}
        speed={hovered ? 1.1 : 0.45}
        scale={0.92}
      />
    </span>
  );
}
