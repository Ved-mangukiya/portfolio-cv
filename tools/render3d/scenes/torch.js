/** The torch of the screening room: black knurled barrel, brass bezel and slide switch, hung by a ring at its balance point. */
import { ACROSS, FRAMES, PICTURE, poseOf } from "../../../src/components/acts/screening/torchPath.js";

const D = Math.PI / 180;

export default {
  size: [PICTURE, PICTURE],
  frames: FRAMES,
  samples: 11,
  quality: 74,
  exposure: 1.12,
  build({ THREE, scene, camera, softbox, sky, reflections, stuff, mesh, RoundedBoxGeometry }) {
    camera.fov = 14;
    camera.position.set(0, 0, ACROSS / 2 / Math.tan(7 * D));
    camera.updateProjectionMatrix();
    // The house light, with smaller shadow maps: the torch is small in its picture.
    softbox({ from: [-7, 10, 9], radius: 2.4, power: 3.9, colour: 0xffecd2, reach: 3, map: 512 });
    sky({ power: 1.5, reach: 3, map: 512 });
    reflections(
      [
        { at: [-7, 8, 7], size: [8, 6], power: 7, colour: 0xffead0 },
        { at: [9, 2, 5], size: [2, 10], power: 4.2, colour: 0xd4e2ff },
        { at: [0, -9, 4], size: [16, 5], power: 0.5, colour: 0xc9a57a },
        { at: [-1, 3, 14], size: [10, 6], power: 0.8, colour: 0xfff4e6 },
        { at: [4, 12, -3], size: [9, 3], power: 3, colour: 0xffffff },
      ],
      { ground: 0x14110e, level: 1.3 }
    );

    const brass = stuff.brass();
    const worn = stuff.brass({ roughness: 0.38, color: 0xd3a866 });
    const black = stuff.black({ color: 0x232326, roughness: 0.36 });
    const knurled = stuff.black({ color: 0x29292c, roughness: 0.44, metalness: 0.7 });
    const rubber = stuff.rubber({ color: 0x1a1a1b });

    // It hangs by the ring: everything turns about it. The hook above belongs to the cable and stays upright.
    const twist = new THREE.Group();
    const tilt = new THREE.Group();
    const roll = new THREE.Group();
    scene.add(twist);
    twist.add(tilt);
    tilt.add(roll);
    const AXIS = -0.5; // the barrel lies this far under the ring
    roll.position.y = AXIS;

    /** Turned on a lathe: [x along the barrel, radius] */
    const lathe = (points, material, parent = roll, round = 128) => {
      const shape = new THREE.LatheGeometry(points.map(([x, r]) => new THREE.Vector2(r, x)), round);
      shape.rotateZ(-Math.PI / 2);
      return mesh(shape, material, parent);
    };
    /** A sleeve whose surface is cut into small pyramids. */
    const knurl = (x0, x1, r, material, pitch, depth, cross = true) => {
      const around = Math.round((2 * Math.PI * r) / pitch);
      const along = Math.max(1, Math.round((x1 - x0) / pitch));
      const shape = new THREE.CylinderGeometry(r, r, x1 - x0, around * 6, along * 6, true);
      const at = shape.attributes.position;
      for (let i = 0; i < at.count; i += 1) {
        const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)];
        const u = (Math.atan2(z, x) / (2 * Math.PI)) * around;
        const v = ((y + (x1 - x0) / 2) / (x1 - x0)) * along;
        const tooth = (q) => Math.abs(((q % 1) + 1.5) % 1 - 0.5) * 2;
        const high = cross ? Math.min(tooth(u + v), tooth(u - v)) : tooth(u);
        const edge = Math.min(1, Math.min(v, along - v) * 1.6);
        const k = 1 + ((Math.min(0.72, high) * depth) / r) * edge;
        at.setXYZ(i, x * k, y, z * k);
      }
      shape.computeVertexNormals();
      shape.rotateZ(-Math.PI / 2);
      shape.translate((x0 + x1) / 2, 0, 0);
      return mesh(shape, material, roll);
    };

    // Tail: rubber sleeve on the cable, cap, brass ring.
    lathe([[-2.55, 0.066], [-2.5, 0.082], [-2.46, 0.07], [-2.42, 0.092], [-2.38, 0.078], [-2.34, 0.104], [-2.3, 0.088], [-2.26, 0.118], [-2.2, 0.1], [-2.16, 0.15], [-2.06, 0.16]], rubber);
    lathe([[-2.1, 0], [-2.1, 0.27], [-2.06, 0.315], [-2.0, 0.33], [-1.78, 0.33], [-1.76, 0.31]], black);
    lathe([[-1.77, 0.3], [-1.765, 0.362], [-1.75, 0.372], [-1.69, 0.372], [-1.675, 0.362], [-1.67, 0.3]], brass);
    // Barrel
    lathe([[-1.68, 0.335], [0.92, 0.335], [0.98, 0.35], [1.02, 0.36]], black);
    knurl(-1.6, -0.24, 0.338, knurled, 0.082, 0.03);
    knurl(0.94 - 0.2, 0.94, 0.338, knurled, 0.082, 0.026);
    // Saddle and ring at the balance point
    lathe([[-0.13, 0.33], [-0.125, 0.366], [-0.11, 0.374], [0.11, 0.374], [0.125, 0.366], [0.13, 0.33]], brass);
    const eye = new THREE.Group();
    eye.position.y = AXIS;
    tilt.add(eye);
    mesh(new THREE.CylinderGeometry(0.052, 0.07, 0.1, 32), brass, eye).position.y = 0.4;
    mesh(new THREE.TorusGeometry(0.1, 0.03, 24, 64), brass, eye).position.y = 0.52;
    // Slide switch, on the side that looks at you once it hangs still
    const plate = new THREE.Group();
    roll.add(plate);
    plate.rotation.x = 38 * D;
    mesh(new RoundedBoxGeometry(0.46, 0.2, 0.05, 4, 0.022), worn, plate).position.set(0.47, 0, 0.332);
    mesh(new RoundedBoxGeometry(0.3, 0.075, 0.03, 3, 0.014), rubber, plate).position.set(0.47, 0, 0.352);
    const slide = mesh(new RoundedBoxGeometry(0.12, 0.11, 0.09, 4, 0.02), black, plate);
    slide.position.set(0.55, 0, 0.378);
    for (const x of [-0.035, 0, 0.035]) mesh(new THREE.BoxGeometry(0.012, 0.1, 0.012), worn, plate).position.set(0.55 + x, 0, 0.425);
    for (const x of [0.275, 0.665]) mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.014, 20), brass, plate).position.set(x, 0, 0.36);
    // Head: brass line, flared cone with cooling grooves, fluted bezel
    lathe([[1.0, 0.33], [1.005, 0.376], [1.02, 0.384], [1.06, 0.384], [1.075, 0.376], [1.08, 0.33]], brass);
    const cone = [[1.08, 0.37]];
    for (let i = 0; i < 4; i += 1) {
      const x = 1.14 + i * 0.13;
      const r = 0.385 + i * 0.044;
      cone.push([x, r], [x + 0.012, r - 0.026], [x + 0.034, r - 0.02], [x + 0.046, r + 0.02]);
    }
    cone.push([1.68, 0.585], [1.72, 0.6]);
    lathe(cone, black);
    lathe([[1.715, 0.56], [1.72, 0.628], [1.735, 0.642], [1.765, 0.642], [1.78, 0.63]], brass);
    knurl(1.775, 1.965, 0.622, brass, 0.098, 0.034, false);
    lathe([[1.96, 0.63], [1.975, 0.642], [2.01, 0.642], [2.035, 0.625], [2.04, 0.565], [2.0, 0.548], [1.95, 0.545]], brass);
    // Reflector, bulb, glass
    const mirror = new THREE.MeshPhysicalMaterial({ color: 0xe9ecef, metalness: 1, roughness: 0.12, side: THREE.DoubleSide });
    lathe(Array.from({ length: 24 }, (_, i) => { const r = 0.09 + (i / 23) * 0.455; return [1.48 + r * r * 1.6, r]; }), mirror);
    mesh(new THREE.SphereGeometry(0.062, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0xfff3dc, emissive: 0xffd9a0, emissiveIntensity: 0.35, roughness: 0.2 }), roll).position.x = 1.64;
    const pane = new THREE.SphereGeometry(1.5, 64, 24, 0, Math.PI * 2, 0, Math.asin(0.55 / 1.5));
    pane.rotateZ(-Math.PI / 2);
    pane.translate(2.02 - Math.sqrt(1.5 ** 2 - 0.55 ** 2), 0, 0);
    const glass = mesh(pane, new THREE.MeshPhysicalMaterial({ color: 0xdfe9ee, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6 }), roll);
    glass.castShadow = false;

    // The hook the cable ends in. It never turns with the torch, only with the cable.
    const hook = new THREE.Group();
    twist.add(hook);
    const bow = new THREE.TorusGeometry(0.085, 0.024, 20, 48, Math.PI * 1.55);
    bow.rotateZ(Math.PI * 1.02);
    mesh(bow, brass, hook).position.y = 0.065;
    mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.2, 32), brass, hook).position.y = 0.26;
    mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.02, 32), worn, hook).position.y = 0.365;

    return (_, i) => {
      const pose = poseOf(i);
      twist.rotation.y = -pose.yaw * D;
      tilt.rotation.z = -pose.turn * D;
      roll.rotation.x = pose.roll * D;
    };
  },
};
