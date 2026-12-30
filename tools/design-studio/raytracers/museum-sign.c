// Path tracer for the dock signs. Blocks with basins cut into the front face. Millimetres, y up, z toward the viewer.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
typedef struct { float x, y, z; } V;
static inline V v3(float x, float y, float z) { return (V){x, y, z}; }
static inline V add(V a, V b) { return v3(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v3(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v3(a.x * s, a.y * s, a.z * s); }
static inline V had(V a, V b) { return v3(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline V norm(V a) { return mul(a, 1.f / sqrtf(dot(a, a))); }
static inline V mix(V a, V b, float t) { return add(mul(a, 1 - t), mul(b, t)); }
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float sm(float a, float b, float x) { float t = clampf((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
#define PI 3.14159265f

/* ---------- textures ---------- */
typedef struct { int w, h, c; float *d; } Tex;
static Tex load(const char *f) { Tex t = {0}; FILE *p = fopen(f, "rb"); if (!p) { fprintf(stderr, "no %s\n", f); exit(1); } char m[3]; int mx; if (fscanf(p, "%2s %d %d %d", m, &t.w, &t.h, &mx) != 4) exit(1); fgetc(p); t.c = m[1] == '6' ? 3 : 1; size_t n = (size_t)t.w * t.h * t.c; unsigned char *b = malloc(n); if (fread(b, 1, n, p) != n) exit(1); fclose(p); t.d = malloc(n * 4); for (size_t i = 0; i < n; i++) { float e = b[i] / 255.f; t.d[i] = t.c == 3 ? (e <= .04045f ? e / 12.92f : powf((e + .055f) / 1.055f, 2.4f)) : e; } free(b); return t; }
static V tex3(const Tex *t, float u, float v) { u = clampf(u, 0, 1) * t->w - .5f; v = clampf(v, 0, 1) * t->h - .5f; int x = floorf(u), y = floorf(v); float fx = u - x, fy = v - y; V s = {0, 0, 0}; for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { int a = x + i, b = y + j; a = a < 0 ? 0 : a >= t->w ? t->w - 1 : a; b = b < 0 ? 0 : b >= t->h ? t->h - 1 : b; float w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy); const float *p = t->d + ((size_t)b * t->w + a) * t->c; s.x += p[0] * w; s.y += p[t->c > 1 ? 1 : 0] * w; s.z += p[t->c > 1 ? 2 : 0] * w; } return s; }
static Tex PHOTO, ENV, INK; static float INKPX = 2, INKX = 0, INKY = 0; // lettering, INKPX pixels per mm of the front face

/* ---------- noise ---------- */
static float h2(int x, int y, int s) { unsigned n = (unsigned)x * 374761393u + (unsigned)y * 668265263u + (unsigned)s * 2147483647u; n = (n ^ (n >> 13)) * 1274126177u; return ((n ^ (n >> 16)) & 0xffffff) / 16777216.f; }
static float vn(float x, float y, int s) { int i = floorf(x), j = floorf(y); float fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); return (h2(i, j, s) * (1 - fx) + h2(i + 1, j, s) * fx) * (1 - fy) + (h2(i, j + 1, s) * (1 - fx) + h2(i + 1, j + 1, s) * fx) * fy; }
static float fbm(float x, float y, int s) { return .5f * vn(x, y, s) + .25f * vn(2.03f * x + 5, 2.03f * y, s + 1) + .125f * vn(4.1f * x, 4.1f * y + 3, s + 2) + .125f * vn(8.3f * x, 8.3f * y, s + 3); }

/* ---------- blocks and basins ---------- */
typedef struct { float x0, x1, y0, y1, a, b, c, ys, d2; int open; } Cell; // depth = a + b*y + c*x below ys, d2 above it
typedef struct { V o; float cs, sn, W, H, T, seed; int nc, kind; Cell c[5]; } Block;
enum { FRONT, LEFT, RIGHT, BACK, TOPF, BOTTOM, WX0, WX1, WY0, WY1, FLOOR };
enum { SIGN, FOOT, CHIPB, CHIPS, CHIPE };
static Block B[8]; static int nB;
static inline float depth(const Cell *c, float x, float y) { return y < c->ys ? c->a + c->b * y + c->c * x : c->d2; }
static inline V dirL(const Block *b, V d) { return v3(d.x * b->cs + d.z * b->sn, d.y, -d.x * b->sn + d.z * b->cs); }
static inline V dirW(const Block *b, V d) { return v3(d.x * b->cs - d.z * b->sn, d.y, d.x * b->sn + d.z * b->cs); }
typedef struct { float t; int b, part, cell; V l, n; } Hit; // l, n in block space
static int cellHit(const Cell *c, V o, V d, float eps, float *T, int *part) { float best = 1e20f; int p = -1; // -1: leaves through the opening
  if (d.z > 0) { float t = -o.z / d.z; if (t > 0) best = t; }
  if (d.x < 0) { float t = (c->x0 - o.x) / d.x; if (t > eps && t < best) { best = t; p = WX0; } } else if (d.x > 0) { float t = (c->x1 - o.x) / d.x; if (t > eps && t < best) { best = t; p = WX1; } }
  if (!c->open) { if (d.y < 0) { float t = (c->y0 - o.y) / d.y; if (t > eps && t < best) { best = t; p = WY0; } } else if (d.y > 0) { float t = (c->y1 - o.y) / d.y; if (t > eps && t < best) { best = t; p = WY1; } } }
  { float k = d.z + c->b * d.y + c->c * d.x, f = o.z + c->a + c->b * o.y + c->c * o.x; if (k < 0) { float t = -f / k; if (t > eps && t < best && o.y + d.y * t < c->ys) { best = t; p = FLOOR; } } }
  if (c->ys < 1e8f && d.z < 0) { float t = -(o.z + c->d2) / d.z; if (t > eps && t < best && o.y + d.y * t >= c->ys) { best = t; p = FLOOR; } }
  *T = best; *part = p; return p >= 0; }
static int hitBlock(const Block *b, V ro, V rd, float tmax, Hit *H, int id) { V o = dirL(b, sub(ro, b->o)), d = dirL(b, rd);
  if (o.z < 0 && o.z > -b->T && o.x > 0 && o.x < b->W && o.y > 0 && o.y < b->H) { // inside: the air of a basin
    for (int i = 0; i < b->nc; i++) { const Cell *c = &b->c[i]; if (o.x >= c->x0 && o.x <= c->x1 && o.y >= c->y0 && o.y <= c->y1) { float t; int p; if (cellHit(c, o, d, 1e-3f, &t, &p) && t < tmax) { H->t = t; H->b = id; H->part = p; H->cell = i; H->l = add(o, mul(d, t)); return 1; } return 0; } }
    return 0; }
  float tn = -1e20f, tf = 1e20f; int f = 0; const float lo[3] = {0, 0, -b->T}, hi[3] = {b->W, b->H, 0}, oo[3] = {o.x, o.y, o.z}, dd[3] = {d.x, d.y, d.z}; static const int F0[3] = {LEFT, BOTTOM, BACK}, F1[3] = {RIGHT, TOPF, FRONT};
  for (int k = 0; k < 3; k++) { if (fabsf(dd[k]) < 1e-9f) { if (oo[k] < lo[k] || oo[k] > hi[k]) return 0; continue; } float a = (lo[k] - oo[k]) / dd[k], c = (hi[k] - oo[k]) / dd[k]; int fa = F0[k]; if (a > c) { float s = a; a = c; c = s; fa = F1[k]; } if (a > tn) { tn = a; f = fa; } if (c < tf) tf = c; }
  if (tn > tf || tn < 1e-3f || tn >= tmax) return 0; V p = add(o, mul(d, tn));
  if (f == FRONT) for (int i = 0; i < b->nc; i++) { const Cell *c = &b->c[i]; if (p.x > c->x0 && p.x < c->x1 && p.y > c->y0 && p.y < c->y1) { float t; int q; p.z = 0; if (cellHit(c, p, d, 0, &t, &q) && tn + t < tmax) { H->t = tn + t; H->b = id; H->part = q; H->cell = i; H->l = add(p, mul(d, t)); return 1; } return 0; } }
  H->t = tn; H->b = id; H->part = f; H->cell = -1; H->l = p; return 1; }
static int hitAll(V o, V d, float tmax, Hit *H) { H->t = tmax; H->b = -1; Hit h; for (int i = 0; i < nB; i++) if (hitBlock(&B[i], o, d, H->t, &h, i)) *H = h; return H->b >= 0; }
static V faceN(const Block *b, const Hit *h) { switch (h->part) { case FRONT: return v3(0, 0, 1); case BACK: return v3(0, 0, -1); case LEFT: case WX1: return v3(-1, 0, 0); case RIGHT: case WX0: return v3(1, 0, 0); case TOPF: case WY0: return v3(0, 1, 0); case BOTTOM: case WY1: return v3(0, -1, 0); } const Cell *c = &b->c[h->cell]; if (h->l.y >= c->ys) return v3(0, 0, 1); return norm(v3(c->c, c->b, 1)); }

/* ---------- light ---------- */
static V SUN = {.299f, .839f, .455f}, ESUN = {1.19f, 1.15f, 1.06f}, SU, SV; static float SOFT = .0047f, MULL = 0; static int ENVK = 0; static float ENVG = 1;
#define XL -1330.f
#define XR 1070.f
#define YT 6900.f
#define CAMY 1790.f
static V photoAt(float X, float Y, float Z) { float z = -Z; if (z < 1200) z = 2400 - z; float u = 1599.4f + 2911 * X / z, v = 1938 - 2911 * (Y - CAMY) / z; return tex3(&ENV, u / 2960, v / 4032); }
static float GX = 1, GL = 1.0f, GD = .16f;
static V env(V p, V d) {
  if (ENVK == 3) { float g = d.y; if (g > 0) { V sky = mix(v3(.52f, .60f, .66f), v3(.17f, .29f, .46f), powf(g, .55f)); float tree = sm(.20f, .11f, g + .05f * (vn(atan2f(d.x, d.z) * 9, 1, 301) - .5f)); return mul(mix(sky, v3(.060f, .072f, .045f), tree), ENVG); }
    float t = 1500 / fmaxf(-g, .02f), X = d.x * t, Z = d.z * t; float q = X + .16f * (Z - 4700) + 260 * (vn(X * .0012f, Z * .0007f, 303) - .5f); float s = GX > .5f ? sm(700, 1900, q) * sm(4300, 2900, q) : GX < -.5f ? sm(-1300, 100, q) * sm(2100, 900, q) : sm(500, 1300, q) * sm(2700, 1700, q); if (Z < 0) s = .5f; float far = sm(9000, 16000, Z); float eb = 1 / fmaxf(ESUN.x, 1e-3f); V gr = mul(v3(1.f, .93f * (.72f * ESUN.y * eb + .28f), .84f * (.72f * ESUN.z * eb + .28f)), GD + (GL - GD) * s); return mul(mix(gr, v3(.10f, .10f, .07f), far), ENVG); }
  if (ENVK == 1) { float g = clampf(d.y, -1, 1); V sky = mix(v3(.40f, .50f, .58f), v3(.17f, .29f, .46f), powf(fmaxf(g, 0), .6f)), gr = v3(.30f, .245f, .19f); V e = mix(gr, sky, sm(-.12f, .10f, g)); return mul(e, ENVG); }
  if (ENVK == 2) { float g = d.y; float k = .30f + .55f * sm(-.2f, 1, g) + 1.5f * sm(.80f, .97f, dot(d, norm(v3(-.5f, .75f, .45f)))) ; if (d.z > .9f) { float a = d.x / d.z, b = d.y / d.z; k += 9 * sm(.003f, -.003f, a - .004f - .45f * (b + .098f)) * sm(-.075f, -.069f, a) * sm(-.060f, -.066f, b) * sm(-.165f, -.159f, b); } return mul(v3(k, k * .99f, k * .97f), ENVG); }
  float t = 1e20f, q; if (d.x < 0) t = (XL - p.x) / d.x; else if (d.x > 0) t = (XR - p.x) / d.x; if (d.y < 0) { q = -p.y / d.y; if (q < t) t = q; } else if (d.y > 0) { q = (YT - p.y) / d.y; if (q < t) t = q; }
  if (t < 0) t = 0; V h = add(p, mul(d, t)); h.z = clampf(h.z, -40000, 37000); V c = photoAt(h.x, h.y, h.z); if (h.x > XR - 1 && h.y > 1 && h.y < YT - 1) { float ph = fmodf(-h.z + 90000 - MULL, 1800); float bar = ph < 190 ? 1 : 0; c = bar ? v3(.20f, .25f, .27f) : mix(c, v3(1.15f, 1.25f, 1.22f), .55f); } float L = .2126f * c.x + .7152f * c.y + .0722f * c.z; return mul(c, ENVG * (1 + 1.6f * sm(.55f, .95f, L))); }

/* ---------- materials ---------- */
typedef struct { V kd, f0; float a; V n; float sun; } Mat;
static float RELIEF = 3.5f, MACRO = 0, BEV = 2.2f, WEAR = 1;
static float ink(const Block *b, float x, float y) { if (b->kind != SIGN) return 0; float u = (x - INKX) * INKPX / INK.w, v = 1 - (y - INKY) * INKPX / INK.h; if (u < 0 || u > 1 || v < 0 || v > 1) return 0; return tex3(&INK, u, v).x; }
static void bronze(const Block *b, V l, float u, float v, Mat *m, V tu, V tv, float green, float edge, int side) { // u across the grain, v along it; edge: 0 on the face, 1 on a worn arris
  u += b->seed; v += b->seed * 1.7f; float big = fbm(u * .0042f + 3, v * .0024f, 11), run = fbm(u * .019f, v * .0085f, 27), mott = .42f * run + .58f * fbm(u * .115f, v * .080f, 21), cloud = fbm(u * .085f, v * .060f, 25), grit = vn(u * 1.1f, v * 1.1f, 35), hair = .5f;
  if (MACRO) { u -= b->seed; v -= b->seed * 1.7f; big = fbm(u * .011f + 3, v * .006f, 11); run = fbm(u * .05f, v * .03f, 27); cloud = fbm(u * .19f, v * .15f, 25); mott = .6f * run + .4f * cloud; grit = vn(u * 2.4f, v * 2.4f, 35); hair = .5f + .35f * (vn(u * 5.f, v * .018f, 31) - .5f); }
  float old = MACRO ? sm(.30f, .70f, .50f * big + .50f * mott + .22f * (cloud - .5f)) : .30f + .70f * sm(.22f, .60f, .62f * big + .38f * mott + .10f * (cloud - .5f)); // 0 rubbed metal, 1 brown skin
  V rub = MACRO ? v3(.70f, .505f, .265f) : v3(.60f, .405f, .205f), skin = MACRO ? v3(.345f, .225f, .120f) : v3(.288f, .176f, .090f); m->f0 = mul(mix(rub, skin, old), 1 + .14f * (hair - .5f) + .16f * (cloud - .5f)); m->kd = mul(mix(v3(.020f, .0125f, .006f), v3(.045f, .029f, .0165f), old), .9f + .3f * grit); m->a = MACRO ? .46f + .10f * old + .08f * (cloud - .5f) : side ? .20f + .10f * old : .36f + .10f * old + .05f * (cloud - .5f);
  float g = sm(.52f, .80f, green + .55f * (mott - .5f) + .35f * (grit - .5f)); m->kd = mix(m->kd, mul(v3(.17f, .33f, .285f), .8f + .4f * grit), g); m->f0 = mix(m->f0, v3(.05f, .05f, .05f), g); m->a = m->a + (.75f - m->a) * g;
  m->f0 = mix(m->f0, v3(.90f, .70f, .42f), edge); m->kd = mix(m->kd, v3(.01f, .006f, .003f), edge); m->a = m->a + (.30f - m->a) * edge;
  float w = ((vn(u * .55f, v * .5f, 41) - .5f) * .06f + (vn(u * 2.1f, v * 1.9f, 43) - .5f) * .06f) * (side ? .5f : 1);
  if (MACRO) { w = (vn(u * 4.3f, v * .010f, 41) - .5f) * .20f + (vn(u * 7.7f, v * .022f + 3 * vn(u * .3f, 1, 47), 43) - .5f) * .22f + (vn(u * .23f, v * .004f, 49) - .5f) * .05f; float pit = vn(u * 1.3f, v * 1.3f, 58) * vn(u * .21f, v * .21f, 59); m->a -= .10f; if (pit > .74f) { m->f0 = mul(m->f0, .35f); m->kd = mul(m->kd, .6f); } } m->n = norm(add(m->n, add(mul(tu, w * (1 - g)), mul(tv, (vn(u * .4f, v * .4f, 45) - .5f) * .03f)))); (void)b; (void)l; }
static float hole(float x, float y, float *gx, float *gy) { // blowholes left by the casting: round, mostly tiny, in loose clusters
  const float C = 4.4f; float best = 0; *gx = *gy = 0; int i0 = floorf(x / C), j0 = floorf(y / C);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { int a = i0 + i, b = j0 + j; float cx = (a + h2(a, b, 201)) * C, cy = (b + h2(a, b, 202)) * C, cl = vn(cx * .035f, cy * .05f, 203); if (h2(a, b, 204) > .03f + .50f * sm(.55f, .85f, cl)) continue;
    float q = h2(a, b, 205), r = .15f + .62f * q * q * q, dx = x - cx, dy = y - cy, d = sqrtf(dx * dx + dy * dy * (1 + .8f * h2(a, b, 206))) / (r * (1 + .5f * (vn(x * 3.1f, y * 3.1f, 207) - .5f))), k = sm(1, .5f, d); if (k > best) { best = k; *gx = dx / r; *gy = dy / r; } }
  return best; }
static float PEEN = 1, HAIR = 1, AL = .15f, SK = 1, PC = 2.3f, PA = .85f, LIP = 6.5f;
static float grains(float x, float y, float *gx, float *gy) { // close-packed rounded grains, the way a sand-cast plaque looks between its letters; returns 0 in the seams, 1 on a grain
  x /= PC; y /= PC; int i0 = floorf(x), j0 = floorf(y); float d1 = 9, d2 = 9, bx = 0, by = 0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { int a = i0 + i, b = j0 + j; float dx = x - (a + .5f + .86f * (h2(a, b, 231) - .5f)), dy = y - (b + .5f + .86f * (h2(a, b, 232) - .5f)), d = sqrtf(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; bx = dx; by = dy; } else if (d < d2) d2 = d; }
  float seam = sm(0, .22f, d2 - d1), k = sm(.05f, .55f, d1); *gx = bx / (d1 + 1e-4f) * k * seam; *gy = by / (d1 + 1e-4f) * k * seam; return seam; }
static void plate(V l, Mat *m, float edge, float out, float ink1) { float x = l.x, y = l.y; // out: mm from the basin's edge; the first few are a flat, rubbed lip
  float big = fbm(x * .0068f + 3, y * .010f, 211), mid = fbm(x * .030f, y * .038f, 213), grit = fbm(x * 1.3f, y * 1.3f, 219), lip = sm(LIP + .35f, LIP - .35f, out);
  float gx, gy, top = grains(x + 1.2f * (vn(x * .5f, y * .5f, 235) - .5f), y + 1.2f * (vn(x * .5f + 9, y * .5f, 235) - .5f), &gx, &gy);
  float old = clampf(.55f + SK * (1.3f * (big - .47f) + .8f * (mid - .47f)) + .16f * (grit - .47f), 0, 1); old = mix(v3(old, 0, 0), v3(old * .35f, 0, 0), lip).x; float hi = top * (1 - .55f * sqrtf(gx * gx + gy * gy)); hi = hi + (1 - hi) * lip;
  V gold = v3(.80f, .56f, .29f), skin = v3(.250f, .150f, .075f), seam = v3(.075f, .046f, .026f); V f = mix(gold, skin, clampf(old + .35f * (1 - hi), 0, 1)); m->f0 = mul(mix(seam, f, .15f + .85f * hi), 1 + .10f * (grit - .47f)); m->kd = mul(mix(v3(.034f, .021f, .012f), v3(.022f, .014f, .007f), hi), .85f + .35f * grit); m->a = AL + .12f * old + .12f * (1 - hi);
  float am = PA * (1 - lip), step = lip * (1 - lip) * 4; float wx = gx * am + (vn(x * .025f, y * .03f, 225) - .5f) * .05f * PEEN + (vn(x * 2.2f, y * 2.2f, 241) - .5f) * .05f, wy = gy * am + (vn(x * .028f + 40, y * .035f, 225) - .5f) * .05f * PEEN + (vn(x * 2.2f + 7, y * 2.2f, 243) - .5f) * .05f; (void)step; (void)ink1;
  m->f0 = mix(m->f0, v3(.90f, .70f, .42f), edge); m->kd = mix(m->kd, v3(.01f, .006f, .003f), edge); m->a = m->a + (.24f - m->a) * edge; m->n = norm(add(m->n, v3(wx, wy, 0))); }
static void verdigris(float u, float v, Mat *m, V tu, V tv, float edge, float seed) { // standing green, streaked downward
  u += seed; v += seed * 1.3f;
  float big = fbm(u * .009f + 7, v * .0045f + 2, 51), run = fbm(u * .055f, v * .006f, 57), sp = fbm(u * .16f, v * .16f, 63), gr = vn(u * .9f, v * .9f, 67);
  float crust = 0; if (MACRO) { run = fbm(u * .055f, v * .010f, 57); sp = .5f * fbm(u * .13f, v * .11f, 63) + .5f * fbm(u * .55f, v * .55f, 64); gr = .5f * vn(u * 1.9f, v * 1.9f, 67) + .5f * vn(u * 4.1f, v * 4.1f, 68); crust = .55f; }
  float k = clampf(.5f + 1.15f * (big - .47f) + .75f * (run - .47f) + (.55f + .5f * crust) * (sp - .47f) + (.10f + .5f * crust) * (gr - .5f), 0, 1);
  V dark = v3(.090f, .165f, .150f), base = v3(.200f, .380f, .350f), chalk = v3(.49f, .60f, .56f), metal = v3(.115f, .070f, .040f);
  V c = k < .5f ? mix(dark, base, sm(.10f, .5f, k)) : mix(base, chalk, sm(.5f, .95f, k)); float bare = sm(.60f, .78f, 1 - k + .35f * (edge) - .12f + .18f * (sp - .5f)) * .85f; c = mix(c, metal, bare);
  m->kd = c; m->f0 = mix(v3(.035f, .038f, .036f), v3(.30f, .19f, .11f), bare); m->a = .78f - .34f * bare; m->n = norm(add(m->n, add(mul(tu, (vn(u * .45f, v * .45f, 71) - .5f) * .16f + (vn(u * 1.7f, v * 1.7f, 72) - .5f) * .12f), mul(tv, (vn(u * .45f + 9, v * .45f, 73) - .5f) * .16f + (vn(u * 1.7f + 4, v * 1.7f, 74) - .5f) * .12f)))); }
static void material(const Hit *h, Mat *m) { const Block *b = &B[h->b]; V n = faceN(b, h), l = h->l; m->n = n; m->sun = 1;
  if (b->kind == FOOT || b->kind == CHIPS) { float u = h->part == FRONT || h->part == TOPF ? l.x : l.z, v = h->part == TOPF ? l.z : l.y; float s = vn(u * .9f, v * .9f, 81), t = fbm(u * .03f, v * .03f, 83), f = vn(u * 2.3f, v * 2.3f, 87); float k = .034f * (.75f + .5f * t + .35f * (s - .5f)) + (f > .86f ? .05f * (f - .86f) / .14f : 0); m->kd = v3(k * .92f, k, k * 1.10f); m->f0 = v3(.045f, .045f, .046f); m->a = .30f; }
  else if (b->kind == CHIPE) { m->kd = v3(.80f, .79f, .755f); m->f0 = v3(.045f, .045f, .045f); m->a = .0045f; m->n = norm(add(n, v3((fbm(l.x * .05f, l.y * .05f, 91) - .5f) * .012f, (fbm(l.x * .05f + 7, l.y * .05f, 93) - .5f) * .012f, 0))); }
  else { float green = 0, ed = 1e9f, W3 = MACRO ? 1.6f : 3.4f; if (h->part <= BOTTOM) { if (h->part != LEFT && h->part != RIGHT) ed = fminf(ed, fminf(l.x, b->W - l.x)); if (h->part != TOPF && h->part != BOTTOM) ed = fminf(ed, fminf(l.y, b->H - l.y)); if (h->part != FRONT && h->part != BACK) ed = fminf(ed, -l.z); }
    if (h->part == FRONT) for (int i = 0; i < b->nc; i++) { const Cell *c = &b->c[i]; float dx = fmaxf(c->x0 - l.x, l.x - c->x1), dy = fmaxf(c->y0 - l.y, l.y - c->y1), e = fmaxf(dx, dy); if (dx > 0 && dy > 0) e = sqrtf(dx * dx + dy * dy); ed = fminf(ed, e); } else if (h->part >= WX0 && h->part <= WY1) ed = -l.z;
    ed = sm(W3, 0, ed + W3 * .7f * (vn(l.x * .22f + l.z * .2f, l.y * .22f, 99) - .5f)) * .9f;
    if (h->part == FRONT || h->part == TOPF) { for (int i = 0; i < b->nc; i++) { const Cell *c = &b->c[i]; float dx = fmaxf(c->x0 - l.x, l.x - c->x1), below = c->y0 - l.y, dy = fmaxf(below, l.y - c->y1), e = fmaxf(dx, dy); green = fmaxf(green, .42f * expf(-fmaxf(e, 0) / 9.f)); if (l.x > c->x0 && l.x < c->x1 && below > 0) green = fmaxf(green, .60f * expf(-below / 70.f) * (vn(l.x * .11f, 1, 95) > .45f ? 1 : .55f)); } }
    if (h->part == FLOOR) { const Cell *c = &b->c[h->cell]; float e = fminf(fminf(l.x - c->x0, c->x1 - l.x), fminf(l.y - c->y0, c->y1 - l.y)); verdigris(l.x, l.y, m, v3(1, 0, 0), v3(0, 1, 0), MACRO ? sm(3, 0, e) : sm(10, 0, e), b->seed); }
    else if (h->part >= WX0) { float z = -l.z; const Cell *c = &b->c[h->cell]; float D = depth(c, l.x, l.y); int side = h->part <= WX1; float v = side ? l.y : l.x; V tu = v3(0, 0, 1), tv = side ? v3(0, 1, 0) : v3(1, 0, 0); float line = z / (D + 1e-3f) + .34f * (fbm(v * (MACRO ? .09f : .016f), z * .01f, 103) - .5f) + .16f * (vn(v * (MACRO ? .5f : .11f), z * .1f, 105) - .5f), g = sm(.24f, .46f, line); Mat mv = *m; bronze(b, l, l.z, v, m, tu, tv, .30f, ed, 0); verdigris(z * 1.7f + 300, v, &mv, tu, tv, 0, b->seed); m->kd = mix(m->kd, mv.kd, g); m->f0 = mix(m->f0, mv.f0, g); m->a = m->a + (mv.a - m->a) * g; m->n = norm(mix(m->n, mv.n, g)); }
    else if (h->part == FRONT && MACRO) { float drip = 0; if (b->kind == CHIPB) drip = 1.2f * sm(42, 92, l.x + (60 - l.y) + 34 * (fbm(l.x * .09f, l.y * .06f, 151) - .5f)); for (int i = 0; i < b->nc; i++) { const Cell *c = &b->c[i]; float below = c->y0 - l.y; if (below > 0 && l.x > c->x0 - 1 && l.x < c->x1 + 1) { float s1 = vn(l.x * .10f, l.y * .004f, 131), s2 = vn(l.x * .55f, l.y * .010f, 133), len = 4 + 62 * powf(s1, 3) + 10 * s2 * s1; if (b->kind == SIGN) len *= sm(-1.5f, 13 + 12 * s2, fminf(l.x - c->x0, c->x1 - l.x)); drip = sm(1.15f, .35f, below / fmaxf(len, .05f)) * (.55f + .45f * s2); } } { float out = 1e9f; for (int i = 0; i < b->nc; i++) { const Cell *c = &b->c[i]; out = fminf(out, fmaxf(fmaxf(c->x0 - l.x, l.x - c->x1), fmaxf(c->y0 - l.y, l.y - c->y1))); } plate(b->kind == SIGN ? l : v3(l.x + 610, l.y + 95, 0), m, ed, out, 0);
      if (out < LIP + .9f && out > LIP - .9f) { const Cell *c = &b->c[0]; float t = (out - LIP) / .9f, w = 1 - t * t; V q = fmaxf(c->x0 - l.x, l.x - c->x1) > fmaxf(c->y0 - l.y, l.y - c->y1) ? v3(l.x < c->x0 ? -1 : 1, 0, 0) : v3(0, l.y < c->y0 ? -1 : 1, 0); m->n = norm(add(m->n, mul(q, .9f * w))); m->f0 = mix(m->f0, v3(.86f, .64f, .36f), .75f * w); } } float n1 = fbm(l.x * .4f, l.y * .3f, 135); drip = clampf(drip * (.55f + .9f * n1), 0, .9f); m->kd = mix(m->kd, mul(v3(.19f, .33f, .295f), .8f + .4f * n1), drip); m->f0 = mix(m->f0, v3(.05f, .05f, .05f), drip); m->a += (.75f - m->a) * drip; }
    else if (h->part == FRONT) { bronze(b, l, l.x, l.y, m, v3(1, 0, 0), v3(0, 1, 0), green * WEAR, ed, 0); float q = l.x + 2.2f * vn(l.y * .02f, 1, 141) + b->seed, a1 = vn(q * .19f, 2, 143), len = 90 + 900 * powf(vn(q * .05f, 5, 145), 2); float d = sm(.70f, .86f, a1) * sm(len, len * .25f, b->H - l.y) * (.35f + .5f * vn(l.x * .3f, l.y * .05f, 147)); m->kd = mix(m->kd, v3(.15f, .27f, .235f), d); m->f0 = mix(m->f0, v3(.05f, .05f, .05f), d); }
    else if (h->part == TOPF) bronze(b, l, l.z, l.x, m, v3(0, 0, 1), v3(1, 0, 0), .3f, ed, 0);
    else bronze(b, l, l.z + 900, l.y, m, v3(0, 0, 1), v3(0, 1, 0), .10f + .4f * sm(180, 0, l.y), ed, 1);
    if (h->part == FLOOR || h->part == FRONT) { float k = ink(b, l.x, l.y); if (k > .5f) { float e = 1.2f / INKPX * (MACRO ? 1.5f : 1); float gx = ink(b, l.x + e, l.y) - ink(b, l.x - e, l.y), gy = ink(b, l.x, l.y + e) - ink(b, l.x, l.y - e); m->n = norm(add(n, v3(-gx * .9f + (fbm(l.x * .06f, l.y * .06f, 97) - .5f) * .03f, -gy * .9f + (fbm(l.x * .06f + 5, l.y * .06f, 98) - .5f) * .03f, 0))); m->kd = v3(.84f, .83f, .79f); m->f0 = v3(.045f, .045f, .045f); m->a = .10f; }
      else { V s = dirL(b, SUN); if (s.z > .02f) { float rel = MACRO ? RELIEF : l.y < 300 ? .7f : l.x < 165 ? 2.f : RELIEF; int ns = MACRO ? 40 : 5; for (int i = 1; i <= ns; i++) { float z = rel * i / ns; if (ink(b, l.x + s.x / s.z * z, l.y + s.y / s.z * z) > .5f) { m->sun = 0; break; } } } } } }
  // edges are eased, so each one carries a line of light
  float r = BEV; V p = l; V bn = m->n; if (h->part <= BOTTOM) { V a = {0, 0, 0}; if (h->part != LEFT && h->part != RIGHT) { a.x += p.x < r ? -(1 - p.x / r) : p.x > b->W - r ? (1 - (b->W - p.x) / r) : 0; } if (h->part != TOPF && h->part != BOTTOM) { a.y += p.y < r ? -(1 - p.y / r) : p.y > b->H - r ? (1 - (b->H - p.y) / r) : 0; } if (h->part != FRONT && h->part != BACK) { a.z += p.z > -r ? (1 + p.z / r) : 0; }
    if (h->part == FRONT) for (int i = 0; i < b->nc; i++) { const Cell *c = &b->c[i]; if (p.y > c->y0 - r && p.y < c->y1 + r && p.x > c->x0 - r && p.x < c->x1 + r) { if (p.x < c->x0) a.x += 1 - (c->x0 - p.x) / r; if (p.x > c->x1) a.x -= 1 - (p.x - c->x1) / r; if (!c->open) { if (p.y < c->y0) a.y += 1 - (c->y0 - p.y) / r; if (p.y > c->y1) a.y -= 1 - (p.y - c->y1) / r; } } }
    bn = norm(add(bn, mul(a, .9f))); }
  else if (h->part >= WX0 && h->part <= WY1 && p.z > -r) bn = norm(add(bn, v3(0, 0, .9f * (1 + p.z / r))));
  m->n = bn; }

/* ---------- sampling ---------- */
typedef struct { unsigned long long s; } Rng;
static inline float rf(Rng *r) { r->s ^= r->s << 13; r->s ^= r->s >> 7; r->s ^= r->s << 17; return (float)((r->s >> 40) / 16777216.0); }
static void basis(V n, V *t, V *b) { V a = fabsf(n.x) > .8f ? v3(0, 1, 0) : v3(1, 0, 0); *t = norm(cross(a, n)); *b = cross(n, *t); }
static V fres(V f0, float c) { float k = powf(1 - clampf(c, 0, 1), 5); return add(f0, mul(sub(v3(1, 1, 1), f0), k)); }
static float lumv(V a) { return .2126f * a.x + .7152f * a.y + .0722f * a.z; }
static float pSpec(const Mat *m, float nv) { float s = lumv(fres(m->f0, nv)), d = lumv(m->kd); return clampf(s / (s + d + 1e-6f), .12f, .92f); }
static V bsdf(const Mat *m, V v, V l, float *pdf) { V n = m->n; float nl = dot(n, l), nv = fmaxf(dot(n, v), 1e-3f); if (nl <= 0) { *pdf = 0; return v3(0, 0, 0); } V h = norm(add(v, l)); float nh = clampf(dot(n, h), 0, 1), vh = clampf(dot(v, h), 1e-4f, 1), a2 = m->a * m->a, d = nh * nh * (a2 - 1) + 1, D = a2 / (PI * d * d); float gv = nl * sqrtf(nv * nv * (1 - a2) + a2), gl = nv * sqrtf(nl * nl * (1 - a2) + a2); float Vis = .5f / (gv + gl + 1e-7f); V F = fres(m->f0, vh); float ps = pSpec(m, nv); *pdf = ps * D * nh / (4 * vh) + (1 - ps) * nl / PI; V s = mul(F, D * Vis); V kd = had(m->kd, sub(v3(1, 1, 1), F)); return add(s, mul(kd, 1 / PI)); }
static V sunDir(float a, float b) { float r = SOFT * sqrtf(a), p = 2 * PI * b; return norm(add(SUN, add(mul(SU, r * cosf(p)), mul(SV, r * sinf(p))))); }
static int GROUND = 0; static V groundC = {.42f, .41f, .38f};
static V trace(V o, V d, Rng *rg, float lu, float lv, int maxd) { V L = {0, 0, 0}, T = {1, 1, 1};
  for (int k = 0; k < maxd; k++) { Hit H; if (!hitAll(o, d, 1e9f, &H)) { if (GROUND && d.y < 0 && o.y > 0) { V p = add(o, mul(d, -o.y / d.y)); Hit q; V s = sunDir(lu, lv); float vis = hitAll(add(p, v3(0, .01f, 0)), s, 1e9f, &q) ? 0 : 1; L = add(L, had(T, had(groundC, add(mul(ESUN, SUN.y * vis), v3(.45f, .45f, .45f))))); break; } L = add(L, had(T, env(o, d))); break; }
    const Block *b = &B[H.b]; Mat m; material(&H, &m); V nl = faceN(b, &H), ng = dirW(b, nl); m.n = dirW(b, m.n); V v = mul(d, -1); if (k > 0) m.a = fmaxf(m.a, .35f); float nv = dot(m.n, v); if (nv < .02f) m.n = norm(add(m.n, mul(v, .03f - nv))); V p = add(add(b->o, dirW(b, H.l)), mul(ng, .02f));
    { V s = k == 0 ? sunDir(lu, lv) : sunDir(rf(rg), rf(rg)); float c = dot(m.n, s); if (c > 0 && dot(ng, s) > 0 && m.sun > 0) { Hit q; if (!hitAll(p, s, 1e9f, &q)) { float pb; V f = bsdf(&m, v, s, &pb); L = add(L, had(T, had(f, mul(ESUN, PI * c)))); } } }
    V t, bt; basis(m.n, &t, &bt); nv = fmaxf(dot(m.n, v), 1e-3f); float ps = pSpec(&m, nv), u1 = rf(rg), u2 = rf(rg); V l;
    if (rf(rg) < ps) { float a2 = m.a * m.a, ct = sqrtf((1 - u1) / (1 + (a2 - 1) * u1)), st = sqrtf(fmaxf(0, 1 - ct * ct)), ph = 2 * PI * u2; V h = add(add(mul(t, st * cosf(ph)), mul(bt, st * sinf(ph))), mul(m.n, ct)); l = sub(mul(h, 2 * dot(v, h)), v); } else { float r = sqrtf(u1), ph = 2 * PI * u2; l = add(add(mul(t, r * cosf(ph)), mul(bt, r * sinf(ph))), mul(m.n, sqrtf(1 - u1))); }
    if (dot(m.n, l) <= 1e-4f || dot(ng, l) <= 1e-4f) break; l = norm(l); float pdf; V f = bsdf(&m, v, l, &pdf); if (pdf < 1e-8f) break; T = mul(had(T, f), dot(m.n, l) / pdf); o = p; d = l; }
  float q = fmaxf(L.x, fmaxf(L.y, L.z)); if (q > 5) L = mul(L, 5 / q); return L; }

/* ---------- camera ---------- */
static int Wd, Hd, SPP, Y0, Y1, MODE; static V CO, CX, CY, CZ; static float HALF, APER, FOCUS, SHX, SHY; static float *IMG, *ALPHA; static int next; static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER;
static void corridorPixel(int x, int y, float *o) { int s2 = SPP; V ph = v3(PHOTO.d[((size_t)y * Wd + x) * 3], PHOTO.d[((size_t)y * Wd + x) * 3 + 1], PHOTO.d[((size_t)y * Wd + x) * 3 + 2]); V L = {0, 0, 0}, R = {0, 0, 0}, A = {0, 0, 0}; int cov = 0, bg = 0, touched = 0; Rng rg = {(unsigned long long)(y * 65537 + x) * 2654435761ull + 88172645463325252ull}; for (int i = 0; i < 8; i++) rf(&rg); float ox = rf(&rg), oy = rf(&rg), ou = rf(&rg), ow = rf(&rg);
  // how sunny is this pixel of the photo
  float lum = lumv(ph), sunny = sm(.24f, .44f, lum);
  for (int i = 0; i < s2; i++) { float a = fmodf(ox + i * .754877666f, 1), b = fmodf(oy + i * .569840291f, 1), lu = fmodf(ou + i * .8191725f, 1), lw = fmodf(ow + i * .6710436f, 1); float X = (x + a) * 2960 / Wd, Y = 1465 + (y + b) * 1973 / Hd; V d = norm(v3((X - 1599.4f) / 2911, -(Y - 1938) / 2911, -1)), o0 = v3(0, CAMY, 0); Hit H;
    if (hitAll(o0, d, 1e9f, &H)) { L = add(L, trace(o0, d, &rg, lu, lw, 5)); cov++; touched = 1; continue; }
    bg++; if (i > 40 && !touched) { R = mul(v3(1, 1, 1), s2); break; }
    float t = 1e20f, q; V n; if (d.x < 0) { t = XL / d.x; n = v3(1, 0, 0); } else { t = XR / d.x; n = v3(-1, 0, 0); } if (d.y < 0) { q = -CAMY / d.y; if (q < t) { t = q; n = v3(0, 1, 0); } } V p = add(o0, mul(d, t)); if (n.x < 0 || p.z < -14000 || (d.y >= 0 && n.y > 0)) { R = add(R, v3(1, 1, 1)); continue; } p = add(p, mul(n, .5f));
    float vs = 1; if (n.y > 0) { vs = hitAll(p, sunDir(lu, lw), 1e9f, &H) ? 0 : 1; if (vs < 1) touched = 1; }
    V tt, bb; basis(n, &tt, &bb); float u1 = rf(&rg), u2 = rf(&rg), r = sqrtf(u1); V l = add(add(mul(tt, r * cosf(2 * PI * u2)), mul(bb, r * sinf(2 * PI * u2))), mul(n, sqrtf(1 - u1))); V va = {1, 1, 1}; if (hitAll(p, l, 1e9f, &H)) { touched = 1; V e = trace(p, l, &rg, rf(&rg), rf(&rg), 2); va = mul(e, 1 / .42f); }
    float gap = 1; if (n.y > 0) for (int j = 0; j < nB; j++) if (B[j].kind == FOOT) { V q = dirL(&B[j], sub(p, B[j].o)); float dx = fmaxf(-q.x, q.x - B[j].W), dz = fmaxf(q.z, -B[j].T - q.z), e = fmaxf(dx, dz); if (e < 5) { gap = .30f + .70f * sm(0, 5, e); touched = 1; } } float sk = n.y > 0 ? 2.2f * sunny : 0; R = add(R, mul(add(v3(sk * vs, sk * vs, sk * vs), va), gap / (sk + 1)));
    if (n.y > 0) { float c = -d.y, F = .035f + .965f * powf(1 - c, 5); float a2 = .16f * .16f, w1 = rf(&rg), w2 = rf(&rg), ct = sqrtf((1 - w1) / (1 + (a2 - 1) * w1)), st = sqrtf(1 - ct * ct); V h = v3(st * cosf(2 * PI * w2), ct, st * sinf(2 * PI * w2)); V m = sub(d, mul(h, 2 * dot(d, h))); if (m.y > 0 && hitAll(p, m, 1e9f, &H)) { touched = 1; V e = trace(p, m, &rg, rf(&rg), rf(&rg), 2), en = env(p, m); float k = clampf(F * lumv(en) / (lum + 1e-3f), 0, .55f); A = add(A, mul(had(ph, v3(clampf(e.x / (en.x + .02f), 0, 1.6f) - 1, clampf(e.y / (en.y + .02f), 0, 1.6f) - 1, clampf(e.z / (en.z + .02f), 0, 1.6f) - 1)), k)); } } }
  float n = s2; (void)bg; if (ALPHA) ALPHA[(size_t)(y - Y0) * Wd + x] = cov / n; V res = add(mul(L, 1 / n), add(mul(had(ph, R), 1 / n), mul(A, 1 / n))); o[0] = fmaxf(res.x, 0); o[1] = fmaxf(res.y, 0); o[2] = fmaxf(res.z, 0); }
static void *worker(void *arg) { (void)arg; for (;;) { pthread_mutex_lock(&mu); int y = next++; pthread_mutex_unlock(&mu); if (y >= Y1) return 0;
    for (int x = 0; x < Wd; x++) { float *o = IMG + ((size_t)(y - Y0) * Wd + x) * 3; if (MODE == 0) { corridorPixel(x, y, o); continue; }
      Rng rg = {(unsigned long long)(y * 65537 + x) * 2654435761ull + 88172645463325252ull}; for (int i = 0; i < 8; i++) rf(&rg); float ox = rf(&rg), oy = rf(&rg), ou = rf(&rg), ow = rf(&rg), l1 = rf(&rg), l2 = rf(&rg); V L = {0, 0, 0}; float al = 0;
      for (int i = 0; i < SPP; i++) { float a = fmodf(ox + i * .754877666f, 1), b = fmodf(oy + i * .569840291f, 1); float px = (x + a - Wd * .5f) / (Wd * .5f) * HALF + SHX, py = -(y + b - Hd * .5f) / (Wd * .5f) * HALF + SHY; V d = norm(add(CZ, add(mul(CX, px), mul(CY, py)))), ro = CO;
        if (APER > 0) { float ft = FOCUS / dot(d, CZ); V fp = add(ro, mul(d, ft)); float r = APER * sqrtf(fmodf(l1 + i * .8191725f, 1)), p = 2 * PI * fmodf(l2 + i * .6710436f, 1); ro = add(ro, add(mul(CX, r * cosf(p)), mul(CY, r * sinf(p)))); d = norm(sub(fp, ro)); }
        float lu = fmodf(ou + i * .8191725f, 1), lw = fmodf(ow + i * .6710436f, 1);
        if (MODE == 2) { Hit H; if (hitAll(ro, d, 1e9f, &H)) { L = add(L, trace(ro, d, &rg, lu, lw, 5)); al += 1; } else { V p = add(ro, mul(d, -ro.z / d.z)); float vs = hitAll(add(p, v3(0, 0, .01f)), sunDir(lu, lw), 1e9f, &H) ? 0 : 1; float u1 = rf(&rg), u2 = rf(&rg), r = sqrtf(u1); V l = v3(r * cosf(2 * PI * u2), r * sinf(2 * PI * u2), sqrtf(1 - u1)); float va = hitAll(add(p, v3(0, 0, .01f)), l, 1e9f, &H) ? .25f : 1; al += 1 - (1.25f * vs * SUN.z + .75f * va) / (1.25f * SUN.z + .75f); } continue; }
        L = add(L, trace(ro, d, &rg, lu, lw, 5)); }
      o[0] = L.x / SPP; o[1] = L.y / SPP; o[2] = L.z / SPP; if (ALPHA) ALPHA[(size_t)(y - Y0) * Wd + x] = al / SPP; } } }
static float opt(int c, char **v, const char *k, float d) { size_t n = strlen(k); for (int i = 1; i < c; i++) if (!strncmp(v[i], k, n) && v[i][n] == '=') return atof(v[i] + n + 1); return d; }
static const char *sopt(int c, char **v, const char *k, const char *d) { size_t n = strlen(k); for (int i = 1; i < c; i++) if (!strncmp(v[i], k, n) && v[i][n] == '=') return v[i] + n + 1; return d; }

/* the dock at 1:100: basin 2,149 x 373 mm inside walls 16 mm wide, wharf along its left (west) side */
static void sign(float X, float Z, float yaw, float D1, float D0, float ys, float dw) { float foot = 70, W = 554, H = 2181, T = 285, c = cosf(yaw), s = sinf(yaw); // yaw > 0 turns the face to the left
  Block *b = &B[nB++]; memset(b, 0, sizeof *b); b->cs = c; b->sn = s; b->W = W; b->H = H; b->T = T; b->kind = SIGN; b->seed = nB > 1 ? 4100 : 0; b->o = v3(X - c * W / 2, foot, Z - s * W / 2);
  Cell *k = &b->c[b->nc++]; *k = (Cell){165, 538, 16, 2165, 0, 0, 0, ys, D0, 0}; float slope = (D0 - D1) / (ys - 16); k->b = slope; k->a = D1 - slope * 16;
  k = &b->c[b->nc++]; *k = (Cell){250, 372, 2165, 2182, 0, 0, 0, -1e9f, D0, 1}; // the inlet, 12.21 m wide in the north wall
  k = &b->c[b->nc++]; *k = (Cell){11, 154, dw, dw + 24.8f, .4f - 11 * (12.5f / 143), 0, 12.5f / 143, 1e9f, 0, 0}; // the same dock at 1:1500, pointing left
  b = &B[nB++]; memset(b, 0, sizeof *b); b->cs = c; b->sn = s; b->W = W + 60; b->H = foot; b->T = T + 60; b->kind = FOOT; b->o = add(v3(X - c * (W / 2 + 30), 0, Z - s * (W / 2 + 30)), mul(v3(-s, 0, c), 30)); }

int main(int c, char **v) { const char *out = v[1]; Wd = opt(c, v, "w", 1030); Hd = opt(c, v, "h", 686); SPP = opt(c, v, "spp", 24); Y0 = opt(c, v, "y0", 0); Y1 = opt(c, v, "y1", Hd); if (Y1 > Hd) Y1 = Hd; MODE = opt(c, v, "mode", 0); BEV = opt(c, v, "bev", 2.2f); WEAR = opt(c, v, "wear", 1); RELIEF = opt(c, v, "relief", 3.5f);
  INK = load(sopt(c, v, "ink", "ink.pgm")); INKPX = opt(c, v, "inkpx", 2); INKX = opt(c, v, "inkx", 0); INKY = opt(c, v, "inky", 0); ENVG = opt(c, v, "envg", 1); MULL = opt(c, v, "mull", 700); ESUN = mul(ESUN, opt(c, v, "sun", 1));
  if (MODE == 0) { PHOTO = load(sopt(c, v, "photo", "corridor.ppm")); ENV = load("env.ppm"); if (PHOTO.w != Wd) { fprintf(stderr, "photo size\n"); return 1; } sign(opt(c, v, "x", -660), opt(c, v, "z", -3900), opt(c, v, "yaw", 15) * PI / 180, opt(c, v, "d1", 240), opt(c, v, "d0", 5), opt(c, v, "ys", 2150), opt(c, v, "dw", 1380)); if (opt(c, v, "two", 0)) sign(opt(c, v, "x2", 300), opt(c, v, "z2", -10500), opt(c, v, "yaw2", 15) * PI / 180, opt(c, v, "d1", 240), opt(c, v, "d0", 5), opt(c, v, "ys", 2150), opt(c, v, "dw", 1380)); }
  else { float yaw = opt(c, v, "yaw", 0) * PI / 180, pit = opt(c, v, "pitch", 0) * PI / 180, dist = opt(c, v, "dist", 1000); V tg = v3(opt(c, v, "tx", 0), opt(c, v, "ty", 0), 0); CZ = v3(sinf(yaw) * cosf(pit), -sinf(pit), -cosf(yaw) * cosf(pit)); CO = sub(tg, mul(CZ, dist)); CX = norm(cross(CZ, v3(0, 1, 0))); CY = cross(CX, CZ); HALF = opt(c, v, "field", 290) / 2 / dist; APER = opt(c, v, "aper", 0); FOCUS = opt(c, v, "focus", dist); SHX = opt(c, v, "shx", 0); SHY = opt(c, v, "shy", 0);
    ENVK = opt(c, v, "env", 1); MACRO = 1; GX = opt(c, v, "gx", 1); GL = opt(c, v, "gl", 1); GD = opt(c, v, "gd", .16f); PEEN = opt(c, v, "peen", 1); HAIR = opt(c, v, "hair", 1); AL = opt(c, v, "al", .15f); SK = opt(c, v, "sk", 1); PC = opt(c, v, "pc", 2.3f); PA = opt(c, v, "pa", .85f); LIP = opt(c, v, "lip", 6.5f); float sx = opt(c, v, "sx", .3f), sy = opt(c, v, "sy", .8f), sz = opt(c, v, "sz", .5f), e = opt(c, v, "e", 1.19f); SUN = norm(v3(sx, sy, sz)); ESUN = v3(e * opt(c, v, "er", 1), e * opt(c, v, "eg", .965f), e * opt(c, v, "eb", .89f)); SOFT = opt(c, v, "soft", .0047f);
    if (MODE == 1) { // wall plate: the dock at 1:500, floor rising to the right
      float W = opt(c, v, "pw", 900), H = opt(c, v, "ph", 420), x0 = opt(c, v, "cx", 180), y0 = opt(c, v, "cy", 120), len = opt(c, v, "len", 429.7f), hh = opt(c, v, "hh", 74.5f), da = opt(c, v, "da", 48), db = opt(c, v, "db", .6f); Block *b = &B[nB++]; memset(b, 0, sizeof *b); b->cs = 1; b->W = W; b->H = H; b->T = 90; b->kind = SIGN; b->o = v3(0, 0, 0); float sl = (db - da) / len; b->c[b->nc++] = (Cell){x0, x0 + len, y0, y0 + hh, da - sl * x0, 0, sl, 1e9f, 0, 0}; }
    else { float s = 60; for (int i = 0; i < 3; i++) { Block *b = &B[nB++]; memset(b, 0, sizeof *b); b->cs = 1; b->W = s; b->H = s; b->T = 8; b->seed = 37 * i; b->kind = i == 0 ? CHIPB : i == 1 ? CHIPS : CHIPE; b->o = v3(16.9f, 232 - i * 100, 8); } } }
  { V a = fabsf(SUN.y) > .95f ? v3(1, 0, 0) : v3(0, 1, 0); SU = norm(cross(a, SUN)); SV = cross(SUN, SU); }
  IMG = calloc((size_t)(Y1 - Y0) * Wd * 3, 4); if (MODE != 1) ALPHA = calloc((size_t)(Y1 - Y0) * Wd, 4); next = Y0; int nt = opt(c, v, "threads", 4); pthread_t th[16]; for (int i = 0; i < nt; i++) pthread_create(&th[i], 0, worker, 0); for (int i = 0; i < nt; i++) pthread_join(th[i], 0);
  FILE *f = fopen(out, "wb"); fprintf(f, "PF\n%d %d\n-1.0\n", Wd, Y1 - Y0); for (int y = Y1 - Y0 - 1; y >= 0; y--) fwrite(IMG + (size_t)y * Wd * 3, 4, (size_t)Wd * 3, f); fclose(f);
  if (ALPHA) { char n[256]; snprintf(n, 256, "%s.a", out); f = fopen(n, "wb"); fwrite(ALPHA, 4, (size_t)Wd * (Y1 - Y0), f); fclose(f); } return 0; }
