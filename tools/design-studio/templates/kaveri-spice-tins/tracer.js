/**
 * A small path tracer for three printed tins on a sunlit floor.
 * Real geometry (centimetres), real wrap, one sun, one sky, one bounce.
 */
const TRACE_FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uRes; uniform int uFirst; uniform int uSpp; uniform float uInv;
uniform sampler2D uLabel, uLid, uDots, uNoise;
uniform vec3 uCam, uX, uY, uZ, uSun; uniform vec3 uLens; // focal, shiftX, shiftY
uniform vec3 uO[3]; uniform vec3 uA[3]; uniform vec3 uF[3]; uniform vec3 uB[3];
uniform vec3 uLidCol[3]; uniform float uFloorGain;
uniform vec3 uTO[3]; uniform vec3 uTD[3]; uniform vec3 uTA[3]; uniform vec3 uTC[3]; uniform vec2 uTP[3]; // powder tracks
layout(location = 0) out vec4 oLight;   // light on a white surface, a = samples
layout(location = 1) out vec4 oAlbedo;  // ink, a = sun reaching the bare floor here
layout(location = 2) out vec4 oGloss;   // reflections, a = object
layout(location = 3) out vec4 oNormal;  // normal, a = depth

const float PI = 3.14159265;
const float R = 3.6;
const float CIRC = 22.6194671;
const vec3 FLOOR = vec3(0.90, 0.365, 0.004);
const vec3 SUN = vec3(3.55, 3.2, 2.72);

float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)); }

// The tin as a turned profile: r across, y up.
float prof(float r, float y) {
  float body = box(vec2(r, y - 5.55), vec2(R, 5.25));
  float seam = length(vec2(r - 3.58, y - 0.18)) - 0.18;
  float lid = box(vec2(r, y - 11.33), vec2(3.66, 0.56)) - 0.10;
  float rec = box(vec2(r, y - 12.06), vec2(3.22, 0.12)) - 0.09;
  lid = max(lid, -rec);
  float curl = length(vec2(r - 3.76, y - 10.76)) - 0.085;
  return min(min(body, seam), min(lid, curl));
}

bool cyl(vec3 o, vec3 d, float rad, float y0, float y1, out float ta, out float tb) {
  float a = d.x * d.x + d.z * d.z;
  float b = o.x * d.x + o.z * d.z;
  float c = o.x * o.x + o.z * o.z - rad * rad;
  float t0 = -1e9, t1 = 1e9;
  if (a > 1e-7) {
    float h = b * b - a * c;
    if (h < 0.0) return false;
    h = sqrt(h); t0 = (-b - h) / a; t1 = (-b + h) / a;
  } else if (c > 0.0) return false;
  float iy = 1.0 / (abs(d.y) < 1e-6 ? 1e-6 : d.y);
  float u = (y0 - o.y) * iy, v = (y1 - o.y) * iy;
  t0 = max(t0, min(u, v)); t1 = min(t1, max(u, v));
  ta = max(t0, 0.0); tb = t1;
  return t1 > ta;
}

// Distance at which a ray enters a plain capped cylinder from outside, or -1.
float enter(vec3 o, vec3 d, float rad, float y0, float y1) {
  float ta, tb;
  if (!cyl(o, d, rad, y0, y1, ta, tb)) return -1.0;
  return ta > 0.0 ? ta : -1.0;
}
void toTin(int k, vec3 ro, vec3 rd, out vec3 o, out vec3 d) {
  vec3 q = ro - uO[k];
  o = vec3(dot(q, uF[k]), dot(q, uA[k]), dot(q, uB[k]));
  d = vec3(dot(rd, uF[k]), dot(rd, uA[k]), dot(rd, uB[k]));
}
// What the camera sees: exact body, turned rims.
float tinSharp(int k, vec3 ro, vec3 rd, out vec3 lp) {
  vec3 o, d; toTin(k, ro, rd, o, d);
  float ta, tb;
  if (!cyl(o, d, 3.88, 0.0, 12.0, ta, tb)) return -1.0;
  float h1 = enter(o, d, R, 0.36, 10.67), h2 = enter(o, d, 3.77, 10.67, 11.98);
  if (h1 > 0.0 && (h2 < 0.0 || h1 < h2)) {
    lp = o + d * h1;
    if (lp.y > 0.52 && lp.y < 10.5) return h1;
  }
  float t = ta;
  for (int i = 0; i < 40; i++) {
    if (t > tb) return -1.0;
    lp = o + d * t;
    float s = prof(length(lp.xz), lp.y);
    if (s < 0.0012) return t;
    t += max(s * 0.98, 0.0016);
  }
  return t < tb ? t : -1.0;
}
// What light sees: two plain cylinders.
float tinPlain(int k, vec3 ro, vec3 rd, out vec3 lp) {
  vec3 o, d; toTin(k, ro, rd, o, d);
  float h1 = enter(o, d, R, 0.02, 10.72), h2 = enter(o, d, 3.76, 10.69, 11.84);
  float t = h1 > 0.0 && (h2 < 0.0 || h1 < h2) ? h1 : h2;
  lp = o + d * t;
  return t;
}

int hitScene(vec3 ro, vec3 rd, bool sharp, out float t, out vec3 lp) {
  int id = -1; t = 1e6; vec3 q;
  if (rd.y < -1e-5) { t = -ro.y / rd.y; id = 3; }
  for (int k = 0; k < 3; k++) {
    float h = sharp ? tinSharp(k, ro, rd, q) : tinPlain(k, ro, rd, q);
    if (h > 0.0 && h < t) { t = h; id = k; lp = q; }
  }
  return id;
}
bool blocked(vec3 ro, vec3 rd) {
  vec3 q;
  for (int k = 0; k < 3; k++) if (tinPlain(k, ro, rd, q) > 0.0) return true;
  return false;
}

vec4 noise(vec2 p) { return texture(uNoise, p); }

vec3 sky(vec3 d, float gloss) {
  float h = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(vec3(1.0, 0.80, 0.55), vec3(0.86, 0.80, 0.88), smoothstep(0.0, 0.55, h)) * mix(0.55, 0.80, h);
  if (gloss > 0.5) {
    // Two tall windows for the varnish to catch.
    float az = atan(d.x, d.z);
    float w1 = smoothstep(0.34, 0.24, abs(az + 1.02)) * smoothstep(-0.05, 0.06, d.y) * smoothstep(0.95, 0.7, d.y);
    float w2 = smoothstep(0.13, 0.07, abs(az - 1.62)) * smoothstep(-0.05, 0.06, d.y) * smoothstep(0.95, 0.7, d.y);
    c += vec3(1.0, 0.95, 0.86) * (w1 * 3.4 + w2 * 5.0);
  }
  return c;
}

// The floor: oxide-yellow plaster, and the powder print each tin has left behind it.
void floorAt(vec3 p, bool fine, out vec3 alb, inout vec3 n) {
  vec4 a = noise(p.xz * 0.011), b = noise(p.xz * 0.043 + 0.37);
  float m = a.x * 0.6 + b.y * 0.4;
  alb = FLOOR * (0.93 + 0.12 * m);
  if (fine) {
    vec4 g = noise(p.xz * 0.61);
    alb *= 0.975 + 0.05 * g.z;
    n = normalize(n + vec3(b.x - 0.5, 0.0, b.z - 0.5) * 0.05 + vec3(g.x - 0.5, 0.0, g.y - 0.5) * 0.05);
  }
  if (!fine) return;
  for (int i = 0; i < 3; i++) {
    vec3 q = p - uTO[i];
    float s = -dot(q, uTD[i]);
    float ax = dot(q, uTA[i]) + 6.0;
    if (s < -0.35 || ax < 0.1 || ax > 11.0) continue;
    // Where on the label was this spot when the tin rolled over it?
    float u = uTP[i].x + uTP[i].y * s / CIRC;
    float w = clamp(1.0 - (ax - 0.35) / 10.4, 0.004, 0.996);
    vec4 j = noise(p.xz * 0.23), k = noise(p.xz * 0.93 + 0.21);
    vec2 uv = vec2(u + (j.x - 0.5) * 0.0030, (float(i) + clamp(w + (j.y - 0.5) * 0.0066, 0.004, 0.996)) / 3.0);
    float d0 = texture(uDots, uv).r;
    float cover = smoothstep(0.30, 0.50, d0 + (k.x - 0.5) * 0.26 + (j.z - 0.5) * 0.08);
    float grains = step(0.80 - 0.42 * smoothstep(0.0, 0.42, d0), k.w) * smoothstep(0.02, 0.16, d0 + 0.05);
    float dust = smoothstep(0.02, 0.7, d0) * 0.16;
    float edge = smoothstep(0.15, 0.5, ax) * smoothstep(11.0, 10.6, ax) * smoothstep(-0.35, 0.1, s);
    float c = clamp(max(cover, max(grains * 0.82, dust)), 0.0, 1.0) * edge;
    alb = mix(alb, uTC[i] * (0.62 + 0.62 * k.z), c);
    if (fine) {
      vec2 e = vec2(1.0 / 1000.0, 1.0 / 1400.0);
      float dx = texture(uDots, uv + vec2(e.x, 0.0)).r - texture(uDots, uv - vec2(e.x, 0.0)).r;
      float dy = texture(uDots, uv + vec2(0.0, e.y)).r - texture(uDots, uv - vec2(0.0, e.y)).r;
      vec3 up = uTD[i] * -uTP[i].y * dx - uTA[i] * dy;
      n = normalize(n - up * 1.3 * edge + vec3(k.x - 0.5, 0.0, k.y - 0.5) * 0.5 * c);
    }
  }
}

struct Hit { vec3 p, n, alb; float spec, metal, rough; };

Hit tinAt(int k, vec3 lp, bool fine) {
  Hit h; float r = length(lp.xz);
  vec2 rad = lp.xz / max(r, 1e-4);
  float e = 0.004;
  float d0 = prof(r, lp.y);
  vec2 g = vec2(prof(r + e, lp.y) - prof(r - e, lp.y), prof(r, lp.y + e) - prof(r, lp.y - e));
  g = normalize(g + vec2(1e-6));
  vec3 ln = vec3(rad.x * g.x, g.y, rad.y * g.x);
  h.metal = 0.0; h.spec = 0.045; h.rough = 0.10;
  float row = float(k);
  if (lp.y > 0.36 && lp.y < 10.67 && r < 3.64) {
    float u = 0.5 + atan(lp.z, lp.x) / (2.0 * PI);
    float w = clamp(1.0 - (lp.y - 0.35) / 10.4, 0.002, 0.998);
    vec2 uv = vec2(u, (row + w) / 3.0);
    vec4 c = texture(uLabel, uv);
    h.alb = c.rgb;
    float hole = 1.0 - c.a;
    if (fine) {
      vec2 px = vec2(1.0 / 1500.0, 1.0 / 2070.0);
      float hx = texture(uLabel, uv - vec2(px.x, 0.0)).a - texture(uLabel, uv + vec2(px.x, 0.0)).a;
      float hy = texture(uLabel, uv - vec2(0.0, px.y)).a - texture(uLabel, uv + vec2(0.0, px.y)).a;
      vec3 tang = vec3(-rad.y, 0.0, rad.x);
      ln = normalize(ln + tang * hx * 0.75 - vec3(0.0, 1.0, 0.0) * hy * 0.75);
    }
    h.alb = mix(h.alb, vec3(0.012, 0.006, 0.004), smoothstep(0.35, 0.8, hole));
    h.spec = mix(0.045, 0.006, smoothstep(0.3, 0.8, hole));
  } else if (lp.y > 10.86 && g.y < 0.6 && lp.y < 11.86) {
    h.alb = uLidCol[k];
  } else if (lp.y > 11.5 && r < 3.14 && g.y > 0.7) {
    vec2 uv = vec2((row + 0.5 + lp.z / 3.24 * 0.5) / 3.0, 0.5 + lp.x / 3.24 * 0.5);
    h.alb = texture(uLid, uv).rgb;
  } else {
    h.metal = 1.0; h.alb = vec3(1.0, 0.77, 0.36); h.rough = 0.16; h.spec = 1.0;
  }
  h.n = uF[k] * ln.x + uA[k] * ln.y + uB[k] * ln.z;
  return h;
}

vec3 cosine(vec3 n, vec2 u) {
  float a = 6.2831853 * u.x, z = u.y * 2.0 - 1.0, s = sqrt(max(0.0, 1.0 - z * z));
  return normalize(n * 1.0001 + vec3(cos(a) * s, sin(a) * s, z));
}
vec3 sunDir(vec2 u, float spread) {
  vec3 t = normalize(cross(uSun, vec3(0.0, 0.0, 1.0))), b = cross(uSun, t);
  float r = sqrt(u.x) * spread, a = 6.2831853 * u.y;
  return normalize(uSun + (t * cos(a) + b * sin(a)) * r);
}

// Light leaving a point that a bounce or a reflection has found.
vec3 bounce(vec3 ro, vec3 rd, vec2 u, bool detailed) {
  float t; vec3 lp;
  int id = hitScene(ro, rd, false, t, lp);
  if (id < 0) return sky(rd, detailed ? 1.0 : 0.0);
  vec3 p = ro + rd * t; vec3 n = vec3(0.0, 1.0, 0.0), alb;
  if (id == 3) { if (t > 160.0) return FLOOR * 1.6; floorAt(p, false, alb, n); }
  else { Hit h = tinAt(id, lp, false); alb = h.alb; n = h.n; }
  vec3 s = sunDir(u, 0.02);
  float c = max(dot(n, s), 0.0);
  float v = c > 0.0 && !blocked(p + n * 0.02, s) ? 1.0 : 0.0;
  vec3 fill = mix(FLOOR * 0.9, vec3(0.62, 0.72, 0.86), n.y * 0.5 + 0.5) * 0.62;
  return alb * (SUN * c * v + fill);
}

uvec3 pcg(uvec3 v) {
  v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v;
}
vec3 h3(ivec2 p, int k) { return vec3(pcg(uvec3(uint(p.x), uint(p.y), uint(k)))) / 4294967295.0; }

float nearest(vec3 p) {
  float best = 1e9;
  for (int k = 0; k < 3; k++) {
    vec2 q = p.xz - uO[k].xz, a = uA[k].xz * 12.0;
    float h = clamp(dot(q, a) / max(dot(a, a), 1e-4), 0.0, 1.0);
    best = min(best, length(q - a * h));
  }
  return best;
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec3 ra = h3(px, 1), rb = h3(px, 2), rc = h3(px, 3), rd3 = h3(px, 4);
  vec4 A = vec4(0.0), B = vec4(0.0), C = vec4(0.0), D = vec4(0.0);
  for (int i = 0; i < uSpp; i++) {
    float f = float(uFirst + i);
    vec2 q0 = fract(ra.xy + f * vec2(0.75487767, 0.56984029));
    vec2 q1 = fract(rb.xy + f * vec2(0.75487767, 0.56984029));
    vec2 q2 = fract(rc.xy + f * vec2(0.56984029, 0.75487767));
    vec2 q3 = fract(rd3.xy + f * vec2(0.61803399, 0.38196601) * 1.3247);
    vec2 s = (gl_FragCoord.xy + (q0 - 0.5) * 1.25 - 0.5 * uRes) / uRes.y + uLens.yz;
    vec3 rd = normalize(uX * s.x + uY * s.y + uZ * uLens.x);
    float t; vec3 lp;
    int id = hitScene(uCam, rd, true, t, lp);
    if (id < 0) { A += vec4(1.6); B += vec4(FLOOR, 1.0); C.a += 3.0; D += vec4(0.0, 1.0, 0.0, 200.0); continue; }
    vec3 p = uCam + rd * t;
    Hit h;
    if (id == 3) { h.n = vec3(0.0, 1.0, 0.0); h.metal = 0.0; h.spec = 0.02; h.rough = 0.5; floorAt(p, true, h.alb, h.n); }
    else h = tinAt(id, lp, true);
    vec3 n = h.n, org = p + n * 0.012;
    vec3 sd = sunDir(q1, 0.022);
    vec3 light = vec3(0.0), gloss = vec3(0.0);
    if (h.metal < 0.5) {
      float c = dot(n, sd);
      if (c > 0.0 && !blocked(org, sd)) {
        light += SUN * c;
        if (id < 3) gloss += SUN * 0.22 * pow(max(dot(n, normalize(sd - rd)), 0.0), 120.0);
      }
      vec3 bd = cosine(n, q2);
      if (id == 3) {
        bd.y = abs(bd.y);
        // Far from the tins the floor simply sees sky. Hand over gradually, so no seam shows.
        bool open = smoothstep(11.0, 20.0, nearest(p)) > q3.x;
        light += (open ? sky(bd, 0.0) : bounce(org, bd, q3, false)) * uFloorGain;
      } else light += bounce(org, bd, q3, false);
    }
    if (id < 3) {
      float cosv = max(dot(-rd, n), 0.0);
      float fr = h.spec + (1.0 - h.spec) * pow(1.0 - cosv, 5.0) * (h.metal > 0.5 ? 1.0 : 0.6);
      vec3 rr = normalize(reflect(rd, n) + (vec3(q3, q2.x) - 0.5) * h.rough);
      vec3 tint = h.metal > 0.5 ? h.alb : vec3(1.0);
      if (dot(rr, n) > 0.0) gloss += tint * fr * min(bounce(org, rr, q1, true), vec3(8.0));
      if (h.metal > 0.5) gloss += h.alb * SUN * pow(max(dot(n, normalize(uSun - rd)), 0.0), 60.0) * 1.8;
    }
    // Sun on the bare floor under this pixel, for the loose spice laid in later.
    vec3 fp = uCam + rd * (-uCam.y / min(rd.y, -1e-4)); fp.y = 0.35;
    float lit = blocked(fp, sd) ? 0.0 : 1.0;
    A += vec4(light, 1.0); B += vec4(h.metal > 0.5 ? vec3(0.0) : h.alb, lit); C += vec4(min(gloss, vec3(8.0)), float(id)); D += vec4(n, t);
  }
  oLight = A * uInv; oAlbedo = B * uInv; oGloss = C * uInv; oNormal = D * uInv;
}`;

// Smooths the light, never the ink: neighbours count only if they sit on the same surface.
const SMOOTH_FS = `#version 300 es
precision highp float;
uniform sampler2D uL, uG, uN; uniform int uStep;
layout(location = 0) out vec4 oL; layout(location = 1) out vec4 oG;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), lim = textureSize(uL, 0) - 1;
  vec4 l0 = texelFetch(uL, p, 0), g0 = texelFetch(uG, p, 0), n0 = texelFetch(uN, p, 0);
  float y0 = dot(l0.rgb, vec3(0.3, 0.6, 0.1)), z0 = dot(g0.rgb, vec3(0.3, 0.6, 0.1));
  vec4 l = vec4(0.0), g = vec4(0.0); float wl = 0.0, wg = 0.0;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    ivec2 q = clamp(p + ivec2(i, j) * uStep, ivec2(0), lim);
    vec4 ln = texelFetch(uL, q, 0), gn = texelFetch(uG, q, 0), nn = texelFetch(uN, q, 0);
    vec3 dn = nn.xyz - n0.xyz; float da = gn.a - g0.a;
    float w = exp(-float(i * i + j * j) * 0.28) * exp(-dot(dn, dn) * 9.0) * exp(-abs(da) * 8.0) * exp(-abs(nn.w - n0.w) * 0.8);
    float dy = dot(ln.rgb, vec3(0.3, 0.6, 0.1)) - y0, dz = dot(gn.rgb, vec3(0.3, 0.6, 0.1)) - z0;
    float a = w * exp(-dy * dy * 0.75), b = w * exp(-dz * dz * 2.0);
    l += ln * a; wl += a; g += vec4(gn.rgb, g0.a) * b; wg += b;
  }
  oL = l / wl; oG = vec4(g.rgb / wg, g0.a);
}`;

const GRADE_FS = `#version 300 es
precision highp float; uniform sampler2D uL, uA, uG; uniform float uExp; uniform int uMask; out vec4 o;
vec3 curve(vec3 x) { x *= uExp; vec3 y = x * (1.0 + x * 0.10) / (1.0 + x * 0.42); return pow(clamp(y, 0.0, 1.0), vec3(1.0 / 2.2)); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 a = texelFetch(uA, p, 0);
  if (uMask == 1) { o = vec4(vec3(a.a), 1.0); return; }
  if (uMask == 2) { o = vec4(vec3(clamp(1.0 - texelFetch(uG, p, 0).a / 1.6, 0.0, 1.0)), 1.0); return; }
  o = vec4(curve(a.rgb * texelFetch(uL, p, 0).rgb + texelFetch(uG, p, 0).rgb), 1.0);
}`;

const V3 = {
  add: (a, b) => a.map((v, i) => v + b[i]),
  sub: (a, b) => a.map((v, i) => v - b[i]),
  mul: (a, k) => a.map((v) => v * k),
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); },
};

/** Label atlas: art in RGB, punched holes in alpha. */
function labelAtlas(names, width) {
  const k = width / C_MM;
  const h = Math.round(H_MM * k);
  const data = new Uint8Array(width * h * names.length * 4);
  names.forEach((name, row) => {
    const art = Object.assign(document.createElement("canvas"), { width, height: h });
    const a = art.getContext("2d", { willReadFrequently: true });
    a.scale(1, h / (H_MM * k));
    paintLabel(a, name, k);
    const cut = Object.assign(document.createElement("canvas"), { width, height: h });
    const c = cut.getContext("2d", { willReadFrequently: true });
    c.fillStyle = "#fff"; c.fillRect(0, 0, width, h); c.scale(k, k); c.fillStyle = "#000";
    for (const d of holes(name)) { c.beginPath(); c.arc(d.x, d.y, d.r * 0.5, 0, TAU); c.fill(); }
    const pa = a.getImageData(0, 0, width, h).data;
    const pc = c.getImageData(0, 0, width, h).data;
    for (let i = 0; i < pa.length; i += 4) {
      const o = row * width * h * 4 + i;
      data[o] = pa[i]; data[o + 1] = pa[i + 1]; data[o + 2] = pa[i + 2]; data[o + 3] = pc[i];
    }
  });
  return { width, height: h * names.length, data };
}

function dotMap(names, width) {
  // Soft domes of powder: bright in the middle, gone at the rim.
  const k = width / C_MM;
  const h = Math.round(H_MM * k);
  const c = Object.assign(document.createElement("canvas"), { width, height: h * names.length });
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, width, h * names.length);
  names.forEach((name, row) => {
    x.save(); x.beginPath(); x.rect(0, row * h, width, h); x.clip(); x.translate(0, row * h); x.scale(k, k);
    x.globalCompositeOperation = "lighten"; // heaps meet, they do not pile up
    for (const d of holes(name)) {
      for (const wrap of [-C_MM, 0, C_MM]) {
        const edge = d.r * 1.1 + 0.32; const r = edge * 1.7; // powder spreads a little past the hole
        if (d.x + wrap < -r || d.x + wrap > C_MM + r) continue;
        const g = x.createRadialGradient(d.x + wrap, d.y, 0, d.x + wrap, d.y, r);
        g.addColorStop(0, "#fff"); g.addColorStop(0.38, "#c4c4c4"); g.addColorStop(0.59, "#686868"); g.addColorStop(0.75, "#2a2a2a"); g.addColorStop(1, "#000");
        x.fillStyle = g; x.fillRect(d.x + wrap - r, d.y - r, r * 2, r * 2);
      }
    }
    x.restore();
  });
  return c;
}

function noiseTile(size, seed) {
  const rnd = seeded(seed);
  const d = new Uint8Array(size * size * 4);
  for (let i = 0; i < d.length; i += 1) d[i] = rnd() * 256;
  return { width: size, height: size, data: d };
}

async function traceScene(options) {
  for (let attempt = 1; ; attempt += 1) {
    const r = await traceOnce(options);
    if (!r.lost || attempt === 3) return { ...r, attempt };
  }
}

async function traceOnce({ width, height, names, camera, tins, tracks, sun, spp, exposure, budgetMs }) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, alpha: false });
  gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend"); gl.getExtension("OES_texture_float_linear");
  const program = (fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  };
  const texture = (unit, src, { srgb = false, repeatS = true, repeatT = false, mono = false } = {}) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    const fmt = srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8;
    if (src.data) gl.texImage2D(gl.TEXTURE_2D, 0, fmt, src.width, src.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, src.data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, fmt, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeatS ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeatT ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return t;
  };
  const trace = program(TRACE_FS); const grade = program(GRADE_FS);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  texture(0, labelAtlas(names, 2048), { srgb: true });
  const lids = Object.assign(document.createElement("canvas"), { width: 512 * names.length, height: 512 });
  const lx = lids.getContext("2d");
  names.forEach((n, i) => { lx.save(); lx.beginPath(); lx.rect(i * 512, 0, 512, 512); lx.clip(); lx.translate(i * 512, 0); paintLid(lx, n, 512); lx.restore(); });
  texture(1, lids, { srgb: true, repeatS: false });
  texture(2, dotMap(names, 1600));
  texture(3, noiseTile(256, 7), { repeatT: true });

  const W = canvas.width; const H = canvas.height;
  const target = (count) => {
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    const maps = [];
    for (let i = 0; i < count; i += 1) {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
      maps.push(t);
    }
    gl.drawBuffers(maps.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { fb, maps };
  };
  const main = target(4);
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);

  gl.useProgram(trace);
  const U = (n) => gl.getUniformLocation(trace, n);
  ["uLabel", "uLid", "uDots", "uNoise"].forEach((n, i) => gl.uniform1i(U(n), i));
  const zAxis = V3.norm(V3.sub(camera.target, camera.pos));
  const xAxis = V3.norm(V3.cross(zAxis, [0, 1, 0])); const yAxis = V3.cross(xAxis, zAxis);
  gl.uniform2f(U("uRes"), W, H);
  gl.uniform3fv(U("uCam"), camera.pos); gl.uniform3fv(U("uX"), xAxis); gl.uniform3fv(U("uY"), yAxis); gl.uniform3fv(U("uZ"), zAxis);
  gl.uniform3f(U("uLens"), 0.5 / Math.tan((camera.fov * Math.PI) / 360), camera.shift?.[0] || 0, camera.shift?.[1] || 0);
  gl.uniform3fv(U("uSun"), V3.norm(sun)); gl.uniform1f(U("uFloorGain"), 0.86);
  const lin = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  gl.uniform3fv(U("uO"), tins.flatMap((t) => t.o)); gl.uniform3fv(U("uA"), tins.flatMap((t) => t.a));
  gl.uniform3fv(U("uF"), tins.flatMap((t) => t.f)); gl.uniform3fv(U("uB"), tins.flatMap((t) => V3.cross(t.a, t.f)));
  gl.uniform3fv(U("uTO"), tracks.flatMap((t) => t.end)); gl.uniform3fv(U("uTD"), tracks.flatMap((t) => t.dir));
  gl.uniform3fv(U("uTA"), tracks.flatMap((t) => t.axis)); gl.uniform3fv(U("uTC"), tracks.flatMap((t) => t.powder));
  gl.uniform2fv(U("uTP"), tracks.flatMap((t) => [t.phase, t.turn]));
  gl.uniform3fv(U("uLidCol"), names.flatMap((n) => lin(SPICES[n].lid)));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST);

  const started = performance.now(); const step = 2; let done = 0; const bands = 8; const one = new Float32Array(4);
  while (done < spp) {
    gl.uniform1i(U("uFirst"), done); gl.uniform1i(U("uSpp"), step); gl.uniform1f(U("uInv"), 1 / 64);
    for (let b = 0; b < bands; b += 1) {
      const y0 = Math.floor((b * H) / bands); const y1 = Math.floor(((b + 1) * H) / bands);
      gl.scissor(0, y0, W, y1 - y0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, y0, 1, 1, gl.RGBA, gl.FLOAT, one);
    }
    done += step;
    await new Promise((r) => setTimeout(r, 0));
    if (gl.isContextLost()) return { lost: true, spp: done };
    if (performance.now() - started > budgetMs) break;
  }
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  // Turn sums into averages while smoothing: every map shares the same scale, so weights cancel out.
  const bind = (prog, name, unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(gl.getUniformLocation(prog, name), unit); };
  const scale = 64 / done; // main maps hold sum/64
  const mean = program(`#version 300 es
precision highp float; uniform sampler2D a, b, c, d; uniform float k;
layout(location = 0) out vec4 A; layout(location = 1) out vec4 B; layout(location = 2) out vec4 C; layout(location = 3) out vec4 D;
void main() { ivec2 p = ivec2(gl_FragCoord.xy); A = texelFetch(a, p, 0) * k; B = texelFetch(b, p, 0) * k; C = texelFetch(c, p, 0) * k; D = texelFetch(d, p, 0) * k; }`);
  const avg = target(4); gl.useProgram(mean); gl.uniform1f(gl.getUniformLocation(mean, "k"), scale);
  ["a", "b", "c", "d"].forEach((n, i) => bind(mean, n, 8 + i, main.maps[i]));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const smoothing = program(SMOOTH_FS);
  let light = avg.maps[0]; let gloss = avg.maps[2];
  for (const step of [1, 2]) {
    const out = target(2); gl.useProgram(smoothing);
    bind(smoothing, "uL", 8, light); bind(smoothing, "uG", 9, gloss); bind(smoothing, "uN", 10, avg.maps[3]);
    gl.uniform1i(gl.getUniformLocation(smoothing, "uStep"), step);
    gl.drawArrays(gl.TRIANGLES, 0, 3); [light, gloss] = out.maps;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(grade); gl.viewport(0, 0, W, H);
  bind(grade, "uL", 8, light); bind(grade, "uA", 9, avg.maps[1]); bind(grade, "uG", 10, gloss);
  gl.uniform1f(gl.getUniformLocation(grade, "uExp"), exposure);
  const shot = (mask) => {
    gl.uniform1i(gl.getUniformLocation(grade, "uMask"), mask);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
    const c = Object.assign(document.createElement("canvas"), { width: W, height: H });
    c.getContext("2d", { willReadFrequently: true }).drawImage(canvas, 0, 0);
    return c;
  };
  const picture = shot(0); const sunOnFloor = shot(1); const rollingTin = shot(2);
  return { picture, sunOnFloor, rollingTin, lost: gl.isContextLost(), spp: done, ms: Math.round(performance.now() - started) };
}
