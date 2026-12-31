import { crew, greet } from "./crew.js";

const turn = 2.55;

/** Seen from behind: wipes the surface in front of him in small circles. */
export default crew("polish", {
  turn,
  walks: 1,
  look: { cloth: 0xe4dfd3, shirt: 0x3f6d72, hat: 0xb5402f, cap: true, skin: "b", hair: 0x120d0a, sleeves: false },
  setup({ THREE, mesh, stuff, RoundedBoxGeometry }, man) {
    const rag = mesh(new RoundedBoxGeometry(0.19, 0.16, 0.05, 5, 0.024), new THREE.MeshStandardMaterial({ color: 0xf1c14b, roughness: 0.9 }), man);
    const bucket = new THREE.Group();
    man.add(bucket);
    const steel = stuff.steel({ color: 0xb4bac2, roughness: 0.34 });
    mesh(new THREE.CylinderGeometry(0.1, 0.078, 0.17, 32), steel, bucket).position.y = -0.2;
    mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.012, 32), new THREE.MeshStandardMaterial({ color: 0xe9f1f4, roughness: 0.6 }), bucket).position.y = -0.117;
    const bail = mesh(new THREE.TorusGeometry(0.098, 0.008, 8, 32, Math.PI), steel, bucket);
    bail.position.y = -0.115;
    const hang = (at) => bucket.position.copy(at);
    const set = (t) => {
      const x = Math.cos(t * Math.PI * 2);
      const y = Math.sin(t * Math.PI * 2);
      const pose = {
        hip: [x * -0.012, 0.8 + y * 0.008, 0],
        lean: [0.1, x * -0.07, x * 0.025],
        look: [-0.08, -0.1, 0],
        feet: { a: [-0.12, 0, 0.1, -0.12], b: [0.13, 0, -0.08, 0.2] },
        hands: { a: [-0.25 + x * 0.13, 1.42 + y * 0.11, 0.38], b: [0.31, 0.82, 0.02] },
        elbows: { a: [-1, -0.7, 0], b: [0.9, -0.3, -0.6] },
      };
      const at = man.pose(pose);
      rag.position.copy(at.a).add(new THREE.Vector3(0, 0.02, 0.05));
      rag.rotation.set(0.05, 0, x * 0.16);
      hang(at.b);
      return pose;
    };
    return {
      work: set,
      wave(much, sway) {
        const at = man.pose(greet(set(0), much, sway, { turn: turn - Math.PI * 2 * 0, arm: "a" }));
        rag.position.copy(at.a).add(new THREE.Vector3(0, 0.05, 0));
        hang(at.b);
      },
      walk(t, pose) {
        const at = man.pose({ ...pose, hands: { a: pose.hands.a, b: [0.27, 0.76, pose.hands.b[2] * 0.35] } });
        rag.position.copy(at.a).add(new THREE.Vector3(0, -0.07, 0));
        rag.rotation.set(0, 0.6, 0);
        hang(at.b);
      },
    };
  },
});
