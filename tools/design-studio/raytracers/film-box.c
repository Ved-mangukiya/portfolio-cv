// Path tracer for one small still life: a cloth slipcase, three volumes, a booklet, a disc. Millimetres, y up.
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
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float sm(float a, float b, float x) { float t = clampf((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
#define PI 3.14159265f

/* ---------- textures ---------- */
typedef struct { int w, h, c; float *d; } Tex;
static Tex load(const char *f) { Tex t = {0}; FILE *p = fopen(f, "rb"); if (!p) { fprintf(stderr, "no %s\n", f); exit(1); } char m[3]; int mx; if (fscanf(p, "%2s %d %d %d", m, &t.w, &t.h, &mx) != 4) exit(1); fgetc(p); t.c = m[1] == '6' ? 3 : 1; size_t n = (size_t)t.w * t.h * t.c; unsigned char *b = malloc(n); if (fread(b, 1, n, p) != n) exit(1); fclose(p); t.d = malloc(n * 4); for (size_t i = 0; i < n; i++) { float e = b[i] / 255.f; t.d[i] = t.c == 3 ? (e <= .04045f ? e / 12.92f : powf((e + .055f) / 1.055f, 2.4f)) : e; } free(b); return t; }
static V tex3(const Tex *t, float u, float v) { u = clampf(u, 0, 1) * t->w - .5f; v = clampf(v, 0, 1) * t->h - .5f; int x = floorf(u), y = floorf(v); float fx = u - x, fy = v - y; V s = {0, 0, 0}; for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { int a = x + i, b = y + j; a = a < 0 ? 0 : a >= t->w ? t->w - 1 : a; b = b < 0 ? 0 : b >= t->h ? t->h - 1 : b; float w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy); const float *p = t->d + ((size_t)b * t->w + a) * t->c; s.x += p[0] * w; s.y += p[t->c > 1 ? 1 : 0] * w; s.z += p[t->c > 1 ? 2 : 0] * w; } return s; }
static int BLACKB = 1; static Tex SPINE, TOP, END, COVER, BOOK, DISC;

/* ---------- scene ---------- */
typedef struct { V c, h; float r; float cs, sn; int kind; V lo, hi; } Box; // yaw only
enum { CASE, VOL1, VOL2, VOL3, BOOKLET, TABLE, DISCM };
static Box B[12]; static int nB;
static float PULL = 46, DISCX, DISCZ, DISCY = 0, DROT = 0; static int hasBook = 1, hasDisc = 1;
static void box(float x0, float x1, float y0, float y1, float z0, float z1, float r, float yaw, int kind) { Box *b = &B[nB++]; b->c = v3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b->h = v3((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2); b->r = r; b->cs = cosf(yaw); b->sn = sinf(yaw); b->kind = kind; }
static inline V toL(const Box *b, V p) { return v3(p.x * b->cs - p.z * b->sn, p.y, p.x * b->sn + p.z * b->cs); }
static inline V toW(const Box *b, V p) { return v3(p.x * b->cs + p.z * b->sn, p.y, -p.x * b->sn + p.z * b->cs); }
static float hitBox(const Box *b, V ro, V rd) { // rounded box after I. Quilez
  ro = toL(b, sub(ro, b->c)); rd = toL(b, rd); V sz = v3(b->h.x - b->r, b->h.y - b->r, b->h.z - b->r); float rad = b->r;
  float mx = 1 / rd.x, my = 1 / rd.y, mz = 1 / rd.z; float nx = mx * ro.x, ny = my * ro.y, nz = mz * ro.z; float kx = fabsf(mx) * b->h.x, ky = fabsf(my) * b->h.y, kz = fabsf(mz) * b->h.z;
  float tN = fmaxf(fmaxf(-nx - kx, -ny - ky), -nz - kz), tF = fminf(fminf(-nx + kx, -ny + ky), -nz + kz); if (tN > tF || tF < 0) return -1; float t = tN;
  V p = add(ro, mul(rd, t)); float sx = p.x < 0 ? -1 : 1, sy = p.y < 0 ? -1 : 1, s_z = p.z < 0 ? -1 : 1; ro = v3(ro.x * sx, ro.y * sy, ro.z * s_z); rd = v3(rd.x * sx, rd.y * sy, rd.z * s_z); p = v3(p.x * sx - sz.x, p.y * sy - sz.y, p.z * s_z - sz.z);
  float qx = fmaxf(p.x, p.y), qy = fmaxf(p.y, p.z), qz = fmaxf(p.z, p.x); if (fminf(fminf(qx, qy), qz) < 0) return t;
  V oc = sub(ro, sz), dd = had(rd, rd), oo = had(oc, oc), od = had(oc, rd); float ra2 = rad * rad; t = 1e20f;
  { float bb = od.x + od.y + od.z, c = oo.x + oo.y + oo.z - ra2, h = bb * bb - c; if (h > 0) t = -bb - sqrtf(h); }
  { float a = dd.y + dd.z, bb = od.y + od.z, c = oo.y + oo.z - ra2, h = bb * bb - a * c; if (h > 0) { h = (-bb - sqrtf(h)) / a; if (h > 0 && h < t && fabsf(ro.x + rd.x * h) < sz.x) t = h; } }
  { float a = dd.z + dd.x, bb = od.z + od.x, c = oo.z + oo.x - ra2, h = bb * bb - a * c; if (h > 0) { h = (-bb - sqrtf(h)) / a; if (h > 0 && h < t && fabsf(ro.y + rd.y * h) < sz.y) t = h; } }
  { float a = dd.x + dd.y, bb = od.x + od.y, c = oo.x + oo.y - ra2, h = bb * bb - a * c; if (h > 0) { h = (-bb - sqrtf(h)) / a; if (h > 0 && h < t && fabsf(ro.z + rd.z * h) < sz.z) t = h; } }
  return t > 1e19f ? -1 : t; }
static V nBox(const Box *b, V w) { V p = toL(b, sub(w, b->c)); V q = v3(fmaxf(fabsf(p.x) - (b->h.x - b->r), 0), fmaxf(fabsf(p.y) - (b->h.y - b->r), 0), fmaxf(fabsf(p.z) - (b->h.z - b->r), 0)); q = norm(q); return toW(b, v3(p.x < 0 ? -q.x : q.x, p.y < 0 ? -q.y : q.y, p.z < 0 ? -q.z : q.z)); }
#define DR 60.f
#define DI 7.5f
#define DT 1.2f
typedef struct { float t; int id; V n; } Hit; // id: box index, 100 table, 101 disc top, 102 disc side
static int hit(V o, V d, float tmax, Hit *H) { H->t = tmax; H->id = -1;
  if (d.y < 0) { float t = -o.y / d.y; if (t > 1e-3f && t < H->t) { H->t = t; H->id = 100; } }
  for (int i = 0; i < nB; i++) { float t = hitBox(&B[i], o, d); if (t > 1e-3f && t < H->t) { H->t = t; H->id = i; } }
  if (hasDisc) { float top = DISCY + DT; if (d.y < 0 && o.y > top) { float t = (top - o.y) / d.y; float x = o.x + d.x * t - DISCX, z = o.z + d.z * t - DISCZ, r2 = x * x + z * z; if (t > 1e-3f && t < H->t && r2 < DR * DR && r2 > DI * DI) { H->t = t; H->id = 101; } }
    float ox = o.x - DISCX, oz = o.z - DISCZ, a = d.x * d.x + d.z * d.z, b = ox * d.x + oz * d.z, c = ox * ox + oz * oz - DR * DR, h = b * b - a * c; if (h > 0 && a > 0) { float t = (-b - sqrtf(h)) / a, y = o.y + d.y * t; if (t > 1e-3f && t < H->t && y > DISCY && y < top) { H->t = t; H->id = 102; } } }
  return H->id >= 0; }
static int blocked(V o, V d, float tmax) { // tmax slightly short of the light
  for (int i = 0; i < nB; i++) { float t = hitBox(&B[i], o, d); if (t > 1e-3f && t < tmax) return 1; }
  if (hasDisc) { for (int k = 0; k < 2; k++) { float y = k ? DISCY : DISCY + DT; if (fabsf(d.y) < 1e-6f) continue; float t = (y - o.y) / d.y; if (t > 1e-3f && t < tmax) { float x = o.x + d.x * t - DISCX, z = o.z + d.z * t - DISCZ, r2 = x * x + z * z; if (r2 < DR * DR && r2 > DI * DI) return 1; } } }
  return 0; }

/* ---------- noise ---------- */
static float h2(int x, int y, int s) { unsigned n = (unsigned)x * 374761393u + (unsigned)y * 668265263u + (unsigned)s * 2147483647u; n = (n ^ (n >> 13)) * 1274126177u; return ((n ^ (n >> 16)) & 0xffffff) / 16777216.f; }
static float vn(float x, float y, int s) { int i = floorf(x), j = floorf(y); float fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); return (h2(i, j, s) * (1 - fx) + h2(i + 1, j, s) * fx) * (1 - fy) + (h2(i, j + 1, s) * (1 - fx) + h2(i + 1, j + 1, s) * fx) * fy; }
static float fbm(float x, float y, int s) { return .5f * vn(x, y, s) + .25f * vn(2.03f * x, 2.03f * y, s + 1) + .125f * vn(4.1f * x, 4.1f * y, s + 2) + .125f * vn(8.3f * x, 8.3f * y, s + 3); }

/* ---------- materials ---------- */
typedef struct { V kd, f0; float a; V n; } Mat; // a = GGX alpha
static const V VERM = {.53f, .050f, .022f};
#define PITCH .62f
static void weave(float u, float v, float amp, V *n, V tu, V tv, float *shade) { // plain weave, one thread over, one under
  float wu = u + .10f * (vn(u * .7f, v * .11f, 5) - .5f), wv = v + .10f * (vn(u * .11f, v * .7f, 6) - .5f);
  float fu = wu / PITCH, fv = wv / PITCH; int i = floorf(fu), j = floorf(fv); float pu = fu - i - .5f, pv = fv - j - .5f; int over = (i + j) & 1;
  float across = over ? pu : pv, along = over ? pv : pu, sa = sinf(across * PI * .92f) * amp, sl = sinf(along * PI) * amp * .42f; float th = over ? h2(i, 7, 11) : h2(j, 9, 13), sp = h2(over ? i : j, over ? j >> 2 : i >> 2, 21);
  float nu = over ? sa : sl, nv = over ? sl : sa; *n = norm(add(*n, add(mul(tu, nu), mul(tv, nv))));
  *shade = (.72f + .34f * th + .24f * sp) * (1 - .55f * powf(fabsf(across) * 2, 4)); }
static void material(const Hit *H, V p, Mat *m) {
  V n = H->n; m->n = n; m->f0 = v3(.04f, .04f, .04f); m->a = .25f;
  if (H->id == 100) { float g = fbm(p.x * .012f + 7, p.z * .012f, 40) - .5f, q = vn(p.x * 1.7f, p.z * 1.7f, 50) - .5f; float k = .30f * (1 + .10f * g + .05f * q); m->kd = v3(k, k * .985f, k * .96f); m->a = .36f; m->f0 = v3(.022f, .022f, .022f); m->n = norm(v3((vn(p.x * 1.3f, p.z * 1.3f, 61) - .5f) * .05f, 1, (vn(p.x * 1.3f, p.z * 1.3f, 62) - .5f) * .05f)); return; }
  if (H->id == 101) { float x = p.x - DISCX, z = p.z - DISCZ, c = cosf(DROT), s = sinf(DROT), u = x * c + z * s, v = -x * s + z * c, r = sqrtf(x * x + z * z);
    if (r < 17.5f) { m->kd = v3(.34f, .34f, .335f); m->a = .10f; m->f0 = v3(.06f, .06f, .06f); float k = fabsf(r - 16.2f) < .35f || fabsf(r - 11.2f) < .3f ? .5f : 1; m->kd = mul(m->kd, k); return; }
    if (r > 58.6f) { m->kd = v3(.22f, .22f, .22f); m->a = .10f; m->f0 = v3(.06f, .06f, .06f); return; }
    float t = tex3(&DISC, .5f + u / 120, .5f + v / 120).x; m->kd = v3(.012f, .012f, .012f); m->f0 = v3(.04f + t * .74f, .04f + t * .73f, .04f + t * .70f); m->kd = mul(v3(.16f, .158f, .152f), t); m->kd = add(m->kd, v3(.010f, .010f, .010f)); m->a = .16f + .08f * (1 - t);
    // fine concentric lathe marks spread the highlight round the disc
    V rad = v3(x / r, 0, z / r); float w = (vn(r * 9.f, 3, 71) - .5f) * .10f; m->n = norm(add(n, mul(rad, w))); return; }
  if (H->id == 102) { m->kd = v3(.45f, .45f, .45f); return; }
  const Box *b = &B[H->id]; V q = toL(b, sub(p, b->c)), l = add(q, b->h); V nl = toL(b, n); float W = 2 * b->h.x, Ht = 2 * b->h.y, D = 2 * b->h.z; // l: 0..size from the left, bottom, back
  int ax = fabsf(nl.y) > .7f ? 1 : fabsf(nl.x) > fabsf(nl.z) ? 0 : 2;
  if (b->kind == CASE) {
    float u, v, foil = 0, red = 0, sh; V tu, tv; V w = v3(p.x, p.y, p.z + 144);
    if (ax == 1) { u = w.x; v = w.z; tu = v3(1, 0, 0); tv = v3(0, 0, 1); if (nl.y > 0 && p.y > 74) foil = tex3(&TOP, w.x / 184, w.z / 144).x; }
    else if (ax == 0) { u = w.z; v = w.y; tu = v3(0, 0, 1); tv = v3(0, 1, 0); if (nl.x < 0 && p.x < 1) foil = tex3(&END, w.z / 144, 1 - w.y / 76).x; }
    else { u = w.x; v = w.y; tu = v3(1, 0, 0); tv = v3(0, 1, 0); }
    if (ax != 0 && w.x > 56.2f && w.x < 59.2f) red = 1;
    int inside = p.x > 2.9f && p.x < 181.1f && p.y > 2.9f && p.y < 73.6f && p.z < -.5f; if (inside) { float g = .034f * (.9f + .2f * vn(p.x * .9f, (p.y + p.z) * .9f, 33)); m->kd = v3(g, g, g); m->a = .5f; return; }
    if (foil > .5f) { weave(u, v, .16f, &m->n, tu, tv, &sh); m->kd = v3(.03f, .03f, .03f); m->f0 = v3(.86f, .85f, .82f); m->a = .13f; return; }
    weave(u, v, red ? .34f : .50f, &m->n, tu, tv, &sh); V base = red ? VERM : v3(.0185f, .0180f, .0178f); m->kd = mul(base, sh); m->a = .34f; m->f0 = red ? v3(.03f, .03f, .03f) : v3(.028f, .028f, .029f); return; }
  if (b->kind == VOL1 || b->kind == VOL2 || b->kind == VOL3) { int k = b->kind - VOL1;
    m->a = .17f; m->f0 = v3(.036f, .036f, .036f); m->kd = v3(.017f, .017f, .017f); float x = l.x / W * 178;
    if (ax == 2 && nl.z > 0) { float y = (2 - k) * 22 + (1 - l.y / Ht) * 22; m->kd = tex3(&SPINE, x / 178, y / 66); if (x > 52.9f && x < 55.9f) m->kd = VERM; }
    else if (ax == 1 && nl.y > 0) { if (x > 52.9f && x < 55.9f) m->kd = VERM; else if (k == 0 && D - l.z < 60) { float t = tex3(&COVER, x / 178, 1 - (D - l.z) / 60).x; m->kd = add(m->kd, mul(v3(.56f, .555f, .54f), t)); } }
    // laminate is never quite flat
    m->n = norm(add(n, v3((fbm(p.x * .05f, p.y * .05f + p.z * .05f, 81) - .5f) * .012f, (fbm(p.x * .05f + 9, p.z * .05f, 82) - .5f) * .012f, 0))); return; }
  if (b->kind == BOOKLET) { m->a = .30f; m->f0 = v3(.035f, .035f, .035f); V paper = BLACKB ? v3(.020f, .0195f, .019f) : v3(.70f, .685f, .645f), ink = BLACKB ? v3(.44f, .434f, .42f) : v3(.016f, .016f, .016f);
    if (ax == 1) { float t = tex3(&BOOK, l.x / W, l.z / D).x; m->kd = add(mul(paper, 1 - t), mul(ink, t)); float g = 1 - .02f * vn(p.x * 2.1f, p.z * 2.1f, 91); m->kd = mul(m->kd, g); }
    else { float k = .72f + .28f * h2((int)floorf(l.y / .13f), 3, 95); if (l.y < .28f || l.y > Ht - .28f) m->kd = paper; else m->kd = mul(v3(.66f, .645f, .61f), k * .95f); } return; }
  m->kd = v3(.5f, .5f, .5f); }

/* ---------- lights ---------- */
typedef struct { V c, u, v, n, e; float area; int gobo; } Light;
static Light Lg[4]; static int nL;
static float GB0 = 30, GBW = 190, GA1 = 420, GS = 9, GSA = 30, GSIN = 0, GCOS = 1;
static void light(V c, V aim, float w, float h, V e, int gobo) { Light *l = &Lg[nL++]; l->c = c; l->n = norm(sub(aim, c)); V up = fabsf(l->n.y) > .95f ? v3(0, 0, 1) : v3(0, 1, 0); l->u = mul(norm(cross(up, l->n)), w / 2); l->v = mul(norm(cross(l->n, l->u)), h / 2); l->area = w * h; l->e = e; l->gobo = gobo; }
static float gobo(const Light *l, V p) { if (!l->gobo) return 1; V d = sub(p, l->c); if (d.y > -1e-3f) return 0; float t = -l->c.y / d.y; float x = l->c.x + d.x * t, z = l->c.z + d.z * t, a = x * GSIN - z * GCOS, b = x * GCOS + z * GSIN; // a: along the light, b: across it
  return sm(GB0 - GBW - GS, GB0 - GBW + GS, b) * (1 - sm(GB0 + GBW - GS, GB0 + GBW + GS, b)) * (1 - sm(GA1 - GSA, GA1 + GSA, a)); }
static V AMB = {.018f, .018f, .0185f};

/* ---------- sampling ---------- */
typedef struct { unsigned long long s; } Rng;
static inline float rf(Rng *r) { r->s ^= r->s << 13; r->s ^= r->s >> 7; r->s ^= r->s << 17; return (float)((r->s >> 40) / 16777216.0); }
static void basis(V n, V *t, V *b) { V a = fabsf(n.x) > .8f ? v3(0, 1, 0) : v3(1, 0, 0); *t = norm(cross(a, n)); *b = cross(n, *t); }
static V fres(V f0, float c) { float k = powf(1 - clampf(c, 0, 1), 5); return add(f0, mul(sub(v3(1, 1, 1), f0), k)); }
static float lumv(V a) { return .2126f * a.x + .7152f * a.y + .0722f * a.z; }
static float pSpec(const Mat *m, float nv) { float s = lumv(fres(m->f0, nv)), d = lumv(m->kd); return clampf(s / (s + d + 1e-6f), .12f, .92f); }
static V bsdf(const Mat *m, V v, V l, float *pdf) { V n = m->n; float nl = dot(n, l), nv = fmaxf(dot(n, v), 1e-3f); if (nl <= 0) { *pdf = 0; return v3(0, 0, 0); } V h = norm(add(v, l)); float nh = clampf(dot(n, h), 0, 1), vh = clampf(dot(v, h), 1e-4f, 1), a2 = m->a * m->a, d = nh * nh * (a2 - 1) + 1, D = a2 / (PI * d * d); float gv = nl * sqrtf(nv * nv * (1 - a2) + a2), gl = nv * sqrtf(nl * nl * (1 - a2) + a2); float Vis = .5f / (gv + gl + 1e-7f); V F = fres(m->f0, vh); float ps = pSpec(m, nv); *pdf = ps * D * nh / (4 * vh) + (1 - ps) * nl / PI; V s = mul(F, D * Vis); V kd = had(m->kd, sub(v3(1, 1, 1), F)); return add(s, mul(kd, 1 / PI)); }
static V trace(V o, V d, Rng *rg, float lu, float lv) { V L = {0, 0, 0}, T = {1, 1, 1}; float lastpdf = -1; V lastp = o; V lastn = {0,1,0};
  for (int depth = 0; depth < 5; depth++) { Hit H; int any = hit(o, d, 1e9f, &H);
    if (depth > 0) for (int i = 0; i < nL; i++) { const Light *l = &Lg[i]; float dn = dot(d, l->n); if (dn >= -1e-5f) { } float den = dn; if (den > -1e-5f) { /* light faces along n: visible from its front */ } float t = dot(sub(l->c, o), l->n) / den; if (den >= 0 || t < 1e-3f) continue; if (any && t > H.t) continue; V q = sub(add(o, mul(d, t)), l->c); float a = dot(q, l->u) / dot(l->u, l->u), b = dot(q, l->v) / dot(l->v, l->v); if (fabsf(a) > 1 || fabsf(b) > 1) continue; float pl = t * t / (-den * l->area), w = lastpdf / (lastpdf + pl); L = add(L, mul(had(T, l->e), w * gobo(l, lastp))); }
    if (!any) { float g = .55f + .45f * clampf(d.y, 0, 1); L = add(L, mul(had(T, AMB), g)); break; }
    V p = add(o, mul(d, H.t)); if (H.id < 100) H.n = nBox(&B[H.id], p); else if (H.id == 102) H.n = norm(v3(p.x - DISCX, 0, p.z - DISCZ)); else H.n = v3(0, 1, 0);
    Mat m; material(&H, p, &m); V v = mul(d, -1); if (depth > 0) m.a = fmaxf(m.a, .42f); // soften glints seen second hand
 if (dot(m.n, v) < .02f) m.n = norm(add(m.n, mul(v, .02f - dot(m.n, v) + .01f))); V po = add(p, mul(H.n, .012f));
    for (int i = 0; i < nL; i++) { const Light *l = &Lg[i]; float a = depth == 0 ? fmodf(lu + i * .37f, 1) : rf(rg), b = depth == 0 ? fmodf(lv + i * .71f, 1) : rf(rg); V q = add(l->c, add(mul(l->u, 2 * a - 1), mul(l->v, 2 * b - 1))), w = sub(q, po); float r2 = dot(w, w), r = sqrtf(r2); w = mul(w, 1 / r); float cl = -dot(w, l->n), nl = dot(m.n, w); if (cl <= 0 || nl <= 0 || dot(H.n, w) <= 0) continue; float g = gobo(l, p); if (g <= 0) continue; float pb; V f = bsdf(&m, v, w, &pb); float pl = r2 / (cl * l->area); V c = mul(had(had(T, f), l->e), nl * g / pl * (pl / (pl + pb))); if (lumv(c) < 1e-6f) continue; if (blocked(po, w, r - .05f)) continue; L = add(L, c); }
    // continue
    V t, b; basis(m.n, &t, &b); float nv = fmaxf(dot(m.n, v), 1e-3f), ps = pSpec(&m, nv), u1 = rf(rg), u2 = rf(rg); V l;
    if (rf(rg) < ps) { float a2 = m.a * m.a, ct = sqrtf((1 - u1) / (1 + (a2 - 1) * u1)), st = sqrtf(fmaxf(0, 1 - ct * ct)), ph = 2 * PI * u2; V h = add(add(mul(t, st * cosf(ph)), mul(b, st * sinf(ph))), mul(m.n, ct)); l = sub(mul(h, 2 * dot(v, h)), v); } else { float r = sqrtf(u1), ph = 2 * PI * u2; l = add(add(mul(t, r * cosf(ph)), mul(b, r * sinf(ph))), mul(m.n, sqrtf(1 - u1))); }
    if (dot(m.n, l) <= 1e-4f || dot(H.n, l) <= 1e-4f) break; l = norm(l); float pdf; V f = bsdf(&m, v, l, &pdf); if (pdf < 1e-8f) break; T = mul(had(T, f), dot(m.n, l) / pdf); float q = fmaxf(T.x, fmaxf(T.y, T.z)); if (depth > 1) { float rr = clampf(q, .05f, .95f); if (rf(rg) > rr) break; T = mul(T, 1 / rr); }
    o = po; d = l; lastpdf = pdf; lastp = p; lastn = m.n; }
  float q = fmaxf(L.x, fmaxf(L.y, L.z)); if (q > 6) L = mul(L, 6 / q); (void)lastn; return L; }

/* ---------- camera, threads ---------- */
static int Wd, Hd, SPP, Y0, Y1; static V CO, CX, CY, CZ; static float HALF, APER, FOCUS, SHX, SHY; static float *IMG; static int next; static pthread_mutex_t mu = PTHREAD_MUTEX_INITIALIZER;
static void *work(void *a) { (void)a; for (;;) { pthread_mutex_lock(&mu); int y = next++; pthread_mutex_unlock(&mu); if (y >= Y1) return 0;
    for (int x = 0; x < Wd; x++) { Rng r = {((unsigned long long)(y * 73856093u ^ x * 19349663u) << 20) ^ 0x9E3779B97F4A7C15ull ^ ((unsigned long long)x << 3)}; for (int k = 0; k < 6; k++) rf(&r); float o[6]; for (int k = 0; k < 6; k++) o[k] = rf(&r); V s = {0, 0, 0}; int mulk = (int)(rf(&r) * SPP) | 1;
      for (int i = 0; i < SPP; i++) { int j = (int)(((long long)i * mulk) % SPP), k2 = (int)(((long long)i * (mulk * 5 + 2) + 7) % SPP); float a = fmodf(o[0] + i * .754877666f, 1), b = fmodf(o[1] + i * .569840291f, 1); float px = (x + a - Wd * .5f) / (Wd * .5f) * HALF + SHX, py = -(y + b - Hd * .5f) / (Wd * .5f) * HALF + SHY; V d = norm(add(CZ, add(mul(CX, px), mul(CY, py)))); V ro = CO;
        if (APER > 0) { float ra = APER * sqrtf(fmodf(o[2] + j * .754877666f, 1)), ph = 2 * PI * fmodf(o[3] + j * .569840291f, 1); V foc = add(CO, mul(d, FOCUS / dot(d, CZ))); ro = add(CO, add(mul(CX, ra * cosf(ph)), mul(CY, ra * sinf(ph)))); d = norm(sub(foc, ro)); }
        s = add(s, trace(ro, d, &r, fmodf(o[4] + k2 * .754877666f, 1), fmodf(o[5] + k2 * .569840291f, 1))); }
      float *q = IMG + ((size_t)(y - Y0) * Wd + x) * 3; q[0] = s.x / SPP; q[1] = s.y / SPP; q[2] = s.z / SPP; } } }
static float opt(int c, char **v, const char *k, float d) { size_t n = strlen(k); for (int i = 1; i < c; i++) if (!strncmp(v[i], k, n) && v[i][n] == '=') return atof(v[i] + n + 1); return d; }
int main(int c, char **v) { const char *out = v[1];
  Wd = opt(c, v, "w", 520); Hd = opt(c, v, "h", roundf(Wd * 1066.f / 1600)); SPP = opt(c, v, "spp", 32); Y0 = opt(c, v, "y0", 0); Y1 = opt(c, v, "y1", Hd); PULL = opt(c, v, "pull", 46);
  SPINE = load("spine.ppm"); TOP = load("top.pgm"); END = load("end.pgm"); COVER = load("cover.pgm"); BOOK = load("book.pgm"); DISC = load("disc.pgm");
  float r = .85f; box(0, 184, 0, 3, -144, 0, r, 0, CASE); box(0, 184, 73, 76, -144, 0, r, 0, CASE); box(0, 3, 0, 76, -144, 0, r, 0, CASE); box(181, 184, 0, 76, -144, 0, r, 0, CASE); box(0, 184, 0, 76, -144, -141, r, 0, CASE);
  if (!opt(c, v, "out", 0)) box(3.3f, 180.7f, 3.1f, 24.95f, -140 + PULL, PULL, .6f, 0, VOL1); else box(3, 181, 24.55f, 25.12f, -141, -1.2f, .1f, 0, CASE); box(3.4f, 180.6f, 25.15f, 46.95f, -140.4f, -.4f, .6f, 0, VOL2); box(3.3f, 180.7f, 47.1f, 68.9f, -140.9f, -.9f, .6f, 0, VOL3);
  hasBook = opt(c, v, "book", 1); hasDisc = opt(c, v, "disc", 1); BLACKB = opt(c, v, "blackb", 1); float bx = opt(c, v, "bx", -70), bz = opt(c, v, "bz", 150), by = opt(c, v, "byaw", 20) * PI / 180;
  if (hasBook) box(bx - 88, bx + 88, .02f, 3.2f, bz - 69, bz + 69, .22f, by, BOOKLET);
  DISCX = opt(c, v, "dx", -90); DISCZ = opt(c, v, "dz", 175); DISCY = opt(c, v, "dy", 3.25f); DROT = opt(c, v, "drot", 0) * PI / 180;
  float yaw = opt(c, v, "yaw", 28) * PI / 180, pit = opt(c, v, "pitch", 24) * PI / 180, dist = opt(c, v, "dist", 1050); V tg = v3(opt(c, v, "tx", 70), opt(c, v, "ty", 24), opt(c, v, "tz", 30));
  CZ = v3(sinf(yaw) * cosf(pit), -sinf(pit), -cosf(yaw) * cosf(pit)); CO = sub(tg, mul(CZ, dist)); CX = norm(cross(CZ, v3(0, 1, 0))); CY = cross(CX, CZ); HALF = opt(c, v, "field", 290) / 2 / dist; APER = opt(c, v, "aper", 0); FOCUS = opt(c, v, "focus", dist); SHX = opt(c, v, "shx", 0); SHY = opt(c, v, "shy", 0);
  float kaz = opt(c, v, "kaz", 42) * PI / 180, kel = opt(c, v, "kel", 26) * PI / 180, kd = opt(c, v, "kdist", 1500), ks = opt(c, v, "ksize", 90), ke = opt(c, v, "key", 1) * 3.4f * kd * kd / (ks * ks); V aim = v3(60, 20, 40);
  light(add(aim, v3(-sinf(kaz) * cosf(kel) * kd, sinf(kel) * kd, cosf(kaz) * cosf(kel) * kd)), aim, ks, ks, v3(ke, ke * .985f, ke * .955f), 1);
  GSIN = sinf(kaz); GCOS = cosf(kaz); GB0 = opt(c, v, "gb", GB0); GBW = opt(c, v, "gw", GBW); GA1 = opt(c, v, "ga", GA1); GS = opt(c, v, "gs", GS);
  float be = opt(c, v, "back", 1) * .62f; light(v3(opt(c, v, "bkx", 420), 720, -1300), v3(90, 40, 0), 1300, 420, v3(be, be * 1.0f, be * 1.03f), 0);
  float fe = opt(c, v, "fill", 1) * .16f; light(v3(-300, 1500, 700), v3(60, 0, 40), 900, 900, v3(fe, fe, fe * 1.03f), 0);
  IMG = calloc((size_t)Wd * (Y1 - Y0) * 3, 4); next = Y0; int nt = opt(c, v, "th", 4); pthread_t th[16]; for (int i = 0; i < nt; i++) pthread_create(&th[i], 0, work, 0); for (int i = 0; i < nt; i++) pthread_join(th[i], 0);
  FILE *f = fopen(out, "wb"); fprintf(f, "PF\n%d %d\n-1.0\n", Wd, Y1 - Y0); for (int y = Y1 - Y0 - 1; y >= 0; y--) fwrite(IMG + (size_t)y * Wd * 3, 12, Wd, f); fclose(f); return 0; }
