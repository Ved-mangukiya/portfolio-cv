import { crew, greet, lerp, turnOf } from "./crew.js";

const turn = 2.5;

/** On a ladder with a long roller, seen from behind, working up and down one stroke of a letter. */
export default crew("paint", {
  size: [200, 304],
  turn,
  shift: 0.14,
  look: { cloth: 0xf0ece1, shirt: 0xc9503c, hat: 0xf0ece1, cap: true, skin: "a", hair: 0x17110d },
  setup({ THREE, mesh, stuff }, man) {
    const wood = new THREE.MeshStandardMaterial({ color: 0xcf9d5f, roughness: 0.5 });
    const V = (...p) => new THREE.Vector3(...p);
    const bar = (from, to, r, material = wood) => {
      const a = V(...from);
      const b = V(...to);
      const part = mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 14), material, man);
      man.lay(part, a, b);
      return part;
    };
    const slope = (y) => 0.04 + (y / 1.4) * 0.4;
    for (const s of [-1, 1]) {
      bar([s * 0.235, 0, slope(0)], [s * 0.17, 1.42, slope(1.42)], 0.026);
      bar([s * 0.23, 0, 0.92], [s * 0.165, 1.4, 0.5], 0.021);
      mesh(new THREE.SphereGeometry(0.03, 16, 12), stuff.brass(), man).position.set(s * 0.18, 1.4, 0.45);
    }
    for (const y of [0.2, 0.42, 0.64, 0.86, 1.08, 1.29]) bar([-0.225 + y * 0.04, y, slope(y)], [0.225 - y * 0.04, y, slope(y)], 0.02);
    bar([-0.21, 0.42, 0.8], [0.21, 0.42, 0.8], 0.014);
    const ink = new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: 0.25 });
    const bucket = new THREE.Group();
    bucket.position.set(-0.3, 1.0, 0.36);
    man.add(bucket);
    const steel = stuff.steel({ color: 0xb4bac2, roughness: 0.34 });
    mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.16, 32), steel, bucket);
    mesh(new THREE.CylinderGeometry(0.087, 0.087, 0.012, 32), ink, bucket).position.y = 0.077;
    mesh(new THREE.TorusGeometry(0.093, 0.007, 8, 32, Math.PI), steel, bucket).position.y = 0.08;
    const pole = new THREE.Group();
    man.add(pole);
    mesh(new THREE.CylinderGeometry(0.0155, 0.0155, 1.3, 14), wood, pole).position.y = 0.5;
    const frame = mesh(new THREE.CapsuleGeometry(0.01, 0.12, 4, 10), steel, pole);
    frame.position.y = 1.19;
    const roller = mesh(new THREE.CapsuleGeometry(0.055, 0.2, 8, 24), new THREE.MeshStandardMaterial({ color: 0xe9e2d2, roughness: 0.95 }), pole);
    roller.rotation.z = Math.PI / 2;
    roller.position.y = 1.29;
    const ends = mesh(new THREE.CapsuleGeometry(0.03, 0.29, 6, 16), ink, pole);
    ends.rotation.z = Math.PI / 2;
    ends.position.y = 1.29;
    const set = (lift) => {
      const pose = {
        hip: [0, 1.44 + lift * 0.012, 0.05],
        lean: [0.05, 0, 0],
        look: [-0.3 - lift * 0.12, 0, 0],
        feet: { a: [-0.09, 0.66, 0.17, -0.1], b: [0.09, 0.66, 0.17, 0.1] },
        hands: { a: [-0.07, 1.8 + lift * 0.16, 0.34], b: [0.03, 1.55 + lift * 0.16, 0.3] },
        elbows: { a: [-1, -0.5, -0.3], b: [1, -0.6, -0.4] },
      };
      const at = man.pose(pose);
      pole.position.copy(at.b);
      pole.quaternion.setFromUnitVectors(V(0, 1, 0), at.a.clone().sub(at.b).normalize());
      return pose;
    };
    return {
      work: (t) => set(turnOf(t)),
      wave(much, sway) {
        const pose = set(lerp(0, -0.6, much));
        // One hand keeps the roller, the other lets go.
        const keep = pose.hands.b;
        man.pose(greet(pose, much, sway, { turn, arm: "a", height: 2.32 }));
        pole.position.set(...keep);
      },
    };
  },
});
