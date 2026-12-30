/* The main picture: the zine stands open on a wet road, in real rain. The background is a photograph; the zine, its
   reflection, the water on the cover and the pencil are worked out for the camera that took it. Units: centimetres. */
const VIEW = { f: 4000, cx: 800, hy: 618, h: 5.2 };          // eye level of the photo, on the lower golden line, and how high its camera stood
// Four leaves out of one fold: the cover, swung open towards us, and the pages behind it. Angles from the picture plane at the
// fold and at the free edge; w is the width. Inner pages stick out a little, as they do in any zine nobody has trimmed.
const LEAVES = [{ from: 8, to: 42, w: 16 }, { from: 4, to: 16, w: 16 }, { from: 0, to: 9, w: 16.12 }, { from: -4, to: 3, w: 16.26 }];
const PENCIL = { a: [6.3, 99.6], b: [15.0, 103.2], r: 0.41 };
const project = (x, y, z) => [VIEW.cx + (VIEW.f * x) / z, VIEW.hy - (VIEW.f * (y - VIEW.h)) / z];

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec4 uView; uniform vec2 uRes;
float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
`;
const COVER_VS = `${HEAD}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec2 aUv; uniform float uFlip; out vec3 vP, vN; out vec2 vUv;
void main(){ vP = aPos; vN = aNor; vUv = aUv; float y = aPos.y * uFlip, z = aPos.z;
  vec2 s = vec2(uView.y + uView.x * aPos.x / z, uView.z - uView.x * (y - uView.w) / z);
  gl_Position = vec4((s.x / 800. - 1.) * z, (1. - s.y / 500.) * z, ((z - 60.) / 100. * 2. - 1.) * z, z); }`;
const COVER_FS = `${HEAD}
in vec3 vP, vN; in vec2 vUv; out vec4 o; uniform sampler2D uTex, uDrops; uniform float uLeaf;
void main(){
  vec2 uv = vUv; vec3 n = normalize(vN); float side = vUv.x, out1 = step(.5, uLeaf);
  vec4 d = texture(uDrops, uv); vec2 q = (d.rg - .5) * 2.; float m = smoothstep(.35, .65, d.a);
  // the page is damp: it has started to cockle along the bottom edge
  float wave = sin(uv.x * 21. + 2. * vn(uv * 3.)) * exp(-(1. - uv.y) * 7.);
  vec3 paper = texture(uTex, uv).rgb, lens = texture(uTex, uv - q * vec2(.013, .0104)).rgb;
  float glow = dot(q, normalize(vec2(-.25, 1.)));
  lens = lens * (.74 + .5 * smoothstep(-.7, .9, glow)) + vec3(.13, .128, .12) * smoothstep(.35, .95, glow) * d.b;
  vec3 N = normalize(vec3(q, sqrt(max(.02, 1. - dot(q, q))))), H = normalize(normalize(vec3(-.42, -.72, .55)) + vec3(0, 0, 1));
  lens += vec3(1., .99, .96) * pow(max(dot(N, H), 0.), 90.) * 1.1 * d.b;
  float under = smoothstep(.35, .65, texture(uDrops, uv - vec2(-.0006, .0022)).a) * (1. - m);
  vec3 c = mix(paper * (1. - .42 * under), lens, m);
  // light: a soft window of sky up and to the right, the mist behind
  float key = mix(1.04, .98 * smoothstep(.915, .985, side) * pow(.8, max(0., uLeaf - 1.)), out1) * mix(.94 + .1 * side, 1., out1) * (.88 + .14 * (1. - uv.y));
  c *= key * (1. + .13 * wave);
  c *= mix(1., .62, smoothstep(.05, .0, 1. - uv.y - .012 * vn(vec2(uv.x * 26., 2.))));         // wet foot
  c += vec3(.92, .95, 1.) * (.012 + .05 * smoothstep(.5, 1., side) * (1. - out1)) * (.5 + .5 * vn(uv * vec2(2.5, 5.)));   // satin sheen
  c = mix(c, vec3(.62, .61, .58), smoothstep(.0055, .0, side) * .5 * (1. - out1));               // the fold catches light
  c = mix(c, vec3(.75, .74, .71), smoothstep(.0032, .0012, min(uv.y, 1. - side)) * mix(.5, .85, out1));            // cut edges of the paper
  float wire = smoothstep(.0085, .006, side) * (step(abs(uv.y - .25), .03) + step(abs(uv.y - .75), .03)); c = mix(c, vec3(.34, .335, .32) + .5 * smoothstep(.006, .0025, side), wire);   // two staples through the fold
  o = vec4(clamp(c, 0., 1.), 1.);
}`;
const SET_FS = `${HEAD}
out vec4 o; uniform sampler2D uPhoto, uZine, uMirror; uniform vec4 uPen; uniform float uPenR;
vec4 zine(vec2 px){ return texture(uZine, vec2(px.x / 1600., 1. - px.y / 1000.)); }
vec3 photo(vec2 px, float lod){ return textureLod(uPhoto, px / vec2(1600., 1000.), lod).rgb; }
vec4 mirrored(vec2 px){ return texture(uMirror, vec2(px.x / 1600., 1. - px.y / 1000.)); }

// the pencil: a short stub, paper wrapped, wax tip
vec3 A, B, X; float LEN;
float radius(float t){ float w = mix(.12, .235, smoothstep(.0, 1.0, t)); w = mix(.0, w, smoothstep(-.02, .12, t)); return mix(w, uPenR, smoothstep(1.0, 1.1, t)); }
float pen(vec3 p){ float t = dot(p - A, X), r = length(p - A - X * t); return max(max((r - radius(t)) * .6, -t), t - LEN); }
bool hit(vec3 ro, vec3 rd, float t0, float t1, out vec3 p){ float t = t0; for (int i = 0; i < 90; i++) { p = ro + rd * t; float d = pen(p); if (d < .0012) return true; t += max(d, .002); if (t > t1) return false; } return false; }
vec3 shade(vec3 p, vec3 v){
  vec2 e = vec2(.004, 0); vec3 n = normalize(vec3(pen(p + e.xyy) - pen(p - e.xyy), pen(p + e.yxy) - pen(p - e.yxy), pen(p + e.yyx) - pen(p - e.yyx)));
  float t = dot(p - A, X); vec3 s = normalize(cross(X, vec3(0, 1, 0))); float a = atan(dot(p - A - X * t, vec3(0, 1, 0)), dot(p - A - X * t, s));
  vec3 wax = vec3(.80, .20, .145), body = vec3(.66, .125, .10), c = t < 1.06 ? wax * (.86 + .2 * vn(vec2(a * 9., t * 3.))) : body;
  if (t >= 1.06) { float seam = fract(a / 6.2832 + t * .42); c *= 1. - .34 * smoothstep(.035, .0, abs(seam - .5)); float torn = 1.06 + .16 * vn(vec2(a * 3.2, 4.)); c = mix(c, vec3(.70, .67, .60), smoothstep(.05, .0, t - torn)); c = mix(c, vec3(.13), smoothstep(LEN - .55, LEN - .52, t) * step(t, LEN - .02) * .9); if (t > LEN - .02) c = length(p - A - X * t) < .2 ? wax * .8 : vec3(.62, .6, .55); }
  float back = max(dot(n, normalize(vec3(.15, .72, .68))), 0.), front = max(dot(n, normalize(vec3(-.35, .7, -.62))), 0.);
  vec3 L = c * (.13 + 1.05 * back + .62 * front); L *= mix(.28, 1., smoothstep(-.05, .55, p.y));
  vec3 r = reflect(v, n); float f = .05 + .95 * pow(1. - max(dot(-v, n), 0.), 5.); float sky = smoothstep(-.05, .1, r.y) * mix(.85, .12, smoothstep(.1, .8, r.y));
  L += vec3(.95, .94, .9) * sky * f * .85; L += vec3(1., .97, .92) * pow(max(dot(r, normalize(vec3(-.3, .8, -.5))), 0.), 60.) * .5; return L;
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) * 1600. / uRes.x;
  vec3 c = photo(px, 0.); float L = lum(c), soft = lum(photo(px, 5.6)), rain = max(0., L - soft - .03);
  vec3 ro = vec3(0, uView.w, 0), rd = normalize(vec3((px.x - uView.y) / uView.x, -(px.y - uView.z) / uView.x, 1.));
  A = vec3(uPen.x, .235, uPen.y); B = vec3(uPen.z, uPenR, uPen.w); X = normalize(B - A); LEN = length(B - A);
  // the wet road: whatever stands on it stands in it too
  if (px.y > uView.z + 60.) {
    vec2 g = vec2(lum(photo(px + vec2(5, 0), 2.5)) - lum(photo(px - vec2(5, 0), 2.5)), lum(photo(px + vec2(0, 5), 2.5)) - lum(photo(px - vec2(0, 5), 2.5)));
    float far = clamp((px.y - 818.) / 180., 0., 1.); vec4 m = vec4(0); const int K = 40;
    for (int i = 0; i < K; i++) { float a = 6.2832 * h21(px + float(i) * 1.7), r = sqrt((float(i) + .5) / float(K)); m += mirrored(px + g * vec2(70., 120.) + r * vec2(cos(a) * mix(1.2, 9., far), sin(a) * mix(2., 34., far))); }
    m /= float(K); float wet = .8 + .4 * vn(px / vec2(46., 9.));
    c = c * (1. - .74 * m.a) + m.rgb * mix(.58, .34, far) * wet;
    vec3 P = ro + rd * (ro.y / -rd.y); float s = clamp(dot(P - A, X), 0., LEN), d = length((P - A - X * s).xz);
    c *= 1. - .78 * smoothstep(.95, .05, d);
    vec3 acc = vec3(0); float hits = 0.; const int J = 14;
    for (int i = 0; i < J; i++) { vec3 k = normalize(vec3(rd.x + (h21(px + float(i) * 3.1) - .5) * .05 + g.x * .16, -rd.y + (h21(px * 1.3 + float(i) * 7.7) - .5) * .02 + .012 + abs(g.y) * .1, rd.z)), q; if (d < 2.2 && hit(P + vec3(0, .002, 0), k, .0, 3.5, q)) { acc += shade(q, k); hits += 1.; } }
    c = mix(c, acc / max(hits, 1.) * .62 + c * .12, hits / float(J) * .8);
  }
  vec4 z = zine(px); vec3 body = z.rgb / max(z.a, .001);
  // air: spray hangs between the camera and the zine, thicker near the ground
  float veil = soft * mix(.03, .2, smoothstep(400., 830., px.y)); body = body * (1. - veil * .8) + vec3(.93, .92, .89) * veil * .55;
  body += vec3(1., .99, .96) * rain * .85;
  c = mix(c, body, z.a);
  vec3 q; vec2 seg = vec2(px.x, px.y); if (px.x > 980. && px.y > 750. && px.y < 880. && hit(ro, rd, 96., 108., q)) { c = shade(q, rd) + vec3(1., .99, .96) * rain * .9; }
  c *= 1. - .42 * smoothstep(.55, 1.05, length((px - vec2(790., 470.)) / vec2(1000., 760.)));
  o = vec4(clamp(c, 0., 1.), 1.);
}`;

/** Each leaf is 20 cm tall and bends as it leaves the fold. The free edge of the cover lands on the right golden line. */
const bend = (l, fn) => { const n = 72; let x = 0, z = 0; for (let i = 0; i <= n; i += 1) { const a = rad(mix(l.from, l.to, (i / n) ** 0.85)); if (fn) fn(i / n, x, z, a); x += (Math.cos(a) * l.w) / n; z -= (Math.sin(a) * l.w) / n; } return [x, z]; };
const FOLD_Z = 112, FOLD_X = (() => { const [x, z] = bend(LEAVES[0]); return ((988.8 - VIEW.cx) / VIEW.f) * (FOLD_Z + z) - x; })();
function leafMesh(l) {
  const pos = [], nor = [], uv = [], idx = [];
  bend(l, (u, x, z, a) => { const i = Math.round(u * 72); [0, 20].forEach((y) => { pos.push(FOLD_X + x, y, FOLD_Z + z); nor.push(-Math.sin(a), 0, -Math.cos(a)); uv.push(u, 1 - y / 20); }); if (i < 72) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
}
/** Water on a standing sheet: many small beads, a few heavy ones that have run and left a trail. Red and green hold the slope.
    The small print on the cover stays readable, so only fine spray lands there. */
const smallPrint = (x, y) => y > 131 && x > 107 - (y - 136) * 0.5 && x < 163 - (y - 139) * 0.5;
function waterMap(seed, dry = null) {
  const M = 8, W = 160 * M, H = 200 * M, r = rng(seed), d = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = 128; }
  const bead = (x, y, rx, up, down) => {
    if (dry && dry(x, y) && rx > 0.34) return;
    const X = x * M, Y = y * M, R = rx * M, U = up * M, D = down * M, wob = r() * 6.28;
    for (let j = Math.floor(Y - U - 1); j <= Y + D + 1; j += 1) for (let i = Math.floor(X - R * 1.2); i <= X + R * 1.2; i += 1) {
      if (i < 0 || j < 0 || i >= W || j >= H) continue; const v = (j - Y) / (j < Y ? U : D), a = Math.atan2(j - Y, i - X), u = (i - X) / (R * (1 + 0.07 * Math.sin(a * 2 + wob) + 0.05 * Math.sin(a * 3 + wob * 2))), q = Math.hypot(u, v); if (q > 1.02) continue;
      const k = (j * W + i) * 4, s = Math.min(1, q ** 1.7) * 0.93, soft = Math.max(q, 0.001); d[k] = 128 + (127 * s * u) / soft; d[k + 1] = 128 + (127 * s * v) / soft; d[k + 2] = Math.min(255, 90 + 40 * rx * 2); d[k + 3] = 255 * clamp((1.02 - q) * R * 0.9 + 0.2);
    }
  };
  for (let i = 0; i < 1150; i += 1) { const s = 0.16 + 0.62 * r() ** 3; bead(r() * 160, r() * 200, s, s, s * 1.05); }
  for (let i = 0; i < 92; i += 1) { const s = 0.75 + 0.95 * r() ** 2; bead(r() * 160, r() ** 0.8 * 200, s, s * 0.95, s * (1.05 + 0.2 * r())); }
  for (let i = 0; i < 11; i += 1) {   // runs
    let x = 8 + r() * 146, y = 20 + r() * 60; const end = y + 30 + r() * 80;
    while (y < end) { const s = 0.18 + 0.35 * r(); bead(x, y, s, s * 1.5, s * 1.6); x += (r() - 0.5) * 0.7; y += 1.4 + r() * 5; }
    const s = 1.35 + 0.5 * r(); bead(x, y + 2, s, s * 2.1, s * 1.15);
  }
  return new ImageData(d, W, H);
}

function drawSet(canvas, front, inside, road) {
  const W = canvas.width, H = canvas.height, gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, alpha: false, antialias: false });
  const prog = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const tex = (src, unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((w) => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE)); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 12); return t; };
  tex(road, 0); tex(front, 1); tex(inside, 2); tex(waterMap(61, smallPrint), 3); tex(waterMap(62), 4);
  const common = (p) => { gl.useProgram(p); const u = (n) => gl.getUniformLocation(p, n); gl.uniform4f(u("uView"), VIEW.f, VIEW.cx, VIEW.hy, VIEW.h); gl.uniform2f(u("uRes"), W, H); return u; };
  const target = (unit) => {
    const ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); const n = Math.min(8, gl.getParameter(gl.MAX_SAMPLES));
    [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([f, at]) => { const b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, b); });
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((f) => gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((f) => gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE));
    const out = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, out); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { ms, out };
  };
  gl.viewport(0, 0, W, H);
  const cov = prog(COVER_VS, COVER_FS), u = common(cov), meshes = LEAVES.map(leafMesh).map((m) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); [[m.pos, 3], [m.nor, 3], [m.uv, 2]].forEach(([d, k], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW); return { a, n: m.idx.length }; });
  [[5, 1], [6, -1]].forEach(([unit, flip]) => {
    const t = target(unit); gl.useProgram(cov); gl.bindFramebuffer(gl.FRAMEBUFFER, t.ms); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(u("uFlip"), flip);
    meshes.forEach((m, i) => { gl.bindVertexArray(m.a); gl.uniform1f(u("uLeaf"), i); gl.uniform1i(u("uTex"), i ? 2 : 1); gl.uniform1i(u("uDrops"), i ? 4 : 3); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); });
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.out); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST);
  const set = prog(`#version 300 es\nvoid main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0., 1.); }`, SET_FS), s = common(set);
  gl.uniform1i(s("uPhoto"), 0); gl.uniform1i(s("uZine"), 5); gl.uniform1i(s("uMirror"), 6); gl.uniform4f(s("uPen"), ...PENCIL.a, ...PENCIL.b); gl.uniform1f(s("uPenR"), PENCIL.r);
  gl.bindVertexArray(gl.createVertexArray()); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const err = gl.getError(); if (err) throw new Error(`gl ${err}`);
}
