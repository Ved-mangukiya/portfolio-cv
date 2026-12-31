/**
 * The miniature workers: painted figures out of a model railway, 1:87, each with one tool and one job.
 *
 * Not a scene itself. crew-paint.js and its neighbours call crew() with a job. A sheet holds twelve frames of work in a
 * loop, four of looking up and waving, and, for the ones who walk to their place, eight of a walk.
 * One unit is a metre of the small world and UNIT pixels of the sheet. The ground lies GROUND pixels above the lower edge.
 */
export const UNIT = 88;
const GROUND = 22;

export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
export const turnOf = (t) => Math.sin(t * Math.PI * 2);
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

const SKIN = { a: 0xb87b52, b: 0x9a6340, c: 0xc68e66 };

/** A body whose hands and feet are told where to be. Knees and elbows follow. It faces the camera; `man.rotation.y` turns it. */
export function figure({ THREE, scene, mesh, RoundedBoxGeometry }, look) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const paint = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.46, ...o });
  const M = {
    cloth: paint(look.cloth),
    shirt: paint(look.shirt),
    skin: paint(SKIN[look.skin || "a"], { roughness: 0.55 }),
    boot: paint(0x3b2718, { roughness: 0.5 }),
    sole: paint(0x17120e),
    hair: paint(look.hair ?? 0x1b1410, { roughness: 0.7 }),
    hat: paint(look.hat, { roughness: 0.26 }),
    belt: paint(0x5a3a20),
    brass: new THREE.MeshStandardMaterial({ color: 0xe0b878, metalness: 1, roughness: 0.3 }),
  };
  const man = new THREE.Group();
  scene.add(man);
  const add = (shape, stuff, parent = man) => mesh(shape, stuff, parent);
  const ball = (r) => new THREE.SphereGeometry(r, 18, 12);
  /** A limb: thicker at one end, round at both. */
  const bone = (r0, r1, long) => {
    const line = [];
    for (let i = 0; i <= 4; i += 1) line.push(new THREE.Vector2(Math.cos((i / 4 - 1) * Math.PI * 0.5) * r0, -long / 2 + Math.sin((i / 4 - 1) * Math.PI * 0.5) * r0));
    for (let i = 0; i <= 4; i += 1) line.push(new THREE.Vector2(Math.max(0.0001, Math.cos((i / 4) * Math.PI * 0.5) * r1), long / 2 + Math.sin((i / 4) * Math.PI * 0.5) * r1));
    return new THREE.LatheGeometry(line, 14);
  };

  /* ---- trunk ---- */
  const trunk = new THREE.Group();
  man.add(trunk);
  const turned = (line, stuff, deep = 0.76) => {
    const curve = new THREE.SplineCurve(line.map(([r, y]) => new THREE.Vector2(r, y)));
    const part = add(new THREE.LatheGeometry(curve.getPoints(20), 26), stuff, trunk);
    part.scale.z = deep;
    return part;
  };
  turned([[0.002, -0.135], [0.105, -0.12], [0.158, -0.04], [0.168, 0.05], [0.163, 0.15], [0.165, 0.225], [0.15, 0.245]], M.cloth);
  turned([[0.148, 0.2], [0.162, 0.27], [0.18, 0.36], [0.178, 0.435], [0.138, 0.505], [0.074, 0.54], [0.062, 0.6], [0.002, 0.61]], M.shirt);
  const belt = add(new THREE.TorusGeometry(0.163, 0.017, 12, 48), M.belt, trunk);
  belt.rotation.x = Math.PI / 2;
  belt.scale.y = 0.79;
  belt.position.y = 0.205;
  if (look.bib !== false) {
    const bib = add(new RoundedBoxGeometry(0.2, 0.21, 0.05, 4, 0.02), M.cloth, trunk);
    bib.position.set(0, 0.32, 0.113);
    bib.rotation.x = -0.06;
    const pocket = add(new RoundedBoxGeometry(0.1, 0.075, 0.03, 3, 0.012), M.cloth, trunk);
    pocket.position.set(0, 0.32, 0.135);
    for (const s of [-1, 1]) {
      const strap = new THREE.CatmullRomCurve3([V(s * 0.085, 0.41, 0.136), V(s * 0.108, 0.5, 0.06), V(s * 0.1, 0.5, -0.045), V(s * 0.062, 0.38, -0.137), V(s * -0.01, 0.22, -0.136)]);
      add(new THREE.TubeGeometry(strap, 30, 0.02, 8), M.cloth, trunk);
      const button = add(ball(0.017), M.brass, trunk);
      button.position.set(s * 0.082, 0.4, 0.146);
    }
  }
  if (look.pouch) {
    const pouch = add(new RoundedBoxGeometry(0.06, 0.13, 0.11, 3, 0.02), M.belt, trunk);
    pouch.position.set(-0.175, 0.13, 0.01);
  }

  /* ---- head ---- */
  const head = new THREE.Group();
  head.position.set(0, 0.745, 0.012);
  trunk.add(head);
  const skull = add(ball(0.152), M.skin, head);
  skull.scale.set(0.93, 1.06, 0.99);
  add(ball(0.03), M.skin, head).position.set(0, -0.02, 0.15);
  for (const s of [-1, 1]) {
    add(ball(0.034), M.skin, head).position.set(s * 0.14, -0.012, 0);
    add(ball(0.0135), M.sole, head).position.set(s * 0.053, 0.022, 0.139);
  }
  const hair = add(new THREE.SphereGeometry(0.158, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.6), M.hair, head);
  hair.rotation.x = -0.62;
  if (look.beard) {
    const beard = add(new THREE.SphereGeometry(0.152, 32, 20, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4), M.hair, head);
    beard.position.set(0, -0.012, 0.012);
  }
  if (look.lip) {
    const lip = add(new THREE.CapsuleGeometry(0.014, 0.07, 6, 12), M.hair, head);
    lip.rotation.z = Math.PI / 2;
    lip.position.set(0, -0.056, 0.143);
  }
  if (look.cap) {
    const dome = add(new THREE.SphereGeometry(0.166, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.47), M.hat, head);
    dome.position.y = 0.032;
    dome.scale.y = 0.86;
    const peak = add(new THREE.CylinderGeometry(0.115, 0.125, 0.014, 32, 1, false, -Math.PI / 2, Math.PI), M.hat, head);
    peak.position.set(0, 0.045, 0.115);
    peak.rotation.x = 0.16;
    add(ball(0.016), M.hat, head).position.set(0, 0.176, 0);
  } else {
    const line = [[0.171, -0.006], [0.17, 0.004], [0.158, 0.05], [0.12, 0.112], [0.06, 0.147], [0.002, 0.152]].map(([r, y]) => new THREE.Vector2(r, y));
    const dome = add(new THREE.LatheGeometry(new THREE.SplineCurve(line).getPoints(30), 40), M.hat, head);
    dome.position.y = 0.05;
    dome.scale.z = 1.07;
    const brim = add(new THREE.CylinderGeometry(0.196, 0.2, 0.014, 44), M.hat, head);
    brim.position.set(0, 0.044, 0.016);
    brim.scale.set(0.96, 1, 1.12);
    const ridge = add(new THREE.TorusGeometry(0.158, 0.017, 10, 40, Math.PI), M.hat, head);
    ridge.rotation.y = Math.PI / 2;
    ridge.position.y = 0.05;
    ridge.scale.set(1.06, 0.98, 1.5);
  }

  /* ---- limbs ---- */
  const UPPER = 0.255;
  const FORE = 0.24;
  const THIGH = 0.37;
  const SHIN = 0.355;
  const ANKLE = 0.1;
  const limbs = {};
  for (const side of ["a", "b"]) {
    limbs[side] = {
      shoulder: add(ball(0.072), M.shirt),
      upper: add(bone(0.066, 0.055, UPPER), M.shirt),
      fore: add(bone(look.sleeves ? 0.056 : 0.048, look.sleeves ? 0.047 : 0.04, FORE), look.sleeves ? M.shirt : M.skin),
      hand: add(ball(0.055), M.skin),
      thigh: add(bone(0.098, 0.084, THIGH), M.cloth),
      shin: add(bone(0.084, 0.072, SHIN), M.cloth),
      boot: new THREE.Group(),
    };
    const { boot } = limbs[side];
    man.add(boot);
    add(new THREE.CylinderGeometry(0.066, 0.07, 0.1, 24), M.boot, boot).position.y = -0.01;
    const foot = add(new RoundedBoxGeometry(0.112, 0.086, 0.235, 5, 0.04), M.boot, boot);
    foot.position.set(0, -0.05, 0.045);
    const sole = add(new RoundedBoxGeometry(0.12, 0.026, 0.25, 3, 0.012), M.sole, boot);
    sole.position.set(0, -0.087, 0.046);
  }

  const up = V(0, 1, 0);
  const lay = (part, from, to) => {
    part.position.copy(from).lerp(to, 0.5);
    part.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
  };
  /** Two bones between two points, bent towards `pole`. */
  const bend = (from, to, one, two, pole) => {
    const way = to.clone().sub(from);
    const long = Math.min(way.length(), (one + two) * 0.998);
    way.normalize();
    const end = from.clone().addScaledVector(way, long);
    const along = (one * one - two * two + long * long) / (2 * long);
    const out = Math.sqrt(Math.max(0, one * one - along * along));
    const side = pole.clone().addScaledVector(way, -pole.dot(way)).normalize();
    return { mid: from.clone().addScaledVector(way, along).addScaledVector(side, out), end };
  };

  /**
   *   hip    where the pelvis is            lean   [forwards, twist, sideways]
   *   look   [down, to the side, tilt] of the head, on top of the lean
   *   feet   { a, b } = [x, y, z, turned out, heel up]        hands  { a, b } = [x, y, z]
   */
  man.pose = ({ hip = [0, 0.8, 0], lean = [0, 0, 0], look: gaze = [0, 0, 0], feet, hands, elbows = {}, knees = {} }) => {
    trunk.position.set(...hip);
    trunk.rotation.set(lean[0], lean[1], lean[2], "YXZ");
    trunk.updateMatrix();
    head.rotation.set(gaze[0], gaze[1], gaze[2], "YXZ");
    const at = {};
    for (const side of ["a", "b"]) {
      const s = side === "a" ? -1 : 1;
      const limb = limbs[side];
      const shoulder = V(s * 0.19, 0.44, 0).applyMatrix4(trunk.matrix);
      const arm = bend(shoulder, V(...hands[side]), UPPER, FORE, V(...(elbows[side] || [s * 0.7, -1, -0.5])));
      limb.shoulder.position.copy(shoulder);
      lay(limb.upper, shoulder, arm.mid);
      lay(limb.fore, arm.mid, arm.end);
      limb.hand.position.copy(arm.end);
      at[side] = arm.end;
      const [x, y, z, out = s * 0.18, heel = 0] = feet[side];
      const joint = V(s * 0.09, -0.03, 0).applyEuler(new THREE.Euler(0, lean[1] * 0.5, 0)).add(V(...hip));
      const ankle = V(x, y + ANKLE + Math.sin(heel) * 0.08, z);
      const leg = bend(joint, ankle, THIGH, SHIN, V(...(knees[side] || [s * 0.22, 0, 1])));
      lay(limb.thigh, joint, leg.mid);
      lay(limb.shin, leg.mid, leg.end);
      limb.boot.position.copy(leg.end);
      limb.boot.rotation.set(heel, out, 0, "YXZ");
    }
    return at;
  };
  man.materials = M;
  man.lay = lay;
  man.add2 = add;
  return man;
}

/** Feet of a walk at `t` of one double step: on the ground from front to back, then lifted to the front again. */
export const STEP = 0.24;
const footAt = (t) => {
  const p = ((t % 1) + 1) % 1;
  if (p < 0.5) return [lerp(STEP, -STEP, p * 2), 0, p < 0.08 ? -0.25 : p > 0.4 ? (p - 0.4) * 5 : 0];
  const u = (p - 0.5) * 2;
  return [lerp(-STEP, STEP, ease(u)), Math.sin(u * Math.PI) * 0.1, lerp(0.6, -0.25, u)];
};

/**
 *   turn    how far the figure is turned away from the camera, to the right for a positive number
 *   setup   (studio, man) => { work(t), walk?(t, pose), wave? }    poses the tool and the body for t from 0 to 1
 */
export function crew(job, { size = [200, 220], look, turn = 1.05, walks = 0, shift = 0, setup }) {
  return {
    name: `crew-${job}`,
    size,
    frames: walks ? 24 : 16,
    samples: 8,
    quality: 72,
    exposure: 1.22,
    sheet: { cols: 8 },
    build(studio) {
      const { THREE, camera, softbox, reflections, scene } = studio;
      const tall = size[1] / UNIT;
      const far = tall / 2 / Math.tan((6 * Math.PI) / 180);
      const aim = new THREE.Vector3(shift, tall / 2 - GROUND / UNIT, 0);
      camera.fov = 12;
      camera.position.set(shift, aim.y + Math.sin(0.16) * far, Math.cos(0.16) * far);
      camera.lookAt(aim);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      // The house light, stood a little higher: a shadow as long as the man would run out of his picture.
      softbox({ from: [-4.2, 13, 7.5], radius: 3.4, power: 4.2, colour: 0xffecd2, reach: 1.9, map: 384, bias: -0.002 });
      scene.add(new THREE.HemisphereLight(0xe8eefb, 0x8a7358, 1.5));
      reflections(
        [
          { at: [-7, 8, 7], size: [8, 6], power: 7, colour: 0xffead0 },
          { at: [9, 2, 5], size: [2, 10], power: 4.2, colour: 0xd4e2ff },
          { at: [0, -9, 4], size: [16, 5], power: 0.5, colour: 0xc9a57a },
          { at: [-1, 3, 14], size: [10, 6], power: 0.8, colour: 0xfff4e6 },
        ],
        { ground: 0x1a1612, level: 1.25 }
      );
      // Just enough ground for his own shadow.
      const ground = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.ShadowMaterial({ opacity: 0.5 }));
      ground.rotation.x = -Math.PI / 2;
      ground.position.z = -0.1;
      ground.receiveShadow = true;
      scene.add(ground);
      const man = figure(studio, look);
      const act = setup(studio, man);
      man.rotation.y = turn;
      return (_, i) => {
        man.rotation.y = turn;
        if (i < 12) return act.work(i / 12);
        if (i < 16) {
          // Work stops, he turns to whoever is looking and lifts an arm.
          const k = i - 12;
          const much = k === 0 ? 0.5 : 1;
          return act.wave ? act.wave(much, [0, -0.16, 0.16, 0][k]) : undefined;
        }
        const t = (i - 16) / 8;
        man.rotation.y = walks * 1.25;
        const [az, ay, ah] = footAt(t);
        const [bz, by, bh] = footAt(t + 0.5);
        return act.walk(t, {
          hip: [0, 0.79 + Math.abs(turnOf(t)) * 0.018, 0],
          lean: [0.09, turnOf(t + 0.25) * 0.12, 0],
          look: [-0.02, 0, 0],
          feet: { a: [-0.075, ay, az, -0.05, ah], b: [0.075, by, bz, 0.05, bh] },
          hands: { a: [-0.24, 0.84, -az * 0.95 + 0.04], b: [0.24, 0.84, -bz * 0.95 + 0.04] },
        });
      };
    },
  };
}

/** The pose for looking up: the free arm goes up on its own side of the picture, the head turns to the camera. */
export const greet = (base, much, sway, { turn, arm = "b", height = 1.72 }) => {
  const s = arm === "a" ? -1 : 1;
  const yaw = Math.max(-1.25, Math.min(1.25, -turn));
  // From the picture into his own right and forwards.
  const own = (x, y, z) => [x * Math.cos(turn) - z * Math.sin(turn), y, x * Math.sin(turn) + z * Math.cos(turn)];
  return {
    ...base,
    lean: mix(base.lean || [0, 0, 0], [0, yaw * 0.32, 0], much),
    look: mix(base.look || [0, 0, 0], [-0.04, yaw * 0.72, 0], much),
    hands: { ...base.hands, [arm]: mix(base.hands[arm], own(s * (0.42 + sway * 0.7), height + Math.abs(sway) * -0.12, 0.14), much) },
    elbows: { ...(base.elbows || {}), [arm]: own(s, -0.35, 0.1) },
  };
};

/** Where a point of the figure lies on the sheet, in pixels from the middle of the ground line, x to the right and y up. */
export const onSheet = ({ THREE, camera, W, H }, man, [x, y, z]) => {
  man.updateMatrixWorld(true);
  const p = new THREE.Vector3(x, y, z).applyMatrix4(man.matrixWorld).project(camera);
  return [Math.round((p.x * W) / 2), Math.round((p.y * H) / 2 + H / 2 - GROUND)];
};
