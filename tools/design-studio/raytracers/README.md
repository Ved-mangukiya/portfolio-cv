# Ray tracers

Four small C programs, each written for one picture in the vault. Their results are already in `../templates/`, so
nothing here runs when the site or the designs are built. They are kept so the pictures can be made again.

| Program | Draws | For |
|---|---|---|
| `museum-sign.c` | the bronze signs in the corridor, and one cut at three hours of the day | `maritime-museum-sign` |
| `film-box.c` | the slipcase, its three volumes, the booklet and the disc, and the two film frames | `cinema-criterion-box` |
| `diamond.c`, `diamond-stone.c` | a round brilliant and the colours one ray of white light leaves it with | `surat-diamond-monograph` |
| `kite-tissue.c` | creased tissue paper | `kite-uttarayan-poster` |

```sh
clang -O3 -ffast-math -march=native -o museum-sign museum-sign.c -lpthread -lm
clang -O3 -ffast-math -march=native -o film-box film-box.c -lpthread -lm
clang -O3 -ffast-math -march=native -o diamond diamond.c diamond-stone.c -lm
clang -O3 -ffast-math -o kite-tissue kite-tissue.c -lm
```

`museum-sign` and `film-box` take `name=value` settings and write a `.pfm`. The final corridor, in four bands:

```sh
./museum-sign m0.pfm w=2060 h=1372 spp=240 y0=0 y1=343 ink=ink.pgm inkpx=3.2491 envg=.5 sun=1.6 x=-585 two=1 x2=-230 z2=-13500
```

The wall plate at 12.30 on 20 October in Lothal, with the real direction of the sun:

```sh
./museum-sign noon.pfm mode=1 ink=ink2.pgm inkpx=4 inkx=170 inky=194.5 w=2060 h=695 spp=140 yaw=13 pitch=17 dist=1150 \
  field=560 tx=394 ty=179 aper=8 focus=1180 relief=2.6 bev=1.1 da=47.5 db=.5 soft=.006 env=3 sx=-.0172 sy=.8402 sz=.5419 \
  e=1.35 er=1 eg=.965 eb=.90 envg=.85 gx=0 gl=1.75 gd=.10 al=.14 pc=1.8 pa=.95
```

The box set:

```sh
./film-box box.pfm w=2060 h=1372 spp=200 yaw=25 pitch=27 field=360 shy=.006 tx=114 ty=30 tz=56 bx=57 bz=171 byaw=-9 \
  dx=-72 dz=127 gb=45 gw=178 kaz=50 kel=24 aper=2.0 focus=1072 shx=-.0048
```

The stone, then its fire (40 wavelengths of light followed through 57 facets):

```sh
./diamond body body.pfm 1720 5 2 22.5
./diamond fire fire.pfm 1720 5 3 0.0516 0.0016 22.5 40
```

The lettering (`ink*.pgm`) and the photograph go in as plain PGM and PPM files.
