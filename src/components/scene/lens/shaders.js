import { BLADE, BLADES, RING_PER_STOP, STOPS } from "./optics";

/**
 * The studio. Five emissive cards in an otherwise black room, light from the top left like everywhere on
 * the site. Each card is worked out in the shader instead of a prefiltered environment map: a blurred
 * rectangle has an exact formula, so reflections stay sharp in the glass, can stretch along turned metal,
 * and nothing has to be baked when the page starts.
 * dir: from the lens to the card · size: half width and half height at 300 mm
 */
const CARDS = [
  { dir: [-0.5, 0.56, 0.66], size: [78, 60], colour: [7.4, 6.9, 6.2] },
  { dir: [0.8, 0.06, 0.6], size: [9, 112], colour: [3, 3.1, 3.4] },
  { dir: [-0.66, 0.7, 0.26], size: [130, 84], colour: [4.6, 4.35, 4] },
  { dir: [0.78, 0.3, -0.55], size: [26, 84], colour: [4.6, 4.8, 5.2] },
  { dir: [0.6, -0.72, 0.36], size: [110, 70], colour: [0.62, 0.66, 0.74] },
];
const f = (n) => (Number.isInteger(n) ? `${n}.` : n.toFixed(5));
const vec3 = (v) => `vec3(${v.map(f).join(",")})`;
const norm = (v) => v.map((x) => x / Math.hypot(...v));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const KEY = norm(CARDS[0].dir);
/** Radius of the front element, and of the rim that stands round it. */
export const GLASS = 26.2;
const RIM = 30.1;

const cards = CARDS.map(({ dir, size, colour }) => {
  const n = norm(dir);
  const u = norm(cross([0, 1, 0], n));
  const v = cross(n, u);
  return [vec3(n.map((x) => x * 300)), vec3(u.map((x) => x / size[0])), vec3(v.map((x) => x / size[1])), vec3(n), vec3(colour)].join(", ");
});

const COMMON = /* glsl */ `
#define TAU 6.2831853
#define WARM vec3(1., .56, .22)
float sq(float x) { return x * x; }
const vec3 KEY = ${vec3(KEY)};

/* Red: a number for every texel. Green: dust, ten texels to the millimetre. */
uniform sampler2D uWear;
float noise(vec2 p) { return texture2D(uWear, p / 512.).r; }
float dust(vec2 mm) { return texture2D(uWear, mm / 51.2).g; }

/* Film curve (ACES, fitted) and sRGB. */
vec3 develop(vec3 c) {
  c = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * c;
  c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081);
  c = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c;
  c = clamp(c, 0., 1.);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
}`;

const RIG = /* glsl */ `
/* What a surface at P sees of one card in direction R. The reflection is blurred by a lobe that may be wider along T
   than along B; a second one, larger by the factor wide, makes the haze round it. */
vec3 card(vec3 P, vec3 R, vec3 T, vec3 B, vec2 lobe, float wide, vec3 centre, vec3 u, vec3 v, vec3 n, vec3 light) {
  float d = dot(R, n);
  if (d < .02) return vec3(0.);
  vec3 q = centre - P;
  float t = dot(q, n) / max(d, .12);
  vec3 h = R * t - q;
  vec2 at = vec2(dot(h, u), dot(h, v));
  vec2 blur = 1.88 * t * vec2(length(lobe * vec2(dot(T, u), dot(B, u))), length(lobe * vec2(dot(T, v), dot(B, v))));
  vec2 s = .04 + blur, w = .04 + blur * wide;
  vec2 near = smoothstep(-s, s, at + 1.) - smoothstep(-s, s, at - 1.);
  vec2 haze = smoothstep(-w, w, at + 1.) - smoothstep(-w, w, at - 1.);
  return light * (near.x * near.y * .74 + haze.x * haze.y * .26) * smoothstep(.02, .3, d);
}
vec3 room(vec3 P, vec3 R, vec3 T, vec3 B, vec2 lobe, float wide) {
  vec3 c = vec3(.05, .052, .058) * (1.1 + R.y);
  ${cards.map((c) => `c += card(P, R, T, B, lobe, wide, ${c});`).join("\n  ")}
  return c;
}`;

/* Turned, knurled and engraved metal: everything that is not glass or a blade. */
export const metalVertex = /* glsl */ `
#define TAU 6.2831853
attribute vec4 aPoint;   /* radius, z, angle inside the wedge, millimetres along the profile */
attribute vec4 aFacing;  /* normal: outwards, forwards, clockwise · open sky 0…1 */
attribute vec3 aFace;    /* finish, ring, engraving row + position across it */
attribute vec3 aAcross;  /* for a bevel: the point on its other side (radius, z), and which side this is */
uniform float uStep;
uniform float uSpin[3];
uniform vec2 uHalf;      /* half the canvas, in pixels */
varying vec3 vP, vW, vN, vT;
varying vec4 vFace;
varying vec3 vRun;
void main() {
  float a = float(gl_InstanceID) * uStep + aPoint.z;
  float s = a - .5 * TAU + uSpin[int(aFace.y + .5)];
  vec3 out3 = vec3(sin(s), cos(s), 0.), cw = vec3(cos(s), -sin(s), 0.);
  vP = out3 * aPoint.x + vec3(0., 0., aPoint.y);
  vN = mat3(modelMatrix) * (out3 * aFacing.x + vec3(0., 0., aFacing.y) + cw * aFacing.z);
  vT = mat3(modelMatrix) * cw;
  vFace = vec4(aFace.x, aFacing.w, a / TAU, aFace.z);
  vRun = vec3(aPoint.w, aPoint.x, 1.);
  vec4 w = modelMatrix * vec4(vP, 1.);
  vW = w.xyz;
  mat4 lens = projectionMatrix * viewMatrix;
  gl_Position = lens * w;
  /* A bevel is often thinner than a pixel and would break up into dots. It is drawn at least 1.4 pixels wide,
     over the corner it breaks, and only as strongly as its real width allows. */
  if (aAcross.z != 0.) {
    vec4 other = lens * modelMatrix * vec4(out3 * aAcross.x + vec3(0., 0., aAcross.y), 1.), next = lens * modelMatrix * vec4(vP + cw, 1.);
    vec2 here = gl_Position.xy / gl_Position.w * uHalf;
    vec2 along = normalize(next.xy / next.w * uHalf - here), across = vec2(along.y, -along.x) * aAcross.z;
    float wide = dot(here - other.xy / other.w * uHalf, across), drawn = max(wide, 1.4);
    if (wide > 0.) { /* seen from the front */
      gl_Position.xy += across * (drawn - wide) * .5 / uHalf * gl_Position.w;
      vRun.z = wide / drawn;
    }
    gl_Position.z -= .002 * gl_Position.w;
  }
}`;

export const FINISH = { barrel: 0, satin: 1, scale: 2, name: 3, edge: 4, lip: 5, thread: 6, tube: 7, housing: 8, knurl: 9 };

/* reflectance, paint, roughness across the turning marks, roughness along them, marks per mm, depth of the marks */
const finishes = {
  barrel: [0.055, 0.016, 0.13, 0.08, 1.1, 0.2],
  satin: [0.055, 0.016, 0.12, 0.07, 5, 0.03],
  scale: [0.058, 0.015, 0.11, 0.06, 6, 0.03],
  name: [0.055, 0.014, 0.12, 0.05, 6, 0.05],
  edge: [0.11, 0.016, 0.07, 0.06, 0, 0],
  lip: [0.09, 0.014, 0.075, 0.05, 7, 0.03],
  thread: [0.055, 0.012, 0.1, 0.07, 1.6, 0.5],
  tube: [0.03, 0.01, 0.26, 0.24, 1.1, 0.5],
  housing: [0.05, 0.016, 0.15, 0.08, 5, 0.05],
  knurl: [0.07, 0.016, 0.12, 0.12, 0, 0],
};
const table = Object.entries(FINISH).sort((a, b) => a[1] - b[1]).map(([name]) => finishes[name]);

export const metalFragment = /* glsl */ `
${COMMON}
${RIG}
uniform sampler2D uInk;
uniform mat3 uOut;    /* lens to room */
uniform vec3 uKey;    /* key light as the lens sees it */
uniform float uGlow;  /* lamp light getting through the iris, 1 at f/1.4 */
varying vec3 vP, vW, vN, vT;
varying vec4 vFace;
varying vec3 vRun;    /* millimetres along the profile, radius, how much of a bevel's drawn width is real */
const vec3 A[10] = vec3[10](${table.map((m) => vec3(m.slice(0, 3))).join(", ")});
const vec3 B_[10] = vec3[10](${table.map((m) => vec3(m.slice(3))).join(", ")});

void main() {
  int kind = int(vFace.x + .5);
  vec3 m = A[kind], g = B_[kind];
  float u = vFace.z, sky = vFace.y, r = length(vP.xy);
  vec3 V = normalize(cameraPosition - vW), T = normalize(vT), N = normalize(vN);
  vec3 B = normalize(cross(N, T));
  float px = fwidth(vRun.x);

  /* Turning marks: drawn while they are wider than a pixel, otherwise only the roughness is left of them. */
  if (g.y > 0.) {
    float fine = 1. - smoothstep(.22, .6, px * g.y);
    N = normalize(N + B * g.z * fine * sin(vRun.x * g.y * TAU + noise(vec2(vRun.x * 1.7, 3.)) * 5.));
  }
  vec3 F0 = vec3(m.x), paint = vec3(m.y);
  /* Where the surface turns a lot within one pixel, that pixel sees a wide piece of the room. */
  vec2 lobe = vec2(g.x, min(m.z + .45 * length(fwidth(normalize(vN))), 1.));

  /* Engraving: paint sitting in a cut with soft shoulders. */
  if (vFace.w >= 0.) {
    vec2 at = vec2(u, vFace.w * .25), e = vec2(1. / 4096., 1. / 512.);
    float cut = texture2D(uInk, at).r;
    N = normalize(N + (T * (texture2D(uInk, at + vec2(e.x, 0.)).r - cut) + B * (texture2D(uInk, at + vec2(0., e.y)).r - cut)) * -.5);
    vec3 ink = vec3(.8, .75, .64);
    if (vFace.w < 1.) ink = vec3(.72, .44, .12);
    if (kind == 2 && vFace.w > 2. && abs(u - ${f(0.5 + ((STOPS.length - 1) * RING_PER_STOP) / (Math.PI * 2))}) < .014) ink = vec3(.86, .13, .07);
    paint = mix(paint, ink, cut);
    lobe = mix(lobe, vec2(.2), cut);
    /* The index is a strip of brass let into the ring. */
    if (vFace.w >= 1. && vFace.w < 2.) {
      float brass = 1. - smoothstep(.0011, .0011 + fwidth(u) * 1.2, abs(u - .5));
      F0 = mix(F0, vec3(.83, .6, .27), brass);
      paint = mix(paint, vec3(.0), brass);
      lobe = mix(lobe, vec2(.2, .1), brass);
    }
  }
  /* Two slots in the retaining ring, for the spanner that takes the glass out. */
  if (kind == 3) {
    float turn = abs(fract(u * 2.) - .5) * .5 * TAU * r;
    vec2 q = abs(vec2(turn, r - 27.3)) - vec2(1.25, .55);
    float slot = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .12;
    float inside = 1. - smoothstep(-px, px, slot);
    N = normalize(N + B * inside * .5);
    paint *= 1. - inside;
    F0 *= 1. - .82 * inside;
    F0 += .05 * exp(-abs(slot) * 14.);
  }
  /* Nine rivets, one on each blade's pivot. */
  if (kind == 8) {
    float a = (fract(u * ${f(BLADES)}) - .5) / ${f(BLADES)} * TAU;
    vec2 q = vec2(a * r, r - ${f(BLADE.pivot - 0.3)});
    float d = length(q), dome = 1. - smoothstep(.55, .55 + px, d);
    N = normalize(mix(N, normalize(N + (T * q.x + B * q.y) * 1.1), dome));
    F0 = mix(F0 * smoothstep(.5, .95, d), vec3(.78, .56, .26), dome);
    lobe = mix(lobe, vec2(.12), dome);
  }

  /* Light from the key that clears the front rim on its way in. */
  float lit = 1.;
  if (r < ${f(RIM - 0.1)} && vP.z < -.4) {
    float deep = -.3 - vP.z;
    float edge = length(vP.xy + uKey.xy / uKey.z * deep);
    lit = 1. - smoothstep(${f(RIM - 0.3)} - deep * .22, ${f(RIM + 0.1)} + deep * .22, edge);
  }
  /* The key is a card at a finite distance, so it falls away towards the far side. */
  float fall = mix(1.15, .5, smoothstep(-45., 45., dot(vP.xy, normalize(vec2(1., -1.)))));

  /* What years do: turning leaves streaks that run outwards, corners lose their black, dust settles on what faces up. */
  float streak = noise(vec2(u * 1024., vRun.y * .4)) * .5 + noise(vec2(u * 256., 7.3)) * .5;
  F0 *= .78 + .44 * streak;
  if (kind == 4 || kind == 5 || kind == 9) {
    float worn = smoothstep(.62, .95, noise(vec2(u * 170., vP.z * .7)) * .7 + noise(vec2(u * 1536., vP.z * 6.)) * .3);
    F0 = mix(F0, vec3(.42, .36, .27), worn * (kind == 9 ? .22 * smoothstep(43.9, 44.3, r) : .5));
  }
  if (kind != 7) paint += .2 * dust(vec2(u * TAU * 38., vRun.x + float(kind) * 13.));

  float nv = max(dot(N, V), .02);
  vec3 F = F0 + (1. - F0) * pow(1. - nv, 5.) * (1. - lobe.y) * .8;
  vec3 R = reflect(-V, N);
  vec3 c = room(vW, R, T, B, lobe * 2., 2.5) * F * mix(.25, 1., lit) * sky;

  /* The bare bulb in the middle of the softbox: one hard glint, on the front rim. Somewhere across a bevel the
     angle is always right, so only the place on the ring counts. */
  if (kind == 4 && abs(r - 30.8) < .4 && dot(KEY, uOut * vec3(vP.xy, 0.)) > 0.) c += vec3(15., 14.2, 12.8) * exp(-sq(dot(normalize(KEY + V), T) / .016));
  float nl = max(dot(N, KEY), 0.);
  c += paint * (nl * lit * fall * vec3(.58, .54, .48) + sky * vec3(.034, .034, .037) * (1. + N.y * .5));

  /* The lamp, seen by the walls inside. */
  if (kind == 7 || kind == 8) {
    float up = max(vP.z + 21.5, 0.);
    c += WARM * uGlow * (paint + F0 * .6) * (kind == 7 ? 2.6 / (1. + up * up * .06) : .25);
  }

  /* The far end of the barrel goes into the dark. */
  float gone = smoothstep(-101., -64., vP.z);
  c *= smoothstep(-96., -34., vP.z);
  gone *= vRun.z;
  gl_FragColor = vec4(develop(c) * gone, gone);
}`;

/* The blades. Real plates: each instance turns about its own pivot, and leans a little so that every blade
   lies on the next one all the way round. */
const G = BLADE;
export const bladeVertex = /* glsl */ `
#define TAU 6.2831853
attribute vec2 aBlade;   /* along the blade, across the blade */
uniform float uTurn;
varying vec2 vQ, vLight;
varying vec3 vW, vLean;
varying float vAt;
uniform vec3 uKey;
mat2 turn(float a) { return mat2(cos(a), -sin(a), sin(a), cos(a)); } /* clockwise, like the rings */
void main() {
  float place = (float(gl_InstanceID) + .25) / ${f(BLADES)} * TAU; /* lines up with the rivets */
  vec2 centre = ${f(G.pivot)} * vec2(1. - cos(uTurn), -sin(uTurn));
  float a = aBlade.x + uTurn;
  vQ = centre + (${f(G.arc)} + ${f(G.width)} * aBlade.y) * vec2(cos(a), sin(a));
  vQ *= min(1., 26. / length(vQ)); /* the housing ends here: closed blades would stick out of the barrel */
  float near = atan(-centre.y, -centre.x);
  float psi = atan(vQ.y, vQ.x) - near;
  psi -= TAU * floor(psi / TAU + .5);
  vec2 lean = vec2(-sin(near), cos(near));
  mat2 M = turn(-place);
  vLean = mat3(modelMatrix) * vec3(M * lean, 0.);
  vLight = transpose(M) * uKey.xy;
  vAt = float(gl_InstanceID);
  vec4 w = modelMatrix * vec4(M * vQ, -22.4 + .03 * length(vQ) * psi, 1.);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const bladeFragment = /* glsl */ `
${COMMON}
${RIG}
uniform float uTurn, uGlow;
uniform vec3 uKey;
uniform mat3 uOut;    /* lens to room */
varying vec2 vQ, vLight;
varying vec3 vW, vLean;
varying float vAt;
void main() {
  vec2 centre = ${f(G.pivot)} * vec2(1. - cos(uTurn), -sin(uTurn));
  vec2 arm = vQ - centre;
  float r = length(vQ), own = length(arm) - ${f(G.arc)}, px = fwidth(own);

  /* The blade lying on top of this one: how far away is its edge? */
  float k = TAU / ${f(BLADES)};
  vec2 above = mat2(cos(k), -sin(k), sin(k), cos(k)) * centre;
  float edge = ${f(G.arc)} - length(vQ - above);
  if (edge < -.5) { gl_FragColor = vec4(0., 0., 0., 1.); return; } /* covered by it */
  float thrown = ${f(G.arc)} - length(vQ + vLight / uKey.z * (.25 + .03 * r) - above);
  float shade = smoothstep(-.35, .5, thrown) * (1. - .55 * exp(-max(edge, 0.) * 1.5));

  vec3 V = normalize(cameraPosition - vW);
  vec3 axis = uOut * vec3(0., 0., 1.);
  /* Brushed along its length: the marks follow the arc. */
  float brush = noise(vec2(own * 9., vAt * 7.)) * .6 + noise(vec2(own * 31., vAt * 3.)) * .4;
  float fine = 1. - smoothstep(.02, .12, px);
  vec3 N = normalize(axis - vLean * .1);
  vec2 along2 = normalize(vec2(-arm.y, arm.x));
  /* arm is in the blade's own frame; carry its direction out through the lean axis, which is known in both. */
  vec2 lean2 = normalize(vec2(centre.y, -centre.x));
  vec3 radial = cross(vLean, axis);
  vec3 T = normalize(vLean * dot(along2, lean2) + radial * dot(along2, vec2(lean2.y, -lean2.x)));
  vec3 B = cross(N, T);
  N = normalize(N + B * (brush - .5) * .16 * fine);

  /* Shadow of the front rim falling down the tube. */
  vec3 seen = room(vW, reflect(-V, N), T, B, vec2(.14, .4), 2.6);
  float deep = 14.;
  vec2 in2 = vQ + vLight / uKey.z * deep;
  float lit = 1. - smoothstep(19., 33., length(in2));
  vec3 F0 = vec3(.3, .295, .285) * (.82 + .36 * brush * fine);
  vec3 c = seen * F0 * shade * mix(.1, 1., lit);
  c += vec3(.05) * max(dot(N, KEY), 0.) * lit * shade;

  /* The ground edge: a hair of key light, and the lamp grazing it from behind. */
  float hair = exp(-own * own / (.012 + px * px));
  c += hair * (vec3(.10, .098, .092) * mix(.25, 1., lit) + WARM * (.1 + .5 * uGlow));
  c += WARM * uGlow * .05 * exp(-own * .9);
  gl_FragColor = vec4(develop(c), 1.);
}`;

/* The lamp, far down: one coil of thick wire seen from the side, a little out of focus. */
export const lampVertex = /* glsl */ `
varying vec3 vP;
void main() {
  vP = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

export const lampFragment = /* glsl */ `
${COMMON}
uniform vec3 uEye;
varying vec3 vP;
vec3 dir;
vec2 at(float z) { return vP.xy + dir.xy / dir.z * (z - vP.z); }
float ring(vec2 p, float r, float w) { float d = (length(p) - r) / w; return exp(-d * d); }
/* A wound filament from the side: the near half of each turn, and the far half behind it. */
float wire(vec2 p, float phase, float w) {
  float k = 4.1, a = p.x * k + phase;
  float d = (p.y - 1.5 * cos(a)) / sqrt(1. + sq(1.5 * k * sin(a)));
  return exp(-d * d / (w * w));
}
vec3 coil(vec2 p) {
  p = mat2(.985, .174, -.174, .985) * p;
  float end = smoothstep(5.4, 4.7, abs(p.x)), hot = end * exp(-p.x * p.x * .035);
  float lead = exp(-sq((abs(p.x) - 5.2) / .2)) * smoothstep(1.2, -.4, p.y) * smoothstep(-9., -2., p.y);
  float body = exp(-sq(sq(p.y / 1.75))) * hot;
  return vec3(1., .62, .26) * wire(p, 0., .2) * hot * 9. + vec3(1., .42, .1) * (wire(p, 3.1416, .24) * hot * 2.6 + body * 1.5) + vec3(1., .36, .08) * lead * .35;
}
void main() {
  dir = normalize(vP - uEye);
  vec2 rear = at(-29.), lamp = at(-33.), far = at(-46.);
  float d = length(lamp);
  vec3 c = coil(lamp);
  c += vec3(1., .45, .12) * (.9 * exp(-dot(lamp / vec2(6.4, 3.6), lamp / vec2(6.4, 3.6))) + .3 * exp(-d * d / 70.) + .10 * exp(-d / 7.));
  /* Element edges catching the lamp, each at its own depth. */
  float turn = smoothstep(-14., 14., rear.y - rear.x);
  c += WARM * (.5 * ring(rear, 15.7, .1) * (.25 + .75 * turn) + .05 * ring(rear, 16.5, .5));
  c += WARM * (.22 * ring(far, 12.9, .14) * (1.1 - turn) + .035 * ring(far, 11.6, .8));
  c += WARM * .05 * ring(far, 9.2, .1);
  /* A weak upside-down reflection of the filament between two elements. */
  c += .02 * coil(-far * 1.9 + vec2(-13., 11.));
  c *= 1. - smoothstep(16.6, 18.4, length(rear));
  gl_FragColor = vec4(develop(c), 1.);
}`;

/* at: depth, curvature, radius · coat: reflectance per colour · shows: which cards, how strongly */
const GLASSES = [
  { at: `vP.z, 38., ${f(GLASS - 0.3)}`, coat: [0.074, 0.07, 0.062], soft: 0.09, shows: { 1: 0.4, 2: 1 } },
  { at: "-7., 56., 25.", coat: [0.02, 0.015, 0.0078], soft: 0.14, shows: { 0: 1, 2: 0.6 } },
  { at: "-8., -33., 24.4", coat: [0.013, 0.0098, 0.0052], soft: 0.1, shows: { 0: 1 } },
  { at: "-11., 23., 23.", coat: [0.005, 0.008, 0.006], soft: 0.09, shows: { 0: 1, 1: 0.5 } },
  { at: "-15., -74., 23.", coat: [0.004, 0.0066, 0.0054], soft: 0.12, shows: { 0: 1, 2: 1 } },
];
/* The front element. It is invisible except for what it reflects. */
export const glassVertex = /* glsl */ `
attribute vec4 aPoint;
uniform float uStep;
varying vec3 vP, vW;
void main() {
  float a = float(gl_InstanceID) * uStep + aPoint.z;
  vP = vec3(sin(a) * aPoint.x, cos(a) * aPoint.x, aPoint.y);
  vec4 w = modelMatrix * vec4(vP, 1.);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const glassFragment = /* glsl */ `
${COMMON}
uniform vec3 uEye;
uniform mat3 uOut;    /* lens to room */
uniform float uGlow;
varying vec3 vP, vW;
vec3 dir;

/* One card seen in a mirror: a rounded window with a soft border, the lamp showing through its middle. */
vec3 pane(vec3 P, vec3 R, float soft, vec3 centre, vec3 u, vec3 v, vec3 n, vec3 light) {
  float d = dot(R, n);
  if (d < .05) return vec3(0.);
  vec3 q = centre - P, h = R * (dot(q, n) / d) - q;
  vec2 c = vec2(dot(h, u), dot(h, v));
  float m = .55 + length(max(abs(c) - .55, 0.));
  return light * smoothstep(1. + soft, 1. - soft, m) * (mix(.42, 1., smoothstep(-1., 1., c.y)) + 1.1 * exp(-3.5 * dot(c, c)));
}
/* One glass surface: how deep it lies, how it is curved (negative: hollow side to us), how wide. */
vec3 ray, spot;
float surface(float z, float R, float wide) {
  vec2 q = vP.xy + dir.xy / dir.z * (z - vP.z);
  float r2 = dot(q, q);
  ray = reflect(uOut * dir, uOut * vec3(q / R, sqrt(max(1. - r2 / (R * R), .02))));
  spot = uOut * vec3(q, z);
  return smoothstep(wide, wide - .5, sqrt(r2));
}
void main() {
  dir = normalize(vP - uEye);
  float r = length(vP.xy);
  /* Five of the surfaces, each with the cards it shows and the colour of its coating. */
  vec3 c = vec3(0.);
  float on;
${GLASSES.map(({ at, coat, soft, shows }) => `  on = surface(${at});
  if (on > 0.) c += on * ${vec3(coat)} * (${Object.entries(shows).map(([i, k]) => `${f(k)} * pane(spot, ray, ${f(soft)}, ${cards[i]})`).join(" + ")});`).join("\n")}
  /* Ground rim of the element. */
  vec2 side = vP.xy / max(r, .1);
  c += vec3(.5, .47, .42) * exp(-sq((r - ${f(GLASS - 0.35)}) / .12)) * (.10 + .5 * pow(max(dot(side, normalize(vec2(1., -1.))), 0.), 3.));
  /* Light scattered in the glass by the lamp, and dust that the lamp and the key pick out. */
  float veil = exp(-r / 8.) * uGlow;
  c += WARM * .035 * veil;
  float mote = dust(vP.xy * 1.3 + 7.) + .6 * dust(vP.yx * .8 + 29.);
  c += mote * .09 * (vec3(1., .95, .86) * (.35 + .65 * smoothstep(-20., 20., vP.y - vP.x)) + WARM * 2.2 * veil);
  gl_FragColor = vec4(develop(c), 0.);
}`;

/* The lens stands out from the page, so it throws a shadow on it: down and to the right. */
export const shadowFragment = /* glsl */ `
uniform float uShadow;
varying vec3 vP;
void main() {
  vec2 p = vP.xy - vec2(13., -17.);
  float a = .62 * (1. - smoothstep(-14., 19., length(p) - 34.));
  a *= 1. - smoothstep(50., 64., max(abs(vP.x), abs(vP.y))); /* gone before the edge of the picture */
  gl_FragColor = vec4(0., 0., 0., a * uShadow);
}`;
