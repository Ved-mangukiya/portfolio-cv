/* The set: a running track that banks up into a wall, three phones as tall as runners, one low sun.
   World units are metres. a = along the lane (towards us and right), b = out from the wall, z = up. */
const W = 1600, H = 1066, DPR = window.devicePixelRatio || 1;
const TH = (26.487 * Math.PI) / 180;
const CAM = { f: 1765, cx: 788, cy: 355.3, h: 1.16 };
const U = [Math.cos(TH), -Math.sin(TH)], N = [-Math.sin(TH), -Math.cos(TH)];
const O = [0.926, 4.511];                              // foot of the nearest phone: x, depth
const BANK = { d: 0.617, r: 0.5 };                     // phones stand this far from the wall; radius of the bend
const SUN = (() => { const az = (37.393 * Math.PI) / 180, el = (17 * Math.PI) / 180; return [-Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), Math.sin(el)]; })();
const MM = 1.75 / 147.6;                              // the phone is 71.5 x 147.6 x 7.8 mm, shown as tall as a runner
const PHONES = [
  { a: -3.41, lean: 7, lift: 0.075, tall: 2.02, off: -0.175 },
  { a: -1.738, lean: 3, lift: 0.03, tall: 2.0, off: 0.043 },
  { a: 0, lean: 0, lift: 0, tall: 2.02, off: 0.05 },
];
const world = (a, b, z) => [O[0] + a * U[0] + b * N[0], O[1] + a * U[1] + b * N[1], z];
/** Where along the lane a painted point must be so that it lands on this column of the picture. */
const along = (px, b) => { const k = (px - CAM.cx) / CAM.f; return (k * (O[1] + b * N[1]) - O[0] - b * N[0]) / (U[0] - k * U[1]); };
const project = (a, b, z) => { const [x, y, q] = world(a, b, z); return [CAM.cx + (CAM.f * x) / y, CAM.cy - (CAM.f * (q - CAM.h)) / y]; };

const COMMON = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec3 uSun; uniform float uH; uniform vec2 uO, uU, uN; uniform vec4 uCam;
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
vec3 linear(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
uint hash(uvec2 p){ p = 1103515245u * ((p >> 1u) ^ p.yx); uint h = 1103515245u * (p.x ^ (p.y >> 3u)); return h ^ (h >> 16); }
float rnd(vec2 p){ return float(hash(uvec2(ivec2(floor(p)) + 70000)) & 0xffffffu) / 16777215.; }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rnd(i), rnd(i + vec2(1, 0)), f.x), mix(rnd(i + vec2(0, 1)), rnd(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
`;

const TRACK_FS = `${COMMON}
out vec4 o;
uniform vec2 uRes; uniform vec2 uBank; uniform vec4 uP[3]; uniform vec4 uQ[3];
uniform sampler2D uRun; uniform sampler2D uPaint; uniform vec4 uPaintBox; uniform sampler2D uWall; uniform vec4 uWallBox;
const vec3 ORANGE = vec3(1., .1221, .0144);
const float LANE = 1.22;

float shadow(vec3 p) {
  if (p.y > 0.) return 0.;
  float t = -p.y / uSun.y; vec3 q = p + uSun * t; float s = 0.;
  for (int i = 0; i < 3; i++) {
    float hgt = uQ[i].x; vec2 uv = vec2((q.x - uP[i].x - uQ[i].y) / hgt * 900. / 1024. + .5, 1. - ((q.z + .0) / hgt * 900. / 1024. + 62. / 1024.));
    if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) continue;
    float d = (texture(uRun, uv)[i] - .5) * 2. * 60. / 900. * hgt;
    float w = t * .0062 + .0035;
    s = max(s, smoothstep(-w, w, d));
  }
  return s;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) * vec2(1600., 1066.) / uRes;
  vec3 D = vec3((px.x - uCam.x) / uCam.z, 1., -(px.y - uCam.y) / uCam.z);
  vec2 c = -uO; vec3 ro = vec3(dot(c, uU), dot(c, uN), uH), rd = vec3(dot(D.xy, uU), dot(D.xy, uN), D.z);
  float d = uBank.x, R = uBank.y, bc = -d + R; vec3 p, n; float v; vec3 tv;
  float tf = rd.z < 0. ? -ro.z / rd.z : 1e9; float tw = rd.y < 0. ? (-d - ro.y) / rd.y : 1e9;
  vec3 pf = ro + rd * tf, pw = ro + rd * tw;
  if (tf < 1e8 && pf.y > bc) { p = pf; p.z = 0.; n = vec3(0, 0, 1); v = -(p.y - bc); tv = vec3(0, -1, 0); }
  else if (tw < 1e8 && pw.z > R) { p = pw; n = vec3(0, 1, 0); v = R * 1.5707963 + p.z - R; tv = vec3(0, 0, 1); }
  else {
    vec2 e = vec2(ro.y - bc, ro.z - R), f = rd.yz; float A = dot(f, f), B = dot(e, f), C = dot(e, e) - R * R, t = (-B + sqrt(max(0., B * B - A * C))) / A;
    p = ro + rd * t; vec2 m = vec2(p.y - bc, p.z - R) / R; n = vec3(0, -m); float ph = atan(-m.x, -m.y); v = R * ph; tv = vec3(0, -cos(ph), sin(ph));
  }
  float a = p.x; vec2 s = vec2(a, v);
  float foot = max(length(dFdx(s)), length(dFdy(s))), fv = max(abs(dFdx(v)) + abs(dFdy(v)), 1e-5);

  // rubber granules, the way they really lie: big ones, fine ones, and wear along the running direction
  float fine = clamp(.0032 / foot, 0., 1.), mid = clamp(.0065 / foot, 0., 1.);
  float g1 = noise(s * 430.), g2 = noise(s * 205. + 9.), big = fbm(s * vec2(1.1, 2.3)), wear = fbm(s * vec2(.55, 7.) + 40.), blot = fbm(s * vec2(5., 6.) + 3.);
  vec2 e = vec2(.0013, 0.);
  vec2 dg = vec2(noise((s + e) * 430.) - noise((s - e) * 430.), noise((s + e.yx) * 430.) - noise((s - e.yx) * 430.)) * fine
          + vec2(noise((s + e * 2.2) * 205. + 9.) - noise((s - e * 2.2) * 205. + 9.), noise((s + e.yx * 2.2) * 205. + 9.) - noise((s - e.yx * 2.2) * 205. + 9.)) * mid;
  vec3 nn = normalize(n - (vec3(1, 0, 0) * dg.x + tv * dg.y) * .36);

  vec3 col = ORANGE;
  col *= 1. + (g1 - .5) * .34 * fine + (g2 - .5) * .22 * mid;
  col *= .9 + .2 * big; col *= .95 + .1 * wear; col.gb *= .92 + .22 * blot;
  col = mix(col, col * vec3(.62, .5, .5), smoothstep(.72, .96, noise(s * 190. + 77.)) * .5 * fine);

  // white lines
  float k = v + .47; float dl = abs(k - LANE * floor(k / LANE + .5));
  float line = smoothstep(.025 + fv * .7, .025 - fv * .7, dl);
  float paint = line;
  vec2 pu = (vec2(a, p.y) - uPaintBox.xy) / uPaintBox.zw;
  if (n.z > .999 && pu.x > 0. && pu.x < 1. && pu.y > 0. && pu.y < 1.) paint = max(paint, texture(uPaint, pu).a);
  vec2 wu = vec2(a - uWallBox.x, uWallBox.y + uWallBox.w - p.z) / uWallBox.zw;
  if (n.y > .999 && wu.x > 0. && wu.x < 1. && wu.y > 0. && wu.y < 1.) paint = max(paint, texture(uWall, wu).a);
  float worn = noise(s * 260. + 5.) * .6 + noise(s * 90. + 3.) * .4 + (blot - .5) * .5 + (wear - .5) * .35;
  paint *= mix(1., smoothstep(.1, .3, worn), .8);
  col = mix(col, vec3(.9, .87, .82) * (1. + (g1 - .5) * .2 * fine), paint);

  // light
  float vis = 1. - shadow(p);
  float ndl = max(dot(nn, uSun), 0.);
  float corner = exp(-abs(length(vec2(p.y + d, p.z)) - 0.) / .75);
  float sky = mix(.075, .055, n.y) * (1. - .45 * corner);
  vec3 amb = vec3(.92, .96, 1.08) * sky + ORANGE * .05 * (n.z > .5 ? exp(-(p.y + d) / 1.1) : exp(-p.z / 1.4));
  // the phones sit close to the ground: less sky there
  for (int i = 0; i < 3; i++) {
    float hw = .42; float dx = max(abs(a - uP[i].x) - hw, 0.); float q = length(vec2(dx, p.y * 1.0)) + p.z * .8;
    amb *= 1. - .8 * exp(-q / .17);
    vis *= 1. - (.85 - uP[i].z * 5.) * exp(-pow(q / (.05 + uP[i].z * .7), 2.));
  }
  vec3 sunCol = vec3(1.62, 1.57, 1.47);
  vec3 L = col * (sunCol * ndl * vis + amb);
  // sheen of the rubber where it looks into the light
  vec3 V = -normalize(rd), h = normalize(V + uSun);
  L += vec3(1., .93, .84) * pow(max(dot(nn, h), 0.), 22.) * .05 * vis * mix(1., 1.6, paint);
  // the picture gets quieter at its edges
  vec2 q = px / vec2(1600., 1066.) - vec2(.5, .44); L *= 1. - .5 * dot(q, q) * 1.5;
  L = L / (1. + max(L - .82, 0.) * .42);
  float gr = (rnd(gl_FragCoord.xy + 1234.) - .5) * .018;
  o = vec4(srgb(L) + gr, 1.);
}`;

const PHONE_VS = `${COMMON}
layout(location = 0) in vec3 aPos; layout(location = 1) in vec3 aNor;
uniform vec4 uPh; uniform vec2 uLean; uniform float uMM;
out vec3 vL, vN, vP; 
void main() {
  // local: x right, y out of the glass, z up from the bottom edge, millimetres
  vec3 l = vec3(aPos.x * uLean.x + aPos.z * uLean.y, aPos.y, -aPos.x * uLean.y + aPos.z * uLean.x);
  vN = vec3(aNor.x * uLean.x + aNor.z * uLean.y, aNor.y, -aNor.x * uLean.y + aNor.z * uLean.x);
  vP = vec3(uPh.x, 0., uPh.y) + l * uMM; vL = aPos;
  vec2 w = uO + vP.x * uU + vP.y * uN;
  float n = .5, f = 30.;
  gl_Position = vec4((uCam.x - 800.) / 800. * w.y + uCam.z * w.x / 800., ((533. - uCam.y) * w.y + uCam.z * (vP.z - uH)) / 533., (f + n) / (f - n) * w.y - 2. * f * n / (f - n), w.y);
}`;
const PHONE_FS = `${COMMON}
in vec3 vL, vN, vP; out vec4 o; uniform sampler2D uScreen; uniform vec3 uEye;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// what the glass and the metal can see: a bright sky, the orange track, a dark band of people and stands between them
vec3 around(vec3 d) {
  float e = d.z; vec3 sky = mix(vec3(.95, .93, .9), vec3(.42, .5, .62), smoothstep(.05, .8, e));
  vec3 ground = vec3(.72, .13, .03) * (.75 + .25 * smoothstep(-1., 0., e));
  vec3 c = mix(ground, sky, smoothstep(-.03, .05, e)); c = mix(c, vec3(.035), smoothstep(.09, .03, abs(e - .045)));
  c += vec3(9., 8.4, 7.4) * pow(max(dot(d, uSun), 0.), 500.); c += vec3(1., .9, .75) * pow(max(dot(d, uSun), 0.), 14.) * .5; return c;
}
void main() {
  vec3 n = normalize(vN), v = normalize(uEye - vP), r = reflect(-v, n);
  float fres = .043 + .957 * pow(1. - max(dot(n, v), 0.), 5.);
  vec2 p = vec2(vL.x, vL.z - 73.8);
  float body = box(p, vec2(35.75, 73.8), 12.2), aa = fwidth(body) * .75;
  float ndl = max(dot(n, uSun), 0.);
  // metal
  vec3 metal = vec3(.36, .345, .33) * around(r) * (.8 + .2 * n.z) + vec3(.05) * ndl * 1.6;
  // glass
  float scr = box(p, vec2(32.75, 70.8), 9.4);
  vec2 uv = vec2(p.x / 65.5 + .5, .5 + p.y / 141.6);
  vec3 ui = linear(texture(uScreen, uv, -.6).rgb) * .985;
  vec3 dark = vec3(.006);
  vec3 glass = mix(ui, dark, smoothstep(-aa, aa, scr));
  glass += around(r) * fres * .3 + vec3(.003) * ndl;
  float front = smoothstep(.985, .999, vN.y) * smoothstep(aa, -aa, body + 1.25);
  vec3 L = mix(metal, glass, front);
  o = vec4(srgb(L), 1.);
}`;

function phoneMesh() {
  const w = 35.75, h = 147.6, r = 12.2, t = 3.9, e = 1.25, K = 20, out = [], pos = [], nor = [], idx = [];
  [[w - r, h - r, 0], [-(w - r), h - r, 1], [-(w - r), r, 2], [w - r, r, 3]].forEach(([cx, cz, q]) => { for (let i = 0; i <= K; i += 1) { const a = (q + i / K) * Math.PI / 2; out.push([cx, cz, Math.cos(a), Math.sin(a)]); } });
  const rings = [];
  const ring = (inset, y, ny) => { const base = pos.length / 3; out.forEach(([cx, cz, c, s]) => { pos.push(cx + c * (r - inset), y, cz + s * (r - inset)); const k = Math.sqrt(1 - ny * ny); nor.push(c * k, ny, s * k); }); rings.push(base); };
  ring(e, t, 1); for (let i = 1; i <= 6; i += 1) { const a = (i / 6) * Math.PI / 2; ring(e * (1 - Math.sin(a)), t - e * (1 - Math.cos(a)), Math.cos(a)); } ring(0, -t, 0);
  const n = out.length;
  for (let q = 0; q + 1 < rings.length; q += 1) for (let i = 0; i < n; i += 1) { const j = (i + 1) % n, a = rings[q] + i, b = rings[q] + j, c = rings[q + 1] + i, d = rings[q + 1] + j; idx.push(a, b, c, b, d, c); }
  const cap = pos.length / 3; pos.push(0, t, h / 2); nor.push(0, 1, 0);
  const first = pos.length / 3; out.forEach(([cx, cz, c, s]) => { pos.push(cx + c * (r - e), t, cz + s * (r - e)); nor.push(0, 1, 0); });
  for (let i = 0; i < n; i += 1) idx.push(cap, first + i, first + ((i + 1) % n));
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint16Array(idx) };
}

function drawScene(canvas, runners, screens, floor, wall) {
  canvas.width = W * DPR; canvas.height = H * DPR;
  const gl = canvas.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true, alpha: false });
  const prog = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const tex = (src, unit, mip) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 16); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t; };
  const common = (p) => { gl.useProgram(p); const u = (n) => gl.getUniformLocation(p, n); gl.uniform3fv(u("uSun"), SUN); gl.uniform1f(u("uH"), CAM.h); gl.uniform2fv(u("uO"), O); gl.uniform2fv(u("uU"), U); gl.uniform2fv(u("uN"), N); gl.uniform4f(u("uCam"), CAM.cx, CAM.cy, CAM.f, 0); return u; };
  gl.viewport(0, 0, canvas.width, canvas.height);
  tex(runners, 0, false); tex(floor.sheet, 1, true); tex(wall.sheet, 3, true);
  // 1. the track, everywhere
  const track = prog(`#version 300 es\nvoid main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0., 1.); }`, TRACK_FS);
  let u = common(track);
  gl.uniform2f(u("uRes"), canvas.width, canvas.height); gl.uniform2f(u("uBank"), BANK.d, BANK.r);
  gl.uniform4fv(u("uP"), PHONES.flatMap((p) => [p.a, 0, p.lift, 0])); gl.uniform4fv(u("uQ"), PHONES.flatMap((p) => [p.tall, p.off, 0, 0]));
  gl.uniform1i(u("uRun"), 0); gl.uniform1i(u("uPaint"), 1); gl.uniform4fv(u("uPaintBox"), floor.box); gl.uniform1i(u("uWall"), 3); gl.uniform4fv(u("uWallBox"), wall.box);
  gl.bindVertexArray(gl.createVertexArray()); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, 3);
  // 2. the phones
  const phone = prog(PHONE_VS, PHONE_FS); u = common(phone);
  const m = phoneMesh(); gl.bindVertexArray(gl.createVertexArray());
  [[m.pos, 0], [m.nor, 1]].forEach(([d, loc]) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(u("uMM"), MM);
  const eye = [-(O[0] * U[0] + O[1] * U[1]), -(O[0] * N[0] + O[1] * N[1]), CAM.h]; gl.uniform3fv(u("uEye"), eye);
  PHONES.forEach((p, i) => {
    const l = (p.lean * Math.PI) / 180; const up = p.lift + Math.sin(l) * 35.75 * MM;
    tex(flipped(screens[i]), 2, true); gl.uniform1i(u("uScreen"), 2);
    gl.uniform4f(u("uPh"), p.a - Math.sin(l) * 0.35, up, 0, 0); gl.uniform2f(u("uLean"), Math.cos(l), Math.sin(l));
    gl.drawElements(gl.TRIANGLES, m.idx.length, gl.UNSIGNED_SHORT, 0);
  });
  const err = gl.getError(); if (err) throw new Error(`gl ${err}`);
}
function flipped(c) { const f = document.createElement("canvas"); f.width = c.width; f.height = c.height; const g = f.getContext("2d"); g.translate(0, c.height); g.scale(1, -1); g.drawImage(c, 0, 0); return f; }
