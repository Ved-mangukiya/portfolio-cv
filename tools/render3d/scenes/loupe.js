/**
 * The front element of the hero lens, taken out and given a handle: the loupe that travels through the whole site.
 * A grid of YAWS by PITCHES, so the page can turn it in both directions. The roll is left to the page.
 * The middle of the glass sits at EYE of a cell. src/components/stage/Signature.jsx knows the same numbers.
 */
const YAWS = 11; // −60° to 60°
const PITCHES = 5; // −30° to 30°
const SIZE = [300, 330];
const VIEW = 4.72; // scene units from top to bottom
const EYE = 101.4 / 330;

export default {
  size: SIZE,
  frames: YAWS * PITCHES,
  samples: 9,
  quality: 80,
  exposure: 1.12,
  sheet: { cols: YAWS },
  build({ THREE, scene, camera, house, stuff, texture, mesh, RoundedBoxGeometry }) {
    const far = 17;
    camera.fov = (2 * Math.atan(VIEW / 2 / far) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    camera.position.set(0, -(0.5 - EYE) * VIEW, far);
    house({ reach: 3.4, power: 3.5, fill: 1.3, level: 1.2 });
    // At this size half the detail in the shadows is plenty, and it takes half the time.
    scene.traverse((light) => light.isDirectionalLight && light.shadow.mapSize.set(512, 512));

    const prop = new THREE.Group();
    scene.add(prop);
    const brass = stuff.brass({ roughness: 0.24 });
    const worn = stuff.brass({ color: 0xd9ac68, roughness: 0.36 });
    const black = stuff.black({ color: 0x17161a, roughness: 0.34 });
    const lacquer = stuff.black({ color: 0x0d0c0e, metalness: 0.05, roughness: 0.24, clearcoat: 0.9, clearcoatRoughness: 0.12 });

    // Turned on a lathe: every facet is its own ring, so the edges between them stay crisp.
    const turned = (points, material, { along = "z", parent = prop, round = 192 } = {}) => {
      for (let i = 0; i < points.length - 1; i += 1) {
        const facet = new THREE.LatheGeometry([points[i], points[i + 1]].map(([r, h]) => new THREE.Vector2(r, h)), round);
        if (along === "z") facet.rotateX(Math.PI / 2);
        const part = mesh(facet, material, parent);
        part.material.side = THREE.DoubleSide;
      }
    };
    const arc = (cx, cy, r, from, to, n = 8) => Array.from({ length: n + 1 }, (_, i) => {
      const a = from + ((to - from) * i) / n;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    });
    const both = (points, material) => {
      turned(points, material);
      turned(points.map(([r, z]) => [r, -z]), material);
    };

    // The rim: a rounded brass shoulder, a step down to the scale, and a black ring that holds the glass.
    both([[1.195, 0.165], [1.2, 0.2], ...arc(1.262, 0.142, 0.075, Math.PI * 0.72, 0.12, 9), [1.35, 0.112]], brass);
    both([[1.35, 0.112], [1.322, 0.098], [1.322, 0.088]], worn);
    both([[1.085, 0.158], [1.195, 0.165]], black);
    both([[1.085, 0.158], [1.062, 0.135], [1.012, 0.045], [1.0, 0]], black);

    // Knurling, so that it can be held between two fingers.
    const teeth = 108;
    const grip = new THREE.CylinderGeometry(1.35, 1.35, 0.176, teeth * 4, 1, true);
    const at = grip.attributes.position;
    for (let i = 0; i < at.count; i += 1) {
      const angle = Math.atan2(at.getZ(i), at.getX(i));
      const tooth = Math.abs((((angle / (Math.PI * 2)) * teeth + teeth) % 1) - 0.5) * 2;
      const r = 1.33 + 0.036 * Math.min(1, tooth * 1.5);
      at.setXYZ(i, Math.cos(angle) * r, at.getY(i), Math.sin(angle) * r);
    }
    const cut = grip.toNonIndexed();
    cut.computeVertexNormals();
    cut.rotateX(Math.PI / 2);
    mesh(cut, worn, prop);

    // The scale: a fine line for every degree and a half, a longer one with a number now and then.
    const scale = texture(1400, 1400, (c, w) => {
      const mid = w / 2;
      const unit = mid / 1.2;
      c.fillStyle = "#121114";
      c.fillRect(0, 0, w, w);
      c.translate(mid, mid);
      c.strokeStyle = "#efe6d2";
      c.fillStyle = "#efe6d2";
      for (let i = 0; i < 160; i += 1) {
        c.save();
        c.rotate((i / 160) * Math.PI * 2);
        const long = i % 10 === 0;
        c.lineWidth = long ? 7 : 4;
        c.beginPath();
        c.moveTo(0, -unit * 1.185);
        c.lineTo(0, -unit * (long ? 1.135 : i % 5 ? 1.162 : 1.148));
        c.stroke();
        if (i % 20 === 10) {
          c.font = "700 44px Archivo";
          c.textAlign = "center";
          c.fillText(String(((i - 10) / 20 + 1) * 5), 0, -unit * 1.098);
        }
        c.restore();
      }
      // One red mark, as on every lens.
      c.fillStyle = "#e0725f";
      c.beginPath();
      c.arc(0, -unit * 1.15, 17, 0, 7);
      c.fill();
    });
    for (const side of [1, -1]) {
      const face = new THREE.RingGeometry(1.087, 1.194, 192, 1);
      const spot = face.attributes.position;
      const uv = face.attributes.uv;
      for (let i = 0; i < spot.count; i += 1) uv.setXY(i, 0.5 + spot.getX(i) / 2.4, 0.5 + spot.getY(i) / 2.4);
      const plate = mesh(face, stuff.black({ color: 0xffffff, map: scale, metalness: 0.1, roughness: 0.5 }), prop);
      if (side < 0) plate.rotation.y = Math.PI;
      plate.position.z = side * 0.168;
    }

    // Glass. It shows what it reflects and hardly anything else: the shine decides how much of the page it covers.
    const bulge = (curve, deep) => {
      const points = Array.from({ length: 33 }, (_, i) => {
        const r = (1 - i / 32) * 1.015; // from the edge inwards, so the outside is the front
        return new THREE.Vector2(r, Math.sqrt(curve * curve - r * r) - Math.sqrt(curve * curve - 1.015 * 1.015) + deep);
      });
      return new THREE.LatheGeometry(points, 128).rotateX(Math.PI / 2);
    };
    const glass = (order, tint, coat) => {
      const m = new THREE.MeshPhysicalMaterial({
        color: 0x000000, metalness: 0, roughness: 0.035, ior: 1.62, transparent: true, depthWrite: false,
        envMapIntensity: 1.7,
      });
      m.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSpot;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSpot = position;");
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vSpot;")
          .replace(
            "#include <opaque_fragment>",
            `float reach = length(vSpot.xy) / 1.015;
             // The edge of a thick lens bends the light so far that it only shows its own dark mount, then one bright line.
             float mount = smoothstep(.8, .985, reach) * ${tint.toFixed(2)};
             float line = smoothstep(.9, .935, reach) * (1. - smoothstep(.935, .965, reach));
             float up = dot(normalize(vSpot.xy + 1e-4), normalize(vec2(.62, -.78)));
             // The soft boxes, in the colour of the coating. Not the lamps themselves: they would be a swarm of dots.
             vec3 light = reflectedLight.indirectSpecular * vec3(${coat.join(", ")}) + vec3(1., .84, .58) * line * (.1 + .5 * smoothstep(.1, 1., up)) * ${tint.toFixed(2)};
             float shine = max(light.r, max(light.g, light.b));
             float cover = clamp(max(shine, .0) + mount * .72 + .035 * ${tint.toFixed(2)}, 0., 1.);
             gl_FragColor = vec4((light + vec3(.022, .017, .012) * mount) / max(cover, .002), cover);`
          );
      };
      m.customProgramCacheKey = () => `glass${tint}`;
      return { m, order };
    };
    const front = glass(3, 1, [1.05, 0.86, 1.5]);
    const back = glass(2, 0.35, [0.62, 1.5, 0.95]);
    const near = new THREE.Mesh(bulge(1.95, 0.02), front.m);
    const distant = new THREE.Mesh(bulge(1.95, 0.02).rotateY(Math.PI), back.m);
    back.m.side = THREE.DoubleSide;
    near.renderOrder = front.order;
    distant.renderOrder = back.order;
    prop.add(distant, near);

    // The hinge: a lug on the rim, a pin with a screw head on each side, the fork of the handle.
    const lug = mesh(new RoundedBoxGeometry(0.3, 0.34, 0.2, 4, 0.05), brass, prop);
    lug.position.y = -1.44;
    const pin = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.5, 32), worn, prop);
    pin.rotation.z = Math.PI / 2;
    pin.position.y = -1.5;
    for (const side of [-1, 1]) {
      const cheek = mesh(new RoundedBoxGeometry(0.075, 0.36, 0.24, 4, 0.034), brass, prop);
      cheek.position.set(side * 0.19, -1.55, 0);
      const head = mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 32), worn, prop);
      head.rotation.z = Math.PI / 2;
      head.position.set(side * 0.255, -1.5, 0);
    }

    // The handle: a brass collar, black lacquer with a waist, two brass beads and a domed end.
    const handle = new THREE.Group();
    handle.position.y = -1.66;
    prop.add(handle);
    const y = { along: "y", parent: handle, round: 72 };
    turned([[0, 0.03], [0.2, 0.03], [0.225, 0], [0.225, -0.05], [0.165, -0.075], [0.165, -0.11], ...arc(0.165, -0.145, 0.034, Math.PI / 2, -Math.PI / 2, 8), [0.15, -0.2]], brass, y);
    const body = [];
    for (let i = 0; i <= 26; i += 1) {
      const t = i / 26;
      body.push([0.145 + 0.075 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.9 - 0.018 * t, -0.2 - t * 0.98]);
    }
    const wood = new THREE.LatheGeometry(body.map(([r, h]) => new THREE.Vector2(r, h)), 72);
    mesh(wood, lacquer, handle).material.side = THREE.DoubleSide;
    turned([[0.13, -1.175], ...arc(0.135, -1.215, 0.036, Math.PI / 2, -Math.PI / 2, 8), [0.15, -1.255], [0.17, -1.27], ...arc(0, -1.27, 0.172, 0, -Math.PI / 2, 12)], brass, y);

    return (_, i) => {
      const yaw = -60 + (i % YAWS) * 12;
      const pitch = -30 + Math.floor(i / YAWS) * 15;
      prop.rotation.set((pitch * Math.PI) / 180, (yaw * Math.PI) / 180, 0, "XYZ");
    };
  },
};
