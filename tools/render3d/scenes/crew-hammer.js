import { crew, ease, greet, lerp } from "./crew.js";

const turn = 1.0;

/** Drives a brass pin into whatever he stands on. */
export default crew("hammer", {
  turn,
  look: { cloth: 0x40505f, shirt: 0xc9503c, hat: 0xf0b63a, skin: "a", lip: true, pouch: true },
  setup({ THREE, mesh, stuff, RoundedBoxGeometry }, man) {
    const { brass, steel } = stuff;
    const wood = new THREE.MeshStandardMaterial({ color: 0xc08a52, roughness: 0.55 });
    const pin = mesh(new THREE.CylinderGeometry(0.034, 0.03, 0.72, 24), brass(), man);
    const cap = mesh(new THREE.CylinderGeometry(0.07, 0.066, 0.05, 28), brass(), man);
    const hammer = new THREE.Group();
    man.add(hammer);
    mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.46, 16), wood, hammer).position.y = 0.17;
    const iron = mesh(new RoundedBoxGeometry(0.095, 0.1, 0.25, 4, 0.025), steel({ color: 0x8b9097, roughness: 0.36 }), hammer);
    iron.position.y = 0.4;
    const base = {
      feet: { a: [-0.13, 0, -0.1, -0.35], b: [0.13, 0, 0.12, 0.1] },
      elbows: { a: [-0.9, -0.3, -0.6] },
    };
    const set = (lift, low, sink) => {
      const top = 0.7 - sink;
      pin.position.set(0.02, top - 0.36, 0.53);
      cap.position.set(0.02, top + 0.01, 0.53);
      const hands = {
        a: [lerp(-0.1, -0.25, lift), lerp(0.84, 1.52, lift), lerp(0.18, -0.06, lift)],
        b: [0.05, 0.62 - sink, 0.45],
      };
      const pose = { ...base, hip: [0, lerp(0.75, 0.8, lift) - low * 0.02, 0], lean: [lerp(0.3, -0.06, lift), lerp(0.14, -0.24, lift), 0], look: [lerp(0.2, 0.34, lift), 0.1, 0], hands };
      const at = man.pose(pose);
      hammer.position.copy(at.a);
      // The handle swings from "over the shoulder" to "flat on the pin".
      hammer.rotation.set(lerp(1.64, -0.75, lift), 0, 0);
      return pose;
    };
    return {
      work(t) {
        if (t < 0.5) set(ease(t / 0.5), 0, 0);
        else if (t < 0.67) set([1, 0.62, 0][Math.round((t - 0.5) * 12)] ?? 0, 0, 0);
        else set([0, 0.09, 0.04, 0][Math.round((t - 0.667) * 12)] ?? 0, 1, 0.02);
      },
      wave(much, sway) {
        const pose = set(0.02, 0, 0);
        const at = man.pose(greet({ ...pose, hands: { ...pose.hands, a: [-0.27, 0.8, 0.12] } }, much, sway, { turn, arm: "b" }));
        hammer.position.copy(at.a);
        hammer.rotation.set(2.75, 0, 0);
      },
    };
  },
});
