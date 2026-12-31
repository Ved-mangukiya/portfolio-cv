import { crew, ease, greet, lerp } from "./crew.js";

const turn = 1.15;

/** Looks along the line through a brass level on a tripod, straightens up, and signals: a little higher. */
export default crew("level", {
  turn,
  shift: 0.12,
  look: { cloth: 0x8f3a2f, shirt: 0x47596b, hat: 0xf0b63a, skin: "c", beard: false, lip: true, bib: false, sleeves: true },
  setup({ THREE, mesh, stuff, RoundedBoxGeometry }, man) {
    const brass = stuff.brass();
    const wood = new THREE.MeshStandardMaterial({ color: 0xc79a62, roughness: 0.5 });
    const V = (...p) => new THREE.Vector3(...p);
    const Z = 0.62;
    for (const angle of [0.55, 0.55 + (Math.PI * 2) / 3, 0.55 + (Math.PI * 4) / 3]) {
      const leg = mesh(new THREE.CylinderGeometry(0.019, 0.014, 1.27, 12), wood, man);
      man.lay(leg, V(Math.sin(angle) * 0.27, 0, Z + Math.cos(angle) * 0.27), V(Math.sin(angle) * 0.03, 1.24, Z + Math.cos(angle) * 0.03));
    }
    mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.05, 28), brass, man).position.set(0, 1.25, Z);
    mesh(new RoundedBoxGeometry(0.085, 0.09, 0.11, 4, 0.02), stuff.black(), man).position.set(0, 1.31, Z);
    const tube = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.3, 28), brass, man);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 1.385, Z);
    const front = mesh(new THREE.CylinderGeometry(0.05, 0.046, 0.06, 28), brass, man);
    front.rotation.x = Math.PI / 2;
    front.position.set(0, 1.385, Z + 0.16);
    const set = (up, sign) => {
      const pose = {
        hip: [0, lerp(0.755, 0.8, up), lerp(-0.1, -0.06, up)],
        lean: [lerp(0.37, 0.0, up), 0, 0],
        look: [lerp(-0.34, -0.02, up), 0, 0],
        feet: { a: [-0.13, 0, -0.12, -0.3], b: [0.12, 0, 0.12, 0.05] },
        hands: { b: [0.09, 1.3, 0.47], a: [lerp(-0.2, -0.3, up), lerp(0.86, 1.05 + sign * 0.62, up), lerp(0.2, 0.32 - sign * 0.1, up)] },
        elbows: { a: [-1, -0.6, -0.4] },
      };
      man.pose(pose);
      return pose;
    };
    return {
      work(t) {
        const i = Math.round(t * 12);
        // Five frames at the eyepiece, up, three small lifts of the hand, down again.
        const up = i < 5 ? 0 : i < 7 ? ease((i - 4) / 3) : i < 11 ? 1 : 0.4;
        set(up, [0, 0, 0, 0, 0, 0, 0.6, 1, 0.8, 1, 0.8, 0.3][i]);
      },
      wave(much, sway) {
        man.pose(greet(set(1, 0), much, sway, { turn, arm: "a" }));
      },
    };
  },
});
