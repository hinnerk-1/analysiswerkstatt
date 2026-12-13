"use strict";
{
const $ = id => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PI = Math.PI, abs = Math.abs;
const fmt = (n, d = 2) => { if (!isFinite(n)) return "–"; const v = +n.toFixed(d); return (Object.is(v, -0) ? 0 : v).toLocaleString("de-DE", { maximumFractionDigits: d }).replace(/-/g, "−"); };
const FARBE = { petrol: "#0e4a5a", zin: "#be371d", ber: "#e6a100", sch: "#5b6fb5", tinte: "#123a46", grob: "#d9cca8", fein: "#e8dfc6", leise: "#4f5f66" };

/* ---------- Funktionen: f, f′ und Stammfunktion F ---------- */
const FUN = {
  sq:   { name: "x²", f: x => x * x, d: x => 2 * x, F: x => x ** 3 / 3, dom: [-3, 3], crit: [0], x0: 1, a: 0, b: 2 },
  cub:  { name: "x³", f: x => x ** 3, d: x => 3 * x * x, F: x => x ** 4 / 4, dom: [-3, 3], crit: [0], x0: 1, a: -2, b: 2 },
  cub3: { name: "x³−3x", f: x => x ** 3 - 3 * x, d: x => 3 * x * x - 3, F: x => x ** 4 / 4 - 1.5 * x * x, dom: [-3, 3], crit: [-1, 1], x0: 1.5, a: -2, b: 2 },
  sin:  { name: "sin x", f: Math.sin, d: Math.cos, F: x => -Math.cos(x), dom: [-2 * PI, 2 * PI], crit: [-1.5 * PI, -0.5 * PI, 0.5 * PI, 1.5 * PI], x0: 1, a: 0, b: 3, pi: true },
  exp:  { name: "eˣ", f: Math.exp, d: Math.exp, F: Math.exp, dom: [-3, 3], crit: [], x0: 0.5, a: -1, b: 1.5 }
};
const ORDER = ["sq", "cub", "cub3", "sin", "exp"];
const SH = 1.5;                                    // größtes h
const hVon = s => 0.001 * (SH / 0.001) ** (s / 100); // Schieberegler 0…100 → h von 0,001 (links) bis 1,5 (rechts)
const sVon = h => Math.round(100 * Math.log(h / 0.001) / Math.log(SH / 0.001));
const runden = (v, stp, hoch) => +((hoch ? Math.ceil(v / stp - 1e-9) : Math.floor(v / stp + 1e-9)) * stp).toFixed(4);
const st = {};                                     // Einstellungen je Funktion
for (const k of ORDER) st[k] = { x0: FUN[k].x0, s: 60, a: FUN[k].a, b: FUN[k].b, n: 6, C: 0 };
const z = { modus: "abl", fun: "sq", tang: true, ober: true, lauf: 0 };
const cur = () => FUN[z.fun], S = () => st[z.fun];

/* ---------- Zeichenfläche ---------- */
class Plot {
  constructor(cv) { this.cv = cv; this.ctx = cv.getContext("2d"); this.m = { l: 38, r: 12, t: 12, b: 24 }; }
  groesse() {
    const r = this.cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    this.w = Math.max(100, Math.floor(r.width)); this.h = Math.max(80, Math.floor(r.height));
    if (this.cv.width !== Math.round(this.w * dpr) || this.cv.height !== Math.round(this.h * dpr)) { this.cv.width = Math.round(this.w * dpr); this.cv.height = Math.round(this.h * dpr); }
    this.dpr = dpr;
  }
  range(x0, x1, y0, y1) { this.x0 = x0; this.x1 = x1; this.y0 = y0; this.y1 = y1; }
  X(x) { return this.m.l + (x - this.x0) / (this.x1 - this.x0) * (this.w - this.m.l - this.m.r); }
  Y(y) { return this.h - this.m.b - (y - this.y0) / (this.y1 - this.y0) * (this.h - this.m.t - this.m.b); }
  begin() { const c = this.ctx; this.groesse(); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h); c.fillStyle = "#fffdf6"; c.fillRect(0, 0, this.w, this.h); return c; }
  clip() { const c = this.ctx; c.save(); c.beginPath(); c.rect(this.m.l, this.m.t, this.w - this.m.l - this.m.r, this.h - this.m.t - this.m.b); c.clip(); }
  grid(pi) {
    const c = this.ctx; c.lineWidth = 1; c.strokeStyle = FARBE.fein; c.fillStyle = FARBE.leise; c.font = `500 ${this.w < 380 ? 10 : 12}px "Overpass Mono", monospace`;
    const xs = pi ? PI / 2 : 1;
    c.textAlign = "center"; c.textBaseline = "top";
    for (let x = Math.ceil(this.x0 / xs - 1e-9) * xs; x <= this.x1 + 1e-9; x += xs) {
      const X = Math.round(this.X(x)) + .5; c.beginPath(); c.moveTo(X, this.m.t); c.lineTo(X, this.h - this.m.b); c.stroke();
      const k = Math.round(x / xs);
      if (k !== 0 && (pi ? k % 2 === 0 : k % (this.w < 420 ? 2 : 1) === 0)) c.fillText(pi ? (k / 2 === 1 ? "π" : k / 2 === -1 ? "−π" : (k / 2) + "π").replace("-", "−") : fmt(x, 0), this.X(x), Math.min(this.h - this.m.b + 4, Math.max(this.m.t + 2, this.Y(0) + 4)));
    }
    const yr = this.y1 - this.y0, rohe = yr / 6, mag = 10 ** Math.floor(Math.log10(rohe)), schritt = [1, 2, 2.5, 5, 10].map(v => v * mag).find(v => v >= rohe) || mag * 10;
    c.textAlign = "right"; c.textBaseline = "middle";
    for (let y = Math.ceil(this.y0 / schritt - 1e-9) * schritt; y <= this.y1 + 1e-9; y += schritt) {
      const Y = Math.round(this.Y(y)) + .5; c.beginPath(); c.moveTo(this.m.l, Y); c.lineTo(this.w - this.m.r, Y); c.stroke();
      if (abs(y) > 1e-9) c.fillText(fmt(y, 2), this.m.l - 5, this.Y(y));
    }
    c.strokeStyle = FARBE.tinte; c.lineWidth = 1.5; c.beginPath();
    if (this.y0 < 0 && this.y1 > 0) { c.moveTo(this.m.l, this.Y(0)); c.lineTo(this.w - this.m.r, this.Y(0)); }
    if (this.x0 < 0 && this.x1 > 0) { c.moveTo(this.X(0), this.m.t); c.lineTo(this.X(0), this.h - this.m.b); }
    c.stroke();
  }
  curve(f, farbe, breite, strich) {
    const c = this.ctx; c.save(); this.clip(); c.strokeStyle = farbe; c.lineWidth = breite; c.lineJoin = "round"; c.setLineDash(strich || []); c.beginPath();
    const n = Math.max(240, this.w); for (let i = 0; i <= n; i++) { const x = this.x0 + (this.x1 - this.x0) * i / n, X = this.X(x), Y = this.Y(f(x)); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }
    c.stroke(); c.restore();
  }
  line(x, y, m, farbe, breite, strich) { // Gerade durch (x|y) mit Steigung m über die ganze Breite
    const c = this.ctx; c.save(); this.clip(); c.strokeStyle = farbe; c.lineWidth = breite; c.setLineDash(strich || []); c.beginPath();
    c.moveTo(this.X(this.x0), this.Y(y + m * (this.x0 - x))); c.lineTo(this.X(this.x1), this.Y(y + m * (this.x1 - x))); c.stroke(); c.restore();
  }
  seg(x1, y1, x2, y2, farbe, breite, strich) { const c = this.ctx; c.save(); this.clip(); c.strokeStyle = farbe; c.lineWidth = breite; c.setLineDash(strich || []); c.beginPath(); c.moveTo(this.X(x1), this.Y(y1)); c.lineTo(this.X(x2), this.Y(y2)); c.stroke(); c.restore(); }
  dot(x, y, farbe, r = 5.5, hohl = false) {
    const c = this.ctx, X = this.X(x), Y = this.Y(y); if (X < this.m.l - 1 || X > this.w - this.m.r + 1 || Y < this.m.t - 1 || Y > this.h - this.m.b + 1) return;
    c.save(); c.lineWidth = 3; c.strokeStyle = hohl ? farbe : "#fff"; c.fillStyle = hohl ? "#fffdf6" : farbe; c.beginPath(); c.arc(X, Y, r, 0, 7); c.stroke(); if (!hohl) c.fill(); else { c.fill(); c.lineWidth = 2.5; c.stroke(); } c.restore();
  }
  text(t, x, y, farbe, ausr = "left", gr = 13) {
    const c = this.ctx; c.save(); c.font = `600 ${this.w < 380 ? gr - 2 : gr}px "Public Sans", sans-serif`; c.textAlign = ausr; c.textBaseline = "alphabetic"; c.lineWidth = 4; c.strokeStyle = "#fffdf6"; c.lineJoin = "round"; c.strokeText(t, x, y); c.fillStyle = farbe; c.fillText(t, x, y); c.restore();
  }
  label(t, px, py, farbe, ausr = "left", gr = 13, pad = 10) {
    const c = this.ctx, fs = this.w < 380 ? gr - 2 : gr;
    c.save(); c.font = `600 ${fs}px "Public Sans", sans-serif`;
    const tw = c.measureText(t).width;
    const minX = this.m.l + 4, maxX = this.w - this.m.r - 4;
    let a = ausr, x = a === "right" ? px - pad : px + pad;
    if (a === "left" && x + tw > maxX) { a = "right"; x = px - pad; }
    else if (a === "right" && x - tw < minX) { a = "left"; x = px + pad; }
    if (a === "left") x = Math.max(minX, Math.min(maxX - tw, x));
    else x = Math.min(maxX, Math.max(minX + tw, x));
    const y = Math.max(this.m.t + 14, Math.min(this.h - this.m.b - 6, py));
    c.textAlign = a; c.textBaseline = "alphabetic";
    c.lineWidth = 4; c.strokeStyle = "#fffdf6"; c.lineJoin = "round";
    c.strokeText(t, x, y); c.fillStyle = farbe; c.fillText(t, x, y);
    c.restore();
  }
}
const gf = new Plot($("gf")), gg = new Plot($("gg"));

const sample = (f, a, b, n = 400) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= n; i++) { const v = f(a + (b - a) * i / n); lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
function yBereich(f, a, b, mitNull = true) { let [lo, hi] = sample(f, a, b); if (mitNull) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); } const pad = (hi - lo || 1) * .12; return [lo - pad, hi + pad]; }
const quad = (f, a, b, n = 2000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) { const x0 = a + i * h; s += h / 6 * (f(x0) + 4 * f(x0 + h / 2) + f(x0 + h)); } return s; };
const wurzeln = (g, a, b) => { const out = [], n = 2400; let x0 = a, v0 = g(a); for (let i = 1; i <= n; i++) { const x1 = a + (b - a) * i / n, v1 = g(x1); if (v0 === 0 || v0 * v1 < 0) { let lo = x0, hi = x1; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; (g(lo) * g(m) <= 0) ? hi = m : lo = m; } out.push((lo + hi) / 2); } x0 = x1; v0 = v1; } return out; };

/* ---------- Zeichnen ---------- */
function zeichneAbl() {
  const F = cur(), s = S(), h = hVon(s.s), x0 = s.x0, f = F.f, d = F.d, y0 = f(x0), yq = f(x0 + h), dq = (yq - y0) / h, ds = d(x0);
  const [dl, dh] = F.dom; const yb = yBereich(f, dl, dh);
  gf.range(dl, dh, yb[0], yb[1]); gf.begin(); gf.grid(F.pi);
  if (z.tang) gf.line(x0, y0, ds, "rgba(18,58,70,.7)", 1.6, [6, 5]);
  gf.line(x0, y0, dq, FARBE.zin, 3);
  gf.curve(f, FARBE.petrol, 3.5);
  // Steigungsdreieck der Sekante
  gf.seg(x0, y0, x0 + h, y0, FARBE.zin, 1.5, [4, 4]); gf.seg(x0 + h, y0, x0 + h, yq, FARBE.zin, 1.5, [4, 4]);
  const kreuz = z.tang ? wurzeln(x => f(x) - (y0 + ds * (x - x0)), dl, dh).filter(x => abs(x - x0) > 0.06) : [];
  kreuz.forEach(x => gf.dot(x, f(x), FARBE.tinte, 6, true));
  gf.dot(x0, y0, FARBE.petrol); gf.dot(x0 + h, yq, FARBE.zin, 5);
  gf.label("P", gf.X(x0), gf.Y(y0) - 10, FARBE.petrol, "right", 13, 8);
  if (h > .08 && x0 + h <= dh) gf.label("Q", gf.X(x0 + h), gf.Y(yq) - 10, FARBE.zin, "left", 13, 8);
  gf.label("f", gf.X(dh), gf.Y(f(dh)) + (f(dh) > 0 ? 18 : -8), FARBE.petrol, "right", 15, 10);
  // f′ unten
  const yd = yBereich(d, dl, dh); gg.range(dl, dh, yd[0], yd[1]); gg.begin(); gg.grid(F.pi);
  gg.seg(x0, yd[0], x0, yd[1], "rgba(18,58,70,.35)", 1.5, [4, 4]);
  gg.curve(d, FARBE.zin, 3.5);
  gg.dot(x0, ds, FARBE.zin, 6); gg.dot(x0, dq, FARBE.ber, 7, true);
  gg.label("f′", gg.X(dh), gg.Y(d(dh)) + (d(dh) > 0 ? 18 : -8), FARBE.zin, "right", 15, 10);
  gg.label(`f′(x₀) = ${fmt(ds, 2)}`, gg.X(x0), gg.Y(ds) - 10, FARBE.zin, "left", 13, 10);
  return { h, x0, y0, dq, ds, kreuz };
}
function streifen() {
  const F = cur(), s = S(), a = s.a, b = s.b, n = s.n, f = F.f, w = (b - a) / n; let u = 0, o = 0; const R = [];
  for (let i = 0; i < n; i++) { const xa = a + i * w, [lo, hi] = sample(f, xa, xa + w, 24); u += lo * w; o += hi * w; R.push([xa, xa + w, lo, hi]); }
  return { a, b, n, w, u, o, R, I: F.F(b) - F.F(a), A: quad(x => abs(f(x)), a, b), neg: sample(f, a, b)[0] < -1e-9 };
}
function zeichneInt() {
  const F = cur(), s = S(), f = F.f, T = streifen(), [dl, dh] = F.dom, yb = yBereich(f, dl, dh);
  gf.range(dl, dh, yb[0], yb[1]); gf.begin(); gf.grid(F.pi);
  const c = gf.ctx; c.save(); gf.clip();
  for (const [x1, x2, lo] of T.R) { c.fillStyle = lo >= 0 ? "rgba(230,161,0,.55)" : "rgba(91,111,181,.5)"; c.strokeStyle = lo >= 0 ? "#b17c00" : "#44569a"; c.lineWidth = 1; c.beginPath(); c.rect(gf.X(x1), Math.min(gf.Y(0), gf.Y(lo)), gf.X(x2) - gf.X(x1), abs(gf.Y(lo) - gf.Y(0))); c.fill(); c.stroke(); }
  if (z.ober) { c.strokeStyle = FARBE.zin; c.lineWidth = 1.6; c.setLineDash([5, 4]); for (const [x1, x2, , hi] of T.R) { c.beginPath(); c.rect(gf.X(x1), Math.min(gf.Y(0), gf.Y(hi)), gf.X(x2) - gf.X(x1), abs(gf.Y(hi) - gf.Y(0))); c.stroke(); } c.setLineDash([]); }
  c.restore();
  gf.seg(T.a, yb[0], T.a, yb[1], "rgba(18,58,70,.6)", 1.5, [4, 4]); gf.seg(T.b, yb[0], T.b, yb[1], "rgba(18,58,70,.6)", 1.5, [4, 4]);
  gf.curve(f, FARBE.petrol, 3.5);
  gf.label("a", gf.X(T.a), gf.m.t + 14, FARBE.tinte, "right", 13, 6); gf.label("b", gf.X(T.b), gf.m.t + 14, FARBE.tinte, "left", 13, 6);
  gf.label("f", gf.X(dh), gf.Y(f(dh)) + (f(dh) > 0 ? 18 : -8), FARBE.petrol, "right", 15, 10);
  // Stammfunktion unten: F + C
  const G = x => F.F(x) + s.C, G0 = F.F; const yg = yBereich(x => Math.min(G(x), G0(x)), dl, dh, false), yg2 = yBereich(x => Math.max(G(x), G0(x)), dl, dh, false);
  gg.range(dl, dh, Math.min(yg[0], yg2[0]), Math.max(yg[1], yg2[1])); gg.begin(); gg.grid(F.pi);
  gg.curve(G0, "rgba(18,58,70,.45)", 2, [6, 5]); gg.curve(G, FARBE.petrol, 3.5);
  gg.dot(T.a, G(T.a), FARBE.petrol); gg.dot(T.b, G(T.b), FARBE.petrol);
  gg.seg(T.b, G(T.a), T.b, G(T.b), FARBE.zin, 3); gg.seg(T.a, G(T.a), T.b, G(T.a), FARBE.zin, 1.5, [4, 4]);
  gg.label(`F(b) − F(a) = ${fmt(T.I, 2)}`, gg.X(T.b), (gg.Y(G(T.a)) + gg.Y(G(T.b))) / 2 + 4, FARBE.zin, "right", 13, 10);
  const fLab = s.C === 0 ? "F" : s.C > 0 ? `F + ${fmt(s.C, 1)}` : `F − ${fmt(-s.C, 1)}`;
  gg.label(fLab, gg.X(dh), gg.Y(G(dh)) + (G(dh) > gg.y1 / 2 ? 18 : -8), FARBE.petrol, "right", 15, 10);
  return T;
}

/* ---------- Anzeige ---------- */
const sv = i => `<svg viewBox="0 10 320 100" preserveAspectRatio="xMidYMid slice" role="img">${i}</svg>`;
const schild = (x, y, w, t) => `<g><rect x="${x}" y="${y}" width="${w}" height="24" rx="5" fill="#fff8d6" stroke="#8a6d1f" stroke-width="2"/><text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-family="Public Sans,sans-serif" font-weight="800" font-size="12" fill="#3a2d08">${t}</text></g>`;
function szeneAbl(ds, maxd) {
  const k = Math.max(-1, Math.min(1, ds / maxd));
  const nx = 246 + Math.cos(-PI / 2 + k * PI / 2) * 40, ny = 86 + Math.sin(-PI / 2 + k * PI / 2) * 40;
  return sv(`<rect width="320" height="124" fill="#e9f1ee"/><rect y="92" width="320" height="32" fill="#4d5568"/><path d="M0 108 H320" stroke="#e8c84a" stroke-width="3" stroke-dasharray="14 12"/>
   <rect x="28" y="64" width="104" height="26" rx="9" fill="${FARBE.zin}"/><path d="M48 64 l12 -18 h40 l12 18z" fill="#f09a86" stroke="#992a14" stroke-width="2"/><circle cx="56" cy="92" r="10" fill="#222"/><circle cx="106" cy="92" r="10" fill="#222"/>
   ${schild(14, 14, 120, "Weg f(t) des Autos")}
   <path d="M196 86 a50 50 0 0 1 100 0" fill="#fff" stroke="#123a46" stroke-width="4"/>${[-1, -.5, 0, .5, 1].map(v => { const a = -PI / 2 + v * PI / 2; return `<line x1="${246 + Math.cos(a) * 44}" y1="${86 + Math.sin(a) * 44}" x2="${246 + Math.cos(a) * 50}" y2="${86 + Math.sin(a) * 50}" stroke="#123a46" stroke-width="2"/>`; }).join("")}
   <line x1="246" y1="86" x2="${nx}" y2="${ny}" stroke="${FARBE.zin}" stroke-width="4" stroke-linecap="round"/><circle cx="246" cy="86" r="5" fill="#123a46"/><text x="246" y="104" text-anchor="middle" font-family="Public Sans,sans-serif" font-weight="800" font-size="11" fill="#123a46">Tacho = f′</text>`);
}
function szeneInt(I, maxI) {
  const r = Math.max(-1, Math.min(1, I / Math.max(maxI || 1, 1e-6)));
  const frac = 0.5 + 0.4 * Math.sign(r) * Math.pow(abs(r), 0.55);
  const wh = Math.max(3, Math.min(30, Math.round(32 * frac)));
  const wy = 93 - wh;
  const zu = I > 0.01, ab = I < -0.01;
  const d = abs(I) < 0.1 ? 2 : 1;
  const text = zu ? `Zufluss: +${fmt(I, d)} l` : ab ? `Bilanz: −${fmt(abs(I), d)} l` : "Bilanz: 0 l";
  const hahnStrahl = zu
    ? `<rect x="103" y="44" width="8" height="${Math.max(4, wy - 42)}" fill="#6fb6e8" opacity=".88"/><ellipse cx="107" cy="${wy}" rx="9" ry="2.2" fill="#3d8cc4" opacity=".6"/>`
    : "";
  const abfluss = ab
    ? `<rect x="186" y="92" width="8" height="18" fill="#5b6fb5" opacity=".85"/><path d="M185 103 l5 5 l5 -5" fill="none" stroke="#fffdf6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<circle cx="190" cy="92" r="3.5" fill="#5a6580"/>`;
  const hahnGriff = zu
    ? `<path d="M90 24 h18" stroke="#0e4a5a" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M99 18 v10" stroke="#5a6580" stroke-width="3" stroke-linecap="round"/>`;
  return sv(`<defs><clipPath id="wanne-innen"><rect x="59" y="60" width="172" height="33" rx="8"/></clipPath></defs>
    <rect width="320" height="124" fill="#e9f1ee"/>
    <path d="M62 28 h42 a7 7 0 0 1 7 7 v9 h-8 v-7 h-41 z" fill="#8f9ab0" stroke="#5a6580" stroke-width="2"/>
    <rect x="96" y="24" width="6" height="6" fill="#5a6580"/>${hahnGriff}
    ${hahnStrahl}
    <path d="M56 58 h178 v26 a12 12 0 0 1 -12 12 h-154 a12 12 0 0 1 -12 -12z" fill="#f5f9fb" stroke="#5a6580" stroke-width="3"/>
    <g clip-path="url(#wanne-innen)"><rect x="58" y="${wy}" width="174" height="${95 - wy}" fill="${ab ? "#86a8dc" : "#7fc0ee"}" opacity=".88"/><line x1="59" y1="${wy}" x2="231" y2="${wy}" stroke="${ab ? "#44569a" : "#3d8cc4"}" stroke-width="1.8"/></g>
    <line x1="62" y1="77" x2="228" y2="77" stroke="#5a6580" stroke-width="1" stroke-dasharray="4 4" opacity=".5"/>
    <path d="M74 96 l-4 10 M216 96 l4 10" stroke="#5a6580" stroke-width="3" stroke-linecap="round"/>
    <rect x="184" y="95" width="12" height="15" fill="none" stroke="#5a6580" stroke-width="2"/>
    ${abfluss}
    ${schild(152, 14, 156, text)}`);
}
function aktualisiere() {
  const F = cur(), s = S(); let info;
  if (z.modus === "abl") {
    info = zeichneAbl(); const { h, x0, y0, dq, ds, kreuz } = info;
    $("werte").innerHTML = `<div class="pet"><dt>f(x₀)</dt><dd>${fmt(y0, 3)}</dd></div><div class="ber"><dt>Sekantensteigung</dt><dd>${fmt(dq, 3)}</dd></div><div class="zin"><dt>f′(x₀)</dt><dd>${fmt(ds, 3)}</dd></div><div><dt>Unterschied</dt><dd>${fmt(abs(dq - ds), 3)}</dd></div>`;
    const xc = F.crit.find(c => abs(x0 - c) <= 0.06);
    let kl = "";
    if (xc !== undefined) {
      const nah = abs(x0 - xc) > 1e-3 ? ` (bei x ≈ ${fmt(xc, 2)})` : "";
      kl = F.d(xc - 0.05) * F.d(xc + 0.05) < 0
        ? ` <b>f′ wechselt hier${nah} das Vorzeichen: Extremstelle.</b>`
        : ` <b>f′ wechselt hier${nah} nicht das Vorzeichen: kein Extremum, sondern ein Sattelpunkt.</b>`;
    }
    const kr = z.tang && kreuz.length ? ` Die Tangente schneidet den Graphen noch bei x = ${kreuz.map(v => fmt(v, 2)).join(" und ")} (offene Ringe).` : "";
    $("hinweis").innerHTML = `<b>h = ${fmt(h, 3)}</b>: Die Sekante durch P und Q hat die Steigung ${fmt(dq, 3)}. Wird h kleiner, nähert sie sich der Tangente mit f′(x₀) = ${fmt(ds, 3)}.${kl}${kr}`;
    const mx = Math.max(...sample(x => abs(F.d(x)), ...F.dom));
    $("szene").innerHTML = szeneAbl(ds, mx);
    $("szene-satz").textContent = `Ein Auto legt den Weg f zurück. Zur Zeit x₀ = ${fmt(x0, 1)} ist der Weg ${fmt(y0, 2)}, der Tacho zeigt das Tempo f′ = ${fmt(ds, 2)}${ds < 0 ? " (rückwärts)" : ""}.`;
    $("grenze").textContent = "Ein Tacho misst über ein kurzes Zeitintervall und rundet. Mathematisch geht h gegen 0.";
  } else {
    info = zeichneInt(); const T = info;
    $("werte").innerHTML = `<div class="ber"><dt>Untersumme</dt><dd>${fmt(T.u, 3)}</dd></div><div class="zin"><dt>Obersumme</dt><dd>${fmt(T.o, 3)}</dd></div><div class="pet"><dt>Integral</dt><dd>${fmt(T.I, 3)}</dd></div><div><dt>Gesamtfläche</dt><dd>${fmt(T.A, 3)}</dd></div>`;
    $("hinweis").innerHTML = `<b>${fmt(T.u, 2)} ≤ Integral ${fmt(T.I, 2)} ≤ ${fmt(T.o, 2)}</b>: Mit n = ${T.n} Streifen liegen Unter- und Obersumme ${fmt(T.o - T.u, 2)} auseinander.${T.neg ? ` Der Graph liegt zum Teil unter der x-Achse (blau): Dieser Teil zählt negativ, die Gesamtfläche ${fmt(T.A, 2)} ist deshalb größer als das Integral.` : ""} F(b) − F(a) = ${fmt(T.I, 2)} hängt nicht von C ab.`;
    const [flo, fhi] = sample(F.F, ...F.dom);
    $("szene").innerHTML = szeneInt(T.I, Math.max(fhi - flo, 1));
    $("szene-satz").textContent = `Zufluss in die Badewanne: Von ${fmt(s.a, 1)} bis ${fmt(s.b, 1)} ändert sich die Wassermenge um ${fmt(T.I, 2)} Liter${T.I < 0 ? ". Es fließt insgesamt Wasser ab" : ""}.`;
    $("grenze").textContent = "Eine Badewanne kann nicht weniger als leer sein. Mathematisch darf die Menge negativ werden.";
  }
  document.querySelectorAll("#modus button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.modus === z.modus)));
  document.querySelectorAll("#funktionen button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.fun === z.fun)));
  const ausgabe = { x0: fmt(s.x0, 1), h: fmt(hVon(s.s), 3), a: fmt(s.a, 1), b: fmt(s.b, 1), n: String(s.n), C: fmt(s.C, 1) };
  const vtext = { x0: `x₀ = ${ausgabe.x0}`, h: `h = ${ausgabe.h}`, a: `a = ${ausgabe.a}`, b: `b = ${ausgabe.b}`, n: `${ausgabe.n} Streifen`, C: `C = ${ausgabe.C}` };
  for (const k in ausgabe) {
    const o = $("o-" + k), r = $("r-" + k);
    if (o) o.textContent = ausgabe[k];
    if (r) r.setAttribute("aria-valuetext", vtext[k]);
  }
  $("gf").setAttribute("aria-label", z.modus === "abl" ? `Graph von f(x) = ${F.name} mit Sekante und Tangente` : `Graph von f(x) = ${F.name} mit Ober- und Untersumme`);
}

/* ---------- Oberfläche ---------- */
function baueRegler() {
  const F = cur(), s = S(), dl = F.dom[0], dh = F.dom[1];
  const xMin = runden(dl, .1, true), xMax = runden(dh - .5, .1, false);
  const aMin = runden(dl, .5, true), bMax = runden(dh, .5, false);
  const aMax = +(bMax - .5).toFixed(4), bMin = +(aMin + .5).toFixed(4);
  s.x0 = Math.max(xMin, Math.min(xMax, s.x0));
  s.a = Math.max(aMin, Math.min(aMax, s.a));
  s.b = Math.max(Math.max(bMin, +(s.a + .5).toFixed(4)), Math.min(bMax, s.b));
  const R = z.modus === "abl"
    ? [["x0", "x₀", xMin, xMax, .1, s.x0, FARBE.petrol], ["h", "h", 0, 100, 1, s.s, FARBE.zin]]
    : [["a", "a", aMin, aMax, .5, s.a, FARBE.petrol], ["b", "b", bMin, bMax, .5, s.b, FARBE.petrol], ["n", "n", 1, 64, 1, s.n, FARBE.zin], ["C", "C", -3, 3, .5, s.C, FARBE.sch]];
  $("regler").innerHTML = R.map(([k, lab, mn, mx, stp, v, col]) => `<div class="reihe" style="--c:${col}"><label for="r-${k}" style="color:${col}">${lab}</label><input type="range" id="r-${k}" data-k="${k}" min="${mn}" max="${mx}" step="${stp}" value="${v}" aria-label="Regler ${lab}"><output for="r-${k}" id="o-${k}"></output></div>`).join("");
  $("regler").querySelectorAll("input").forEach(i => i.addEventListener("input", () => {
    const k = i.dataset.k, v = +i.value; stoppeLauf();
    if (k === "x0") s.x0 = v; else if (k === "h") s.s = v; else if (k === "n") s.n = v; else if (k === "C") s.C = v;
    else if (k === "a") { s.a = v; if (s.b <= s.a) { s.b = +(s.a + .5).toFixed(4); $("r-b").value = s.b; } }
    else if (k === "b") { s.b = v; if (s.a >= s.b) { s.a = +(s.b - .5).toFixed(4); $("r-a").value = s.a; } }
    aktualisiere();
  }));
}
function baueOptionen() {
  const L = z.modus === "abl" ? [["tang", "Tangente zeigen"], ["lauf", "h gegen 0 laufen lassen"]] : [["ober", "Obersumme zeigen"]];
  $("optionen").innerHTML = L.map(([k, t]) => `<button type="button" data-opt="${k}" ${k === "lauf" ? "" : `aria-pressed="${z[k]}"`}>${t}</button>`).join("");
}
let lauf = 0;
function stoppeLauf() { cancelAnimationFrame(lauf); lauf = 0; }
function laufen() {
  const s = S(); stoppeLauf();
  if (still) { s.s = 0; $("r-h").value = 0; aktualisiere(); return; }
  s.s = 100; $("r-h").value = 100; aktualisiere(); const t0 = performance.now();
  const schritt = t => { const q = Math.min(1, (t - t0) / 4000); s.s = Math.round(100 * (1 - q)); $("r-h").value = s.s; aktualisiere(); if (q < 1) lauf = requestAnimationFrame(schritt); else lauf = 0; };
  lauf = requestAnimationFrame(schritt);
}
$("optionen").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.opt; if (k === "lauf") return laufen(); z[k] = !z[k]; b.setAttribute("aria-pressed", String(z[k])); aktualisiere(); });
$("modus").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; stoppeLauf(); z.modus = b.dataset.modus; baueRegler(); baueOptionen(); aktualisiere(); });
$("funktionen").innerHTML = ORDER.map(k => `<button type="button" data-fun="${k}" aria-pressed="${k === z.fun}" aria-label="f(x) = ${FUN[k].name}">${FUN[k].name}</button>`).join("");
$("funktionen").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; stoppeLauf(); z.fun = b.dataset.fun; baueRegler(); aktualisiere(); });

/* ---------- Lernweg und Prüfkarten ---------- */
const WEG = [
  ["Schritt 1", "Sekante", "Zwei Punkte P und Q auf dem Graphen, dazu die Gerade durch beide. Ihre Steigung ist der Differenzenquotient. Ziehe an h.", "abl", "sq", { x0: 1, s: 80 }],
  ["Schritt 2", "Tangente", "Lässt du h gegen 0 laufen, wird aus der Sekante die Tangente. Ihre Steigung ist f′(x₀). Unten siehst du f′ als eigene Funktion.", "abl", "cub3", { x0: -0.5, s: 0 }],
  ["Schritt 3", "Streifen", "Das Integral füllt die Fläche mit Streifen. Unter- und Obersumme schließen den Wert von beiden Seiten ein.", "int", "sq", { a: 0, b: 2, n: 4, C: 0 }],
  ["Schritt 4", "Stammfunktion", "F(b) − F(a) liefert das Integral. Die Stammfunktion F ist nur bis auf eine Konstante C bestimmt.", "int", "sin", { a: 0, b: 3, n: 12, C: 1 }]
];
const KARTEN = [
  ["Wenn f′(x) = 0 ist, liegt dort immer ein Extremum.", "<b>Nein.</b> Bei x³ ist f′(0) = 0, aber f′ ist links und rechts positiv: kein Vorzeichenwechsel, also ein Sattelpunkt. Ein Extremum braucht den Vorzeichenwechsel von f′ (unterer Graph).", ["abl", "cub", { x0: 0, s: 0 }]],
  ["Die Ableitung an einer Stelle ist der Funktionswert dort.", "<b>Nein.</b> Bei sin x ist f(0) = 0, aber f′(0) = 1. f(x₀) ist die Höhe des Graphen, f′(x₀) die Steigung der Tangente.", ["abl", "sin", { x0: 0, s: 0 }]],
  ["Die Tangente berührt den Graphen nur an einer Stelle.", "<b>Nein.</b> Die Tangente berührt bei x₀, kann den Graphen aber an anderen Stellen noch schneiden (offene Ringe). Sie ist nur dort die beste Gerade.", ["abl", "cub3", { x0: 1.5, s: 0 }]],
  ["Das Integral ist immer die Fläche unter dem Graphen.", "<b>Nein.</b> Teile unter der x-Achse (blau) zählen negativ. Bei x³ von −2 bis 2 ist das Integral 0, die Gesamtfläche aber 8.", ["int", "cub", { a: -2, b: 2, n: 16, C: 0 }]],
  ["Eine Stammfunktion ist eindeutig.", "<b>Nein.</b> Zu jeder Stammfunktion F gehört die ganze Schar F + C. Verschiebe C: Die Kurve wandert, F(b) − F(a) und damit das Integral bleiben gleich.", ["int", "sq", { a: 0, b: 2, n: 8, C: 2 }]],
  ["Mit mehr Streifen wird die Summe immer größer.", "<b>Nein.</b> Mit mehr Streifen sinkt die Obersumme und steigt die Untersumme. Beide nähern sich dem Integral von beiden Seiten. Probiere n = 4 und n = 40.", ["int", "sq", { a: 0, b: 2, n: 4, C: 0 }]]
];
let hervorTimer = 0;
function zeige(modus, fun, werte, fokus = false) {
  stoppeLauf(); z.modus = modus; z.fun = fun;
  if (modus === "abl") z.tang = true;
  if (modus === "int") z.ober = true;
  Object.assign(st[fun], werte);
  baueRegler(); baueOptionen(); aktualisiere();
  document.querySelector(".held").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  const hw = $("hinweis");
  if (hw) {
    hw.classList.remove("hervor");
    void hw.offsetWidth;
    hw.classList.add("hervor");
    clearTimeout(hervorTimer);
    hervorTimer = setTimeout(() => hw.classList.remove("hervor"), 1800);
    if (fokus) hw.focus({ preventScroll: true });
  }
}
$("schritte").innerHTML = WEG.map(([kl, t, text], i) => `<li><span class="kl">${kl}</span><b>${t}</b><p>${text}</p><button type="button" class="knopf" data-w="${i}">Zeigen</button></li>`).join("");
$("schritte").addEventListener("click", e => { const b = e.target.closest("[data-w]"); if (b) { const [, , , m, f, w] = WEG[+b.dataset.w]; zeige(m, f, w); } });
$("karten").innerHTML = KARTEN.map(([q, loes], i) => `<div class="karte"><q>${q}</q><p class="loes" id="l${i}" hidden>${loes}</p><div class="karte-akt"><button type="button" class="knopf sek" data-auf="${i}" aria-expanded="false" aria-controls="l${i}">Aufdecken</button><button type="button" class="knopf" data-k="${i}">Im Modell prüfen</button></div></div>`).join("");
$("karten").addEventListener("click", e => {
  const auf = e.target.closest("[data-auf]");
  if (auf) {
    const i = +auf.dataset.auf, l = $("l" + i), offen = l.hidden;
    l.hidden = !offen;
    auf.setAttribute("aria-expanded", String(offen));
    auf.textContent = offen ? "Zuklappen" : "Aufdecken";
    return;
  }
  const b = e.target.closest("[data-k]");
  if (!b) return;
  const i = +b.dataset.k, l = $("l" + i);
  l.hidden = false;
  const btnAuf = b.parentElement.querySelector("[data-auf]");
  if (btnAuf) { btnAuf.setAttribute("aria-expanded", "true"); btnAuf.textContent = "Zuklappen"; }
  const [m, f, w] = KARTEN[i][2];
  zeige(m, f, w, true);
});

baueRegler(); baueOptionen(); aktualisiere();
new ResizeObserver(() => aktualisiere()).observe($("gf").parentElement);
document.fonts?.ready.then(aktualisiere);
}
