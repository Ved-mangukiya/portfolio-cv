import { crew, ease, greet, lerp } from "./crew.js";

const turn = -1.05;

/** Tightens a bolt with a spanner as long as his arm. He faces left. */
export default crew("spanner", {
  turn,
  shift: -0.18,
  look: { cloth: 0xc9a05a, shirt: 0xe9e4d8, hat: 0xb5402f, skin: "b", beard: true, sleeves: false },
  setup({ THREE, mesh, stuff }, man) {
    const { brass, steel } = stuff;
    const metal = steel({ color: 0xb9bec6, roughness: 0.28 });
    const bolt = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.1, 6), brass(), man);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0, 0.86, 0.56);
    const plate = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 32), brass({ roughness: 0.4 }), man);
    plate.rotation.z = Math.PI / 2;
    plate.position.set(-0.05, 0.86, 0.56);
    const spanner = new THREE.Group();
    spanner.position.set(0.03, 0.86, 0.56);
    man.add(spanner);
    mesh(new THREE.CapsuleGeometry(0.026, 0.42, 6, 16), metal, spanner).position.y = 0.32;
    const jaw = mesh(new THREE.TorusGeometry(0.088, 0.032, 12, 28, Math.PI * 1.55), metal, spanner);
    jaw.rotation.set(0, Math.PI / 2, 0);
    jaw.rotateZ(Math.PI * 0.73);
    const base = { feet: { a: [-0.13, 0, 0.13, -0.1], b: [0.14, 0, -0.14, 0.4] }, elbows: { a: [-0.8, -0.6, -0.5], b: [0.9, -0.6, -0.4] } };
    const set = (pull) => {
      // From standing up over the bolt to lying flat towards his belt.
      const angle = lerp(0.24, 1.32, pull);
      spanner.rotation.x = -angle;
      const reach = (r) => [0.03, 0.86 + Math.cos(angle) * r, 0.56 - Math.sin(angle) * r];
      const pose = {
        ...base,
        hip: [0, lerp(0.8, 0.74, pull), lerp(0.03, -0.1, pull)],
        lean: [lerp(0.2, 0.16, pull), 0, lerp(0, 0.05, pull)],
        look: [lerp(0.1, 0.3, pull), 0, 0],
        hands: { a: reach(0.36), b: reach(0.5) },
      };
      man.pose(pose);
      return pose;
    };
    return {
      work(t) {
        // Three jerks down, one easy way back.
        const down = t < 0.2 ? ease(t / 0.2) * 0.42 : t < 0.3 ? 0.42 : t < 0.48 ? lerp(0.42, 0.8, ease((t - 0.3) / 0.18)) : t < 0.55 ? 0.8 : t < 0.66 ? lerp(0.8, 1, (t - 0.55) / 0.11) : 1 - ease((t - 0.66) / 0.34);
        set(Math.max(0, down));
      },
      wave(much, sway) {
        man.pose(greet(set(0.35), much, sway, { turn, arm: "b" }));
      },
    };
  },
});
