/**
 * Watercolor-style blue floral illustrations as SVG markup strings.
 * Deterministic (seeded) so server and client render identical markup.
 */

export type FloraKind = "corner" | "portrait";

function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
type Rnd = () => number;

const f = (n: number) => n.toFixed(1);
const petal = (len: number, w: number) =>
  `M0 0 C${f(-w)} ${f(-len * 0.3)} ${f(-w * 0.9)} ${f(-len * 0.95)} 0 ${f(-len)} C${f(w * 0.9)} ${f(-len * 0.95)} ${f(w)} ${f(-len * 0.3)} 0 0Z`;
const leafPath = (len: number, w: number) => `M0 0 Q${f(w)} ${f(-len / 2)} 0 ${f(-len)} Q${f(-w)} ${f(-len / 2)} 0 0Z`;

function ring(n: number, len: number, w: number, fill: string, rot0: number, rnd: Rnd, extra = "") {
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = rot0 + (360 / n) * i + (rnd() - 0.5) * 14;
    const l = len * (0.9 + rnd() * 0.18);
    out += `<path d="${petal(l, w)}" fill="url(#${fill})" transform="rotate(${f(a)})" ${extra}/>`;
  }
  return out;
}

function bloom(x: number, y: number, r: number, rnd: Rnd, white = false) {
  const rot = rnd() * 360;
  const dark = white ? "fpWhite" : "fpDark";
  const mid = white ? "fpWhite" : "fpMid";
  let g = `<g transform="translate(${x} ${y})"><g class="bloom" filter="url(#fWater)">`;
  g += ring(9, r, r * 0.6, dark, rot, rnd, 'opacity=".95"');
  g += ring(8, r * 0.78, r * 0.5, mid, rot + 20, rnd);
  g += ring(6, r * 0.55, r * 0.42, "fpLight", rot + 40, rnd);
  g += ring(5, r * 0.33, r * 0.3, "fpWhite", rot + 10, rnd);
  g += `<circle r="${f(r * 0.13)}" fill="url(#fCenter)"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g += `<circle cx="${f(Math.cos(a) * r * 0.2)}" cy="${f(Math.sin(a) * r * 0.2)}" r="${f(r * 0.035)}" fill="#b98a4f"/>`;
  }
  return g + "</g></g>";
}

function bud(x: number, y: number, r: number, rnd: Rnd) {
  const a = 100 + rnd() * 60;
  return `<g transform="translate(${x} ${y}) rotate(${f(a)})">
    <path d="${leafPath(r * 2.2, r * 0.9)}" fill="url(#fLeaf)" transform="rotate(-25)"/>
    <path d="${leafPath(r * 2.2, r * 0.9)}" fill="url(#fLeaf)" transform="rotate(25)"/>
    <path d="${petal(r * 2, r * 0.9)}" fill="url(#fpMid)"/>
  </g>`;
}

function sprig(x: number, y: number, angle: number, len: number, count: number, rnd: Rnd, cls: string, light = false) {
  const fill = light ? "fLeafLight" : "fLeaf";
  let g = `<g transform="translate(${x} ${y}) rotate(${angle})"><g class="sway ${cls}">`;
  g += `<path d="M0 0 Q${f(len * 0.12)} ${f(-len * 0.5)} 0 ${f(-len)}" stroke="#1f2a6b" stroke-width="1.6" fill="none" opacity=".75"/>`;
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const side = i % 2 ? 1 : -1;
    const ll = (len / count) * (1.15 - t * 0.4) * (0.9 + rnd() * 0.3);
    g += `<path d="${leafPath(ll, ll * 0.32)}" fill="url(#${fill})" transform="translate(${f(len * 0.06 * Math.sin(t * Math.PI))} ${f(-len * t)}) rotate(${f(side * (38 + rnd() * 18))})"/>`;
  }
  g += `<path d="${leafPath(len / count, (len / count) * 0.3)}" fill="url(#${fill})" transform="translate(0 ${f(-len)})"/>`;
  return g + "</g></g>";
}

const ghostLeaf = (x: number, y: number, angle: number, len: number) =>
  `<path d="${leafPath(len, len * 0.28)}" fill="#a9bfe7" opacity=".28" filter="url(#fSoft)" transform="translate(${x} ${y}) rotate(${angle})"/>`;

function berries(x: number, y: number, rnd: Rnd) {
  let g = "";
  for (let i = 0; i < 5; i++) {
    g += `<circle cx="${f(x + (rnd() - 0.5) * 30)}" cy="${f(y + (rnd() - 0.5) * 30)}" r="${f(2 + rnd() * 2.5)}" fill="${rnd() > 0.5 ? "#2a42a3" : "#b98a4f"}" opacity=".85"/>`;
  }
  return g;
}

/** Inner SVG markup for a 400×400 viewBox, drawn into the top-left corner. */
export function floraMarkup(kind: FloraKind, seed: number): string {
  const rnd = seeded(seed);
  let s = "";
  if (kind === "portrait") {
    s += ghostLeaf(30, 30, 130, 170);
    s += sprig(40, 40, 115, 150, 5, rnd, "s2");
    s += sprig(40, 40, 160, 130, 4, rnd, "s3", true);
    s += bloom(80, 80, 52, rnd);
    s += bloom(150, 60, 26, rnd, true);
    s += bud(60, 150, 11, rnd);
    s += berries(170, 120, rnd);
    return s;
  }
  [100, 122, 145, 168].forEach((a, i) => (s += ghostLeaf(10, 10, a, 230 + i * 30)));
  s += sprig(20, 20, 102, 260, 7, rnd, "");
  s += sprig(20, 20, 128, 300, 8, rnd, "s2", true);
  s += sprig(20, 20, 162, 250, 6, rnd, "s3");
  s += sprig(60, 30, 95, 160, 4, rnd, "s3", true);
  s += berries(250, 120, rnd) + berries(130, 250, rnd);
  s += bud(275, 60, 13, rnd) + bud(60, 285, 12, rnd) + bud(230, 210, 10, rnd);
  s += bloom(205, 42, 42, rnd);
  s += bloom(42, 205, 44, rnd);
  s += bloom(168, 158, 34, rnd, true);
  s += bloom(92, 92, 72, rnd);
  return s;
}

/** Shared gradients and filters, rendered once in the page. */
export const floraDefs = `
<linearGradient id="fpDark" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#121a52"/><stop offset=".55" stop-color="#2a42a3"/><stop offset="1" stop-color="#a7bdee"/></linearGradient>
<linearGradient id="fpMid" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#141d62"/><stop offset=".5" stop-color="#3552b8"/><stop offset="1" stop-color="#b9cbf0"/></linearGradient>
<linearGradient id="fpLight" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#23379a"/><stop offset=".6" stop-color="#8aa3e3"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<linearGradient id="fpWhite" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#9fb4e4"/><stop offset=".5" stop-color="#e9effb"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
<linearGradient id="fLeaf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#16226a"/><stop offset="1" stop-color="#5674d0"/></linearGradient>
<linearGradient id="fLeafLight" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5b78cf"/><stop offset="1" stop-color="#bcd0f2"/></linearGradient>
<radialGradient id="fCenter"><stop offset="0" stop-color="#f6e2b8"/><stop offset="1" stop-color="#b98a4f"/></radialGradient>
<filter id="fWater" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="fSoft"><feGaussianBlur stdDeviation="2.2"/></filter>`;
