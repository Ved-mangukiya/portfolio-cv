/**
 * The two small things at the other end of the torch's cable, on one sheet: the plug in ten pictures, from hanging straight down to
 * lying level, so the light on it stays where it is, and the bakelite wall socket with its brass way in on the left.
 */
const PLUGS = 10;
const D = Math.PI / 180;
/** Studio units across a picture of the plug and of the socket. */
const ACROSS = [1.7, 3];

export default {
  size: [300, 300],
  frames: PLUGS + 1,
  samples: 10,
  quality: 80,
  exposure: 1.15,
  name: "torch-parts",
  sheet: { cols: 4 },
  build({ THREE, scene, camera, softbox, sky, reflections, stuff, mesh, catcher }) {
    camera.fov = 14;
    softbox({ from: [-7, 10, 9], radius: 2.4, power: 3.8, colour: 0xffecd2, reach: 2, map: 512 });
    sky({ power: 1.4, reach: 2, map: 512, spread: 0.72 }); // never low over the wall: the socket would throw long hard shadows on it
    reflections(
      [
        { at: [-7, 8, 7], size: [8, 6], power: 7, colour: 0xffead0 },
        { at: [9, 2, 5], size: [2, 10], power: 4.2, colour: 0xd4e2ff },
        { at: [0, -9, 4], size: [16, 5], power: 0.5, colour: 0xc9a57a },
        { at: [-1, 3, 14], size: [10, 6], power: 0.8, colour: 0xfff4e6 },
        { at: [4, 12, -3], size: [9, 3], power: 3, colour: 0xffffff },
      ],
      { ground: 0x14110e, level: 1.28 }
    );
    const brass = stuff.brass();
    const bakelite = new THREE.MeshPhysicalMaterial({ color: 0x2c1a12, roughness: 0.31, clearcoat: 0.6, clearcoatRoughness: 0.17 });

    const plug = new THREE.Group();
    const socket = new THREE.Group();
    scene.add(plug, socket);

    /* The plug: [x along it, radius] */
    const lathe = (points, material) => {
      const shape = new THREE.LatheGeometry(points.map(([x, r]) => new THREE.Vector2(r, x)), 72);
      shape.rotateZ(-Math.PI / 2);
      return mesh(shape, material, plug);
    };
    lathe([[-0.64, 0.05], [-0.6, 0.066], [-0.57, 0.055], [-0.54, 0.074], [-0.51, 0.062], [-0.48, 0.084], [-0.44, 0.09]], stuff.rubber());
    const grip = [[-0.46, 0], [-0.46, 0.11], [-0.43, 0.15]];
    for (let i = 0; i < 6; i += 1) grip.push([-0.4 + i * 0.07, 0.172], [-0.385 + i * 0.07, 0.156], [-0.35 + i * 0.07, 0.156], [-0.335 + i * 0.07, 0.172]);
    grip.push([0.06, 0.172], [0.08, 0.15]);
    lathe(grip, bakelite);
    lathe([[0.07, 0.15], [0.075, 0.186], [0.1, 0.192], [0.14, 0.192], [0.155, 0.178], [0.36, 0.178], [0.375, 0.166], [0.38, 0]], brass);
    for (const y of [-0.075, 0.075]) {
      const pin = mesh(new THREE.CapsuleGeometry(0.03, 0.22, 6, 20), brass, plug);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(0.49, y, 0.03);
    }

    /* The socket: [towards you, radius] */
    const turned = (points, material) => {
      const shape = new THREE.LatheGeometry(points.map(([z, r]) => new THREE.Vector2(r, z)), 96);
      shape.rotateX(Math.PI / 2);
      return mesh(shape, material, socket);
    };
    const wall = catcher({ size: 12, at: [0, 0, 0], tilt: 0, strength: 0.62 });
    turned([[0, 0.86], [0.05, 0.88], [0.09, 0.86], [0.1, 0.8]], brass);
    turned([[0.02, 0.78], [0.24, 0.76], [0.36, 0.7], [0.44, 0.58], [0.47, 0.42], [0.475, 0.001]], bakelite);
    turned([[0.468, 0.4], [0.492, 0.392], [0.492, 0.33], [0.468, 0.322]], brass);
    turned([[0.47, 0.2], [0.53, 0.19], [0.54, 0.15], [0.5, 0.135]], brass);
    const jewel = mesh(new THREE.SphereGeometry(0.145, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x6b1c10, roughness: 0.08, clearcoat: 1, emissive: 0x2a0803, emissiveIntensity: 0.6 }), socket);
    jewel.rotation.x = Math.PI / 2;
    jewel.position.z = 0.49;
    for (const side of [1, -1]) {
      const screw = mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 28), brass, socket);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(side * 0.425, side * 0.425, 0.44);
      const slot = mesh(new THREE.BoxGeometry(0.1, 0.016, 0.02), stuff.black(), socket);
      slot.rotation.z = 0.7 + side * 0.36;
      slot.position.set(side * 0.425, side * 0.425, 0.462);
    }
    // The way in: a brass collar that looks to the left.
    const collar = new THREE.Group();
    socket.add(collar);
    collar.position.set(0, 0, 0.27);
    collar.rotation.z = Math.PI / 2;
    const tube = (points, material) => mesh(new THREE.LatheGeometry(points.map(([y, r]) => new THREE.Vector2(r, y)), 72), material, collar);
    tube([[0.55, 0.23], [0.74, 0.23], [0.76, 0.26], [0.84, 0.26], [0.86, 0.23], [1.02, 0.23], [1.035, 0.262], [1.09, 0.262], [1.1, 0.24], [1.1, 0.19], [0.8, 0.185]], brass);
    tube([[0.82, 0.001], [0.82, 0.184]], new THREE.MeshBasicMaterial({ color: 0x050403 }));

    return (_, i) => {
      const last = i === PLUGS;
      plug.visible = !last;
      socket.visible = wall.visible = last;
      plug.rotation.z = -90 * D * (1 - i / (PLUGS - 1));
      camera.position.set(0, 0, ACROSS[last ? 1 : 0] / 2 / Math.tan(7 * D));
      camera.updateProjectionMatrix();
    };
  },
};
