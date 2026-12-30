import { goldenSpiral } from "../../utils/geometryMath";

const spiral = goldenSpiral({ width: 24, height: 16, eye: [72.36, 72.36], scale: 1 });

/** Each layer drawn as itself, 24 by 16. */
const DRAWN = {
  primary: <path d="M12 1.5 5.5 14.5M12 1.5l6.5 13M8 10.5h8M12 1.2v0" />,
  golden: <path d={spiral.path} />,
  thirds: <path d="M8 .5v15M16 .5v15M.5 5.5h23M.5 10.5h23" />,
  grid: <path d="M1.5 1h3.6v14H1.5zM7.3 1h3.6v14H7.3zM13.1 1h3.6v14h-3.6zM18.9 1h3.6v14h-3.6z" />,
  armature: <path d="M.5 .5h23v15H.5zM.5 15.5l23-15M.5 .5l23 15" />,
  flow: <path d="M3 4.5C9 -1 12 5 11 8.5S14 17 21 11.5M3 4.5v0M11 8.5v0M21 11.5v0" />,
  bleed: <path d="M5 0v4H0M19 0v4h5M5 16v-4H0M19 16v-4h5" />,
};

export function LayerIcon({ layer }) {
  return (
    <svg className="layer-icon" data-layer={layer} viewBox="0 0 24 16" width="24" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DRAWN[layer]}
    </svg>
  );
}
