import { crew, ease, greet, lerp, onSheet } from "./crew.js";

const turn = 1.12;

/** Pulls on a rope with his whole weight. The page draws the rope from his front hand to wherever it goes. */
export default crew("rope", {
  turn,
  walks: 1,
  shift: 0.05,
  look: { cloth: 0xb23f31, shirt: 0xe6e1d5, hat: 0xe9e4d8, skin: "a", hair: 0x15100d },
  setup(studio, man) {
    const { THREE, mesh } = studio;
    const hemp = new THREE.MeshStandardMaterial({ color: 0xd9bd8a, roughness: 0.85 });
    let line;
    const string = (points) => {
      line?.geometry.dispose();
      line?.removeFromParent();
      line = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 48, 0.021, 10), hemp, man);
    };
    const coil = mesh(new THREE.TorusGeometry(0.12, 0.024, 10, 36), hemp, man);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(-0.26, 0.025, -0.3);
    const second = mesh(new THREE.TorusGeometry(0.1, 0.023, 10, 36), hemp, man);
    second.rotation.x = Math.PI / 2;
    second.position.set(-0.25, 0.066, -0.3);
    const set = (heave) => {
      const back = heave * 0.2;
      const pose = {
        hip: [0, lerp(0.76, 0.66, heave), lerp(-0.12, -0.32, heave)],
        lean: [lerp(-0.08, -0.4, heave), 0.05, 0],
        look: [lerp(0.02, 0.2, heave), 0, 0],
        feet: { a: [-0.12, 0, -0.16, -0.2, 0.12], b: [0.1, 0, 0.26, 0.05, -0.12] },
        hands: { a: [-0.03, 1.02, 0.3 - back], b: [0.01, 1.06, 0.47 - back] },
        elbows: { a: [-0.8, -0.8, -0.3], b: [0.6, -1, -0.2] },
      };
      const at = man.pose(pose);
      string([[0.01, 1.075, 0.53 - back], at.b.toArray(), at.a.toArray(), [-0.09, 0.82, 0.08 - back], [-0.17, 0.42, -0.02 - back * 0.4], [-0.2, 0.08, -0.16], [-0.26, 0.03, -0.18]]);
      return { pose, at };
    };
    return {
      work(t) {
        // One long heave, held, trembling, and a new grip.
        const heave = t < 0.33 ? ease(t / 0.33) : t < 0.67 ? 1 - ((Math.round(t * 12) % 2) * 0.07) : 1 - ease((t - 0.67) / 0.33);
        const { at } = set(heave);
        console.warn(`rope ${Math.round(t * 12)} ${onSheet(studio, man, at.b.toArray())}`);
      },
      wave(much, sway) {
        const { pose } = set(0.1);
        const at = man.pose(greet(pose, much, sway, { turn, arm: "a" }));
        string([[0.01, 1.075, 0.53], at.b.toArray(), [-0.05, 0.86, 0.24], [-0.14, 0.42, 0.02], [-0.2, 0.08, -0.14], [-0.26, 0.03, -0.18]]);
      },
      walk(t, pose) {
        const at = man.pose({ ...pose, hands: { ...pose.hands, b: [0.05, 1.02, 0.34] } });
        string([[0.04, 1.04, 0.42], at.b.toArray(), [-0.02, 0.84, 0.22], [-0.2, 0.5, 0.0], [-0.24, 0.12, -0.26], [-0.26, 0.03, -0.3]]);
        if (t === 0) console.warn(`rope walk ${onSheet(studio, man, at.b.toArray())}`);
      },
    };
  },
});
