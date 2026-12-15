/**
 * Lottie (Bodymovin) animations built in code — no external JSON files.
 * Played with lottie-web via <Lottie name="..." />.
 */

type Vec = number[];
type Color = [number, number, number, number];
type Prop = { a: 0; k: unknown } | { a: 1; k: unknown[] };
type Shape = Record<string, unknown>;
export type LottieJSON = Record<string, unknown>;

const NAVY: Color = [0.122, 0.165, 0.42, 1];
const BLUE: Color = [0.184, 0.263, 0.627, 1];
const SKY: Color = [0.78, 0.84, 0.95, 1];
const GOLD: Color = [0.725, 0.541, 0.31, 1];
const GOLD2: Color = [0.886, 0.753, 0.541, 1];
const WHITE: Color = [1, 1, 1, 1];

const st = (k: unknown): Prop => ({ a: 0, k });
/** keyframes: [[frame, value[]], ...] with ease-in-out */
const kf = (frames: [number, Vec][]): Prop => ({
  a: 1,
  k: frames.map(([t, s], i) =>
    i < frames.length - 1 ? { t, s, i: { x: 0.45, y: 1 }, o: { x: 0.55, y: 0 } } : { t, s }
  ),
});

type TrOpts = Partial<Record<"p" | "a" | "s" | "r" | "o", Prop>>;
const tr = (o: TrOpts = {}): Shape => ({
  ty: "tr",
  p: o.p ?? st([0, 0]), a: o.a ?? st([0, 0]), s: o.s ?? st([100, 100]),
  r: o.r ?? st(0), o: o.o ?? st(100), sk: st(0), sa: st(0),
});
const group = (items: Shape[], t?: TrOpts): Shape => ({ ty: "gr", it: [...items, tr(t)] });
const fill = (c: Color, o = 100): Shape => ({ ty: "fl", c: st(c), o: st(o), r: 1 });
const stroke = (c: Color, w: number): Shape => ({ ty: "st", c: st(c), o: st(100), w: st(w), lc: 2, lj: 2, ml: 4 });
const ellipse = (p: Vec, s: Vec): Shape => ({ ty: "el", p: st(p), s: st(s), d: 1 });
const rect = (p: Vec, s: Vec, r: number): Shape => ({ ty: "rc", p: st(p), s: st(s), r: st(r), d: 1 });
const zeros = (n: number): Vec[] => Array.from({ length: n }, () => [0, 0]);
const path = (v: Vec[], i: Vec[], o: Vec[], c = true): Shape => ({ ty: "sh", ks: st({ v, i, o, c }), d: 1 });
const poly = (v: Vec[], c = true) => path(v, zeros(v.length), zeros(v.length), c);
const trim = (s: Prop, e: Prop): Shape => ({ ty: "tm", s, e, o: st(0), m: 1 });

type LayerKs = Partial<Record<"o" | "r" | "p" | "a" | "s", Prop>>;
function makeLayers() {
  let ind = 0;
  return (nm: string, shapes: Shape[], ks: LayerKs, op: number) => ({
    ddd: 0, ind: ++ind, ty: 4, nm, sr: 1, ao: 0, ip: 0, op, st: 0, bm: 0,
    ks: { o: st(100), r: st(0), p: st([0, 0, 0]), a: st([0, 0, 0]), s: st([100, 100, 100]), ...ks },
    shapes,
  });
}
const comp = (nm: string, w: number, h: number, op: number, layers: unknown[]): LottieJSON =>
  ({ v: "5.7.4", fr: 30, ip: 0, op, w, h, nm, ddd: 0, assets: [], layers });

const scale = (pts: Vec[], k: number) => pts.map(([x, y]) => [x * k, y * k]);
const heart = (k = 1) =>
  path(
    scale([[0, 35], [-40, -8], [0, -22], [40, -8]], k),
    scale([[15, -12], [0, 20], [-5, -25], [0, -30]], k),
    scale([[-15, -12], [0, -30], [5, -25], [0, 20]], k)
  );
const sparkle = (r: number) =>
  poly([[0, -r], [r * 0.25, -r * 0.25], [r, 0], [r * 0.25, r * 0.25], [0, r], [-r * 0.25, r * 0.25], [-r, 0], [-r * 0.25, -r * 0.25]]);

/* 1. Beating heart with floating mini-hearts */
function heartAnim() {
  const layer = makeLayers();
  const OP = 60;
  const mini = (nm: string, x: number, d: number, c: Color) =>
    layer(nm, [group([heart(0.28), fill(c)])], {
      p: kf([[d, [x, 140, 0]], [d + 40, [x + (x > 100 ? 14 : -14), 40, 0]]]),
      o: kf([[d, [0]], [d + 8, [100]], [d + 32, [80]], [d + 40, [0]]]),
      s: kf([[d, [40, 40, 100]], [d + 40, [100, 100, 100]]]),
    }, OP);
  return comp("heart", 200, 200, OP, [
    mini("mini1", 62, 4, GOLD),
    mini("mini2", 140, 16, SKY),
    layer("heart", [group([heart(1), fill(NAVY)]), group([heart(0.55), fill(BLUE, 60)], { p: st([-8, -6]) })], {
      p: st([100, 104, 0]),
      s: kf([[0, [100, 100, 100]], [7, [116, 116, 100]], [14, [98, 98, 100]], [21, [110, 110, 100]], [32, [100, 100, 100]], [60, [100, 100, 100]]]),
    }, OP),
    layer("burst", [group([ellipse([0, 0], [80, 80]), stroke(GOLD, 2)])], {
      p: st([100, 100, 0]),
      s: kf([[4, [60, 60, 100]], [34, [190, 190, 100]]]),
      o: kf([[4, [0]], [8, [80]], [34, [0]]]),
    }, OP),
  ]);
}

/* 2. Interlocking wedding rings that draw, sparkle and un-draw */
function ringsAnim() {
  const layer = makeLayers();
  const OP = 120;
  const draw = (d: number) => trim(kf([[d + 80, [0]], [d + 108, [100]]]), kf([[d, [0]], [d + 30, [100]]]));
  return comp("rings", 220, 160, OP, [
    layer("spark1", [group([sparkle(9), fill(GOLD2)])], {
      p: st([150, 34, 0]),
      s: kf([[30, [0, 0, 100]], [40, [110, 110, 100]], [55, [0, 0, 100]], [70, [90, 90, 100]], [82, [0, 0, 100]]]),
      r: kf([[30, [0]], [82, [180]]]),
    }, OP),
    layer("spark2", [group([sparkle(6), fill(GOLD)])], {
      p: st([62, 118, 0]),
      s: kf([[45, [0, 0, 100]], [56, [100, 100, 100]], [70, [0, 0, 100]]]),
    }, OP),
    layer("diamond", [group([poly([[0, -11], [9, -2], [0, 9], [-9, -2]]), fill(WHITE), stroke(GOLD, 1.5)])], {
      p: st([88, 38, 0]),
      s: kf([[25, [0, 0, 100]], [36, [115, 115, 100]], [44, [100, 100, 100]], [86, [100, 100, 100]], [100, [0, 0, 100]]]),
    }, OP),
    layer("ringGold", [group([ellipse([0, 0], [74, 74]), stroke(GOLD, 6), draw(0)])], {
      p: st([88, 86, 0]), r: kf([[0, [-90]], [40, [0]], [120, [8]]]),
    }, OP),
    layer("ringNavy", [group([ellipse([0, 0], [74, 74]), stroke(NAVY, 6), draw(10)])], {
      p: st([132, 86, 0]), r: kf([[0, [90]], [40, [0]], [120, [-8]]]),
    }, OP),
  ]);
}

/* 3. Scroll-down mouse */
function scrollAnim() {
  const layer = makeLayers();
  const OP = 50;
  return comp("scroll", 60, 100, OP, [
    layer("wheel", [group([rect([0, 0], [6, 12], 3), fill(NAVY)])], {
      p: kf([[0, [30, 30, 0]], [30, [30, 50, 0]], [50, [30, 30, 0]]]),
      o: kf([[0, [100]], [28, [0]], [36, [0]], [50, [100]]]),
    }, OP),
    layer("mouse", [group([rect([0, 0], [34, 56], 17), stroke(NAVY, 2.5)])], { p: st([30, 44, 0]) }, OP),
    layer("chevron", [group([poly([[-7, 0], [0, 6], [7, 0]], false), stroke(GOLD, 2.5)])], {
      p: kf([[0, [30, 82, 0]], [25, [30, 90, 0]], [50, [30, 82, 0]]]),
      o: kf([[0, [30]], [25, [100]], [50, [30]]]),
    }, OP),
  ]);
}

/* 4. Love letter with a rising heart */
function letterAnim() {
  const layer = makeLayers();
  const OP = 90;
  return comp("letter", 240, 200, OP, [
    layer("front", [
      group([poly([[-60, -30], [0, 12], [60, -30], [60, 40], [-60, 40]]), fill(WHITE)]),
      group([poly([[-60, -30], [0, 12], [60, -30]], false), stroke(NAVY, 2)]),
      group([rect([0, 5], [120, 70], 6), stroke(NAVY, 2)]),
    ], { p: kf([[0, [120, 132, 0]], [45, [120, 128, 0]], [90, [120, 132, 0]]]) }, OP),
    layer("heart", [group([heart(0.42), fill(NAVY)])], {
      p: kf([[0, [120, 140, 0]], [40, [120, 70, 0]], [90, [120, 64, 0]]]),
      s: kf([[0, [30, 30, 100]], [40, [100, 100, 100]], [52, [112, 112, 100]], [62, [100, 100, 100]]]),
      o: kf([[0, [0]], [12, [100]], [72, [100]], [88, [0]]]),
    }, OP),
    layer("spark", [group([sparkle(7), fill(GOLD)])], {
      p: st([158, 54, 0]),
      s: kf([[40, [0, 0, 100]], [52, [100, 100, 100]], [66, [0, 0, 100]]]),
    }, OP),
    layer("back", [group([rect([0, 0], [120, 70], 6), fill(SKY)])], {
      p: kf([[0, [120, 137, 0]], [45, [120, 133, 0]], [90, [120, 137, 0]]]),
    }, OP),
  ]);
}

export const lottieAnimations = {
  heart: heartAnim,
  rings: ringsAnim,
  scroll: scrollAnim,
  letter: letterAnim,
};
export type LottieName = keyof typeof lottieAnimations;
