import { crew, ease, greet, lerp, onSheet, turnOf } from "./crew.js";

const turn = 1.1;

/** An electrician, a cable slung across his chest, pulling a wire in hand over hand. */
export default crew("wire", {
  turn,
  walks: 1,
  look: { cloth: 0x2f4a63, shirt: 0xe0a63e, hat: 0xf4f0e6, skin: "c", lip: false, pouch: true, sleeves: true },
  setup(studio, man) {
    const { THREE, mesh } = studio;
    const red = new THREE.MeshStandardMaterial({ color: 0xc23b2c, roughness: 0.45 });
    const sling = new THREE.Group();
    man.children[0].add(sling);
    for (const [r, x] of [[0.232, 0], [0.246, 0.03]]) {
      const loop = mesh(new THREE.TorusGeometry(r, 0.019, 10, 56), red, sling);
      loop.scale.set(0.94, 1.12, 1);
      loop.position.set(x, 0.29, 0);
      loop.rotation.set(0.12, 0.75, -0.62);
    }
    let line;
    const string = (points) => {
      line?.geometry.dispose();
      line?.removeFromParent();
      line = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 48, 0.0165, 10), red, man);
    };
    const EXIT = [0.02, 1.03, 0.66];
    const pull = (t) => {
      const p = ((t % 1) + 1) % 1;
      return p < 0.55 ? [lerp(0.5, 0.15, ease(p / 0.55)), 0] : [lerp(0.15, 0.5, ease((p - 0.55) / 0.45)), Math.sin(((p - 0.55) / 0.45) * Math.PI) * 0.09];
    };
    const lineAt = (z) => 0.94 + (z - 0.1) * 0.16;
    const set = (t) => {
      const [az, al] = pull(t);
      const [bz, bl] = pull(t + 0.5);
      const pose = {
        hip: [0, 0.785, -0.05 + turnOf(t * 2) * 0.012],
        lean: [-0.05, turnOf(t) * -0.16, 0],
        look: [0.12, 0, 0],
        feet: { a: [-0.13, 0, -0.12, -0.25], b: [0.12, 0, 0.16, 0.08] },
        hands: { a: [-0.03, lineAt(az) + al, az], b: [0.05, lineAt(bz) + bl, bz] },
      };
      man.pose(pose);
      string([EXIT, [0.015, lineAt(0.4), 0.4], [0, lineAt(0.14), 0.14], [-0.16, 0.66, 0.1], [-0.24, 0.3, -0.02], [-0.22, 0.03, -0.18], [-0.05, 0.02, -0.34]]);
      return pose;
    };
    return {
      work(t) {
        set(t);
        if (t === 0) console.warn(`wire exit ${onSheet(studio, man, EXIT)}`);
      },
      wave(much, sway) {
        man.pose(greet(set(0.08), much, sway, { turn, arm: "a" }));
      },
      walk(t, pose) {
        man.pose({ ...pose, hands: { a: pose.hands.a, b: [0.04, 0.99, 0.36] } });
        string([EXIT, [0.03, 1.0, 0.36], [0, 0.88, 0.18], [-0.18, 0.55, 0.08], [-0.24, 0.24, -0.12], [-0.22, 0.03, -0.4], [-0.2, 0.02, -0.6]]);
        if (t === 0) console.warn(`wire walk exit ${onSheet(studio, man, EXIT)}`);
      },
    };
  },
});
