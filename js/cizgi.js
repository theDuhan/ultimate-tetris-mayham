/* Çizgi roman çizim dili: minyonlar, kalem GOD ve tuzak simgeleri.
   Şekiller küçük bir vektör metni olarak tarif edilir, boya() bunu tuvale çizer. Oyun her hali bir kez çizip saklar (render.js). */
(function () {
  "use strict";
  const INK = "#2e1024", KREM = "#fff3dc", f1 = v => +v.toFixed(1);
  let sayac = 0, bellek = {}; const yeniId = q => q + (sayac++).toString(36), sifirla = () => { sayac = 0; bellek = {}; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const bicim = (f, s, w, ek) => ` fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ""}${ek ? " " + ek : ""}>`;
  const p = (d, f = "none", s = INK, w = 5, ek = "") => `<path d="${d}"${bicim(f, s, w, ek)}</path>`;
  const c = (x, y, r, f, s = INK, w = 5, ek = "") => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"${bicim(f, s, w, ek)}</circle>`;
  const el = (x, y, a, b, f, s = INK, w = 5, ek = "") => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}"${bicim(f, s, w, ek)}</ellipse>`;
  const r = (x, y, w, h, rad, f, s = INK, k = 5, ek = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rad}"${bicim(f, s, k, ek)}</rect>`;
  const g = (t, ic, ek = "") => `<g transform="${t}"${ek ? " " + ek : ""}>${ic}</g>`;
  const kirp = (d, ic) => { const i = yeniId("c"); return `<clipPath id="${i}"><path d="${d}"></path></clipPath><g clip-path="url(#${i})">${ic}</g>`; };
  const duzNokta = (renk, s = 9, rr = 2.4) => { const i = yeniId("d"); return [i, `<pattern id="${i}" width="${s}" height="${s}" patternTransform="rotate(45)"><circle cx="${s / 2}" cy="${s / 2}" r="${rr}" fill="${renk}"></circle></pattern>`]; };

  // ---------- Vektör metnini tuvale çiz ----------
  const DESEN = new Map(), oznitelik = s => { const o = {}; for (const m of s.matchAll(/([\w-]+)="([^"]*)"/g)) o[m[1]] = m[2]; return o; };
  function donustur(x, t) { for (const m of t.matchAll(/(\w+)\(([^)]*)\)/g)) { const a = m[2].trim().split(/[\s,]+/).map(Number); if (m[1] === "translate") x.translate(a[0], a[1] || 0); else if (m[1] === "scale") x.scale(a[0], a.length > 1 ? a[1] : a[0]); else if (a.length > 1) { x.translate(a[1], a[2]); x.rotate(a[0] * Math.PI / 180); x.translate(-a[1], -a[2]); } else x.rotate(a[0] * Math.PI / 180); } }
  function desen(x, o, ic) { // yarım ton ve tarama desenleri
    const m = x.getTransform(), k = Math.hypot(m.a, m.b), w = +o.width, kat = Math.max(1, Math.round(w * Math.pow(2, Math.ceil(Math.log2(Math.max(.25, k)))))), a = [ic, o.patternTransform, kat].join("|");
    let d = DESEN.get(a);
    if (!d) { const cv = document.createElement("canvas"); cv.width = cv.height = kat; const q = cv.getContext("2d"); q.scale(kat / w, kat / w); boya(q, ic); d = x.createPattern(cv, "repeat"); const t = new DOMMatrix(); if (o.patternTransform) t.rotateSelf(+o.patternTransform.match(/-?[\d.]+/)[0]); d.setTransform(t.scaleSelf(w / kat)); DESEN.set(a, d); }
    return d;
  }
  function boya(x, s) {
    const kes = {}, des = {}, yigin = []; let st = { fill: "#000", stroke: null, w: 1, a: x.globalAlpha }, kesId = null, dId = null, dO = null, dBas = 0, m;
    const re = /<(\/?)(\w+)([^>]*)>/g, renk = v => { if (!v || v === "none") return null; const q = v.match(/^url\(#(.+)\)$/); return q ? (des[q[1]] ? desen(x, des[q[1]][0], des[q[1]][1]) : null) : v; };
    while ((m = re.exec(s))) {
      const kapa = m[1], ad = m[2];
      if (dId) { if (kapa && ad === "pattern") { des[dId] = [dO, s.slice(dBas, m.index)]; dId = null; } continue; }
      if (ad === "defs") continue;
      if (ad === "pattern") { dO = oznitelik(m[3]); dId = dO.id; dBas = re.lastIndex; continue; }
      if (ad === "clipPath") { kesId = kapa ? null : oznitelik(m[3]).id; continue; }
      if (ad === "g") {
        if (kapa) { x.restore(); st = yigin.pop(); continue; }
        const o = oznitelik(m[3]); yigin.push(st); st = { ...st }; x.save();
        if (o.transform) donustur(x, o.transform); if (o["clip-path"]) x.clip(kes[o["clip-path"].slice(5, -1)]);
        if (o.fill) st.fill = o.fill; if (o.stroke) st.stroke = o.stroke; if (o["stroke-width"]) st.w = +o["stroke-width"]; if (o.opacity) st.a *= +o.opacity;
        if (o["stroke-linejoin"]) x.lineJoin = o["stroke-linejoin"]; if (o["stroke-linecap"]) x.lineCap = o["stroke-linecap"]; continue;
      }
      if (kapa) continue;
      const o = oznitelik(m[3]), y = new Path2D(ad === "path" ? o.d : undefined);
      if (ad === "circle") y.arc(+o.cx, +o.cy, +o.r, 0, 7); else if (ad === "ellipse") y.ellipse(+o.cx, +o.cy, +o.rx, +o.ry, 0, 0, 7); else if (ad === "rect") y.roundRect(+o.x || 0, +o.y || 0, +o.width, +o.height, +o.rx || 0);
      if (kesId) { kes[kesId] = y; continue; }
      const dt = o.transform; if (dt) { x.save(); donustur(x, dt); } x.globalAlpha = st.a * (o.opacity ? +o.opacity : 1);
      const f = renk(o.fill || st.fill), k = renk(o.stroke || st.stroke);
      if (f) { x.fillStyle = f; x.fill(y); } if (k) { x.strokeStyle = k; x.lineWidth = +(o["stroke-width"] || st.w); if (o["stroke-dasharray"]) x.setLineDash(o["stroke-dasharray"].split(" ").map(Number)); x.stroke(y); if (o["stroke-dasharray"]) x.setLineDash([]); }
      if (dt) x.restore();
    }
    x.globalAlpha = st.a;
  }

  const SIMGE = {
    arbalet: p("M0 -8V40", "none", INK, 20) + p("M0 -8V40", "none", "#b5673a", 9) + p("M-40 4Q0 -44 40 4", "none", INK, 17) + p("M-40 4Q0 -44 40 4", "none", "#e8483f", 7) + p("M-40 4L0 16L40 4", "none", INK, 4) + p("M0 14V-26", "none", INK, 7) + p("M0 -46L13 -22H-13Z", "#e9f1f0"),
    yumruk: p("M-13 40L13 33L-13 26L13 19", "none", INK, 13) + p("M-13 40L13 33L-13 26L13 19", "none", "#ffd23c", 6) + r(-19, 2, 38, 16, 5, "#4a7dff") + p("M-24 4C-44 -22 -36 -48 2 -46C40 -46 40 -8 24 4Z", "#ff4238") + p("M-24 -18Q-40 -16 -34 -2Q-26 8 -18 0", "#d62a35") + p("M6 -36Q20 -36 24 -24", "none", "#fff", 5, 'opacity=".8"'),
    buz: p("M-34 -22L0 -42L34 -22V20L0 42L-34 20Z", "#8fdcf2") + p("M-34 -22L0 -2L34 -22M0 -2V42", "none", INK, 4) + p("M-34 -22L0 -42L34 -22L0 -2Z", "#e6fbff") + p("M-24 -4V14M12 26L24 19", "none", "#fff", 5),
    sicak: p("M0 -46C8 -24 36 -14 34 14C32 46 -32 46 -34 14C-35 0 -22 -8 -20 -24C-8 -16 -2 -28 0 -46Z", "#ff5a2a") + p("M2 -8C18 6 20 34 0 34C-20 34 -16 10 2 -8Z", "#ffd23c", INK, 4),
    mayin: r(-6, -48, 12, 12, 3, "#ff4238") + c(0, 4, 36, "#7a5bd6") + c(0, 4, 25, KREM, INK, 4) + p("M0 4V-13M0 4L12 11", "none", INK, 6),
    bomba: p("M14 -22Q24 -42 38 -36", "none", INK, 6) + c(-3, 8, 32, "#4b3560") + p("M-22 0Q-20 -12 -8 -14", "none", "#fff", 6, 'opacity=".7"') + p("M40 -50L43 -40L53 -37L43 -33L40 -23L36 -33L27 -37L36 -40Z", "#ffd23c", INK, 4),
    kalp: p("M0 40C-56 4 -42 -38 -18 -36Q-4 -34 0 -20Q4 -34 18 -36C42 -38 56 4 0 40Z", "#ff3d6e") + p("M-28 -14Q-26 -24 -16 -25", "none", "#fff", 6, 'opacity=".85"')
  };
  const simge = (ad, x, y, k, don = 0) => g(`translate(${x} ${y}) rotate(${don}) scale(${k})`, SIMGE[ad]);
  const doku = (renk, tip = "n") => { const k = tip + renk; if (bellek[k]) return [bellek[k], ""]; let i, d; if (tip === "n") [i, d] = duzNokta(renk, 7.4, 2.35); else { i = yeniId("t"); d = `<pattern id="${i}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width="7" height="3.4" fill="${renk}"></rect></pattern>`; } bellek[k] = i; return [i, `<defs>${d}</defs>`]; };
  const KAL = "#2f6fb8"; // eskiz kalemi
  class Ciz {
    constructor(o) { this.o = o; this.sil = []; this.cz = []; this.s = ""; }
    // Dolu şekil: koyu → noktalı → düz üç kademe, sağ altta kalınlaşan mürekkep
    sek(d, renk, o = {}) { const h = this.o.hay, w = o.w || 6; if (o.sil !== false) this.sil.push(d);
      if (h) { const [i, df] = doku(mix(renk, "#ffffff", renk === "#ffffff" ? 0 : .34), "t"); this.s += df + p(d, "#ffffff", null) + (o.bos ? "" : p(d, `url(#${i})`, null, 0, 'opacity=".62"')) + (o.hic ? kirp(d, o.hic) : "") + p(d, "none", KAL, w * .72) + p(d, "none", KAL, w * .3, 'transform="translate(2.200 -1.800)" opacity=".55"'); return; }
      const koyu = o.koyu || mix(renk, "#5a1050", .46), k = o.k === undefined ? 1 : o.k, [i, df] = doku(koyu);
      this.s += df + p(d, INK, INK, w, `transform="translate(${f1(1.9 * k)} ${f1(2.4 * k)})"`) + kirp(d, p(d, koyu, null) + g(`translate(${f1(-6 * k)} ${f1(-4.5 * k)})`, p(d, renk, null) + p(d, `url(#${i})`, null)) + p(d, renk, null, 0, `transform="translate(${f1(-17 * k)} ${f1(-11 * k)})"`) + (o.ic || "") + (o.isik ? p(o.isik, "none", "#fff", 6) : "")) + p(d, "none", INK, w); }
    duz(d, f, w = 5, o = {}) { if (o.sil) this.sil.push(d); this.s += this.o.hay ? p(d, f === INK ? KAL : o.dolu ? mix(f, "#ffffff", .45) : "#ffffff", KAL, w * .7) : p(d, f, INK, w); }
    cizgi(d, w, f, o = {}) { if (o.sil !== false) this.cz.push([d, w]); this.s += this.o.hay ? p(d, "none", KAL, w) + (f ? p(d, "none", "#ffffff", w - 6) : "") : p(d, "none", INK, w) + (f ? p(d, "none", f, w - 7) : ""); }
    ham(s) { this.s += s; }
  }
  const murekkep = b => b.o.hay ? KAL : INK;
  // ---------- yüz parçaları ----------
  const goz = (b, x, y, a, h, st, o = {}) => { const I = murekkep(b), yon = o.yon || (x < 4 ? 1 : -1); let s = "";
    if (st === "olu") { const q = a * .75; s = p(`M${x - q} ${y - q}L${x + q} ${y + q}M${x + q} ${y - q}L${x - q} ${y + q}`, "none", I, 6.5); }
    else if (st === "efor") { const q = a * .85; s = p(`M${x - yon * q} ${y - q * .8}L${x + yon * q * .7} ${y}L${x - yon * q} ${y + q * .8}`, "none", I, 6); }
    else if (st === "kirp") s = p(`M${x - a * .9} ${y}Q${x} ${y + 5} ${x + a * .9} ${y}`, "none", I, 6);
    else if (st === "mutlu") s = p(`M${x - a * .9} ${y + 4}Q${x} ${y - h * 1.25} ${x + a * .9} ${y + 4}`, "none", I, 6.5);
    else { const B = st === "korku" || st === "bogul" ? 1.16 : 1, A = a * B, H = h * B, E = `M${f1(x - A)} ${y}A${f1(A)} ${f1(H)} 0 1 1 ${f1(x + A)} ${y}A${f1(A)} ${f1(H)} 0 1 1 ${f1(x - A)} ${y}Z`, pr = Math.min(A, H) * (B > 1 ? .27 : (o.bebek || .5)), bx = o.bx === undefined ? a * .28 : o.bx, by = o.by || 0, kp = B > 1 ? 0 : st === "kizgin" ? Math.max(.3, o.kapak || 0) : o.kapak || 0;
      s = p(E, o.ak || "#fff", null) + kirp(E, c(x + bx, y + by, pr, I, null) + (B > 1 ? "" : c(x + bx - pr * .35, y + by - pr * .4, pr * .34, "#fff", null)) + (kp ? p(`M${x - A - 4} ${y - H - 6}H${x + A + 4}V${f1(y - H + 2 * H * kp - yon * (o.egim || 0))}L${x - A - 4} ${f1(y - H + 2 * H * kp + yon * (o.egim || 0) * -1 + 0)}Z`, b.o.hay ? "#fff" : o.kr, I, 4) : "")) + p(E, "none", I, o.w || 5); }
    if (o.kas !== undefined && st !== "olu" && st !== "mutlu") { const k = st === "korku" || st === "bogul" ? -7 : st === "kizgin" || st === "efor" ? Math.max(8, o.kas) : o.kas, Y = y - h * (st === "korku" || st === "bogul" ? 1.5 : 1.16) - 2, ic = x + yon * a * 1.05, ds = x - yon * a * 1.15; s += p(`M${f1(ds)} ${f1(Y - k * .6)}L${f1(ic)} ${f1(Y + k * .6 - 3.5)}L${f1(ic + yon)} ${f1(Y + k * .6 + 4)}L${f1(ds)} ${f1(Y - k * .6 + 1.5)}Z`, I, I, 3); }
    b.ham(s); };
  const agiz = (b, x, y, tip, w = 12, o = {}) => { const I = murekkep(b), KR = b.o.hay ? "#ffffff" : "#8f1436", DL = b.o.hay ? "#ffffff" : "#ff6f8e"; let s = "";
    const gul = `M${x - w} ${y - w * .38}Q${x} ${y + w * .12} ${x + w} ${y - w * .5}Q${x + w * .9} ${y + w * .95} ${x} ${y + w * .9}Q${x - w * .9} ${y + w * .8} ${x - w} ${y - w * .38}Z`;
    if (tip === "sirit") { let d = ""; for (const t of [-.5, 0, .5]) d += `M${f1(x + w * t)} ${y - w * .3}V${f1(y + w)}`; s = p(gul, "#fff", null) + kirp(gul, p(d, "none", I, 3)) + p(gul, "none", I, 5); }
    else if (tip === "acik") s = p(gul, KR, null) + kirp(gul, el(x + w * .1, y + w * .95, w * .62, w * .42, DL, null) + p(`M${x - w} ${y - w * .5}Q${x} ${y} ${x + w} ${y - w * .6}V${y - w * .1}Q${x} ${y + w * .36} ${x - w} ${y}Z`, "#fff", null)) + p(gul, "none", I, 5);
    else if (tip === "ciglik") { const d = `M${x - w * .8} ${y - w * .55}Q${x} ${y - w * 1.15} ${x + w * .8} ${y - w * .55}Q${x + w * 1.15} ${y + w * .5} ${x + w * .62} ${y + w * 1.2}Q${x + w * .25} ${y + w * .9} ${x} ${y + w * 1.2}Q${x - w * .3} ${y + w * 1.45} ${x - w * .66} ${y + w * 1.1}Q${x - w * 1.15} ${y + w * .5} ${x - w * .8} ${y - w * .55}Z`; s = p(d, KR, null) + kirp(d, el(x, y + w * 1.1, w * .62, w * .6, DL, null) + p(`M${x - w} ${y - w}H${x + w}V${y - w * .36}H${x - w}Z`, "#fff", null)) + p(d, "none", I, 5); }
    else if (tip === "dissik") { const d = `M${x - w} ${y - w * .4}Q${x} ${y - w * .72} ${x + w} ${y - w * .4}V${y + w * .4}Q${x} ${y + w * .72} ${x - w} ${y + w * .4}Z`; s = p(d, "#fff", null) + kirp(d, p(`M${x - w} ${y}H${x + w}M${x - w * .5} ${y - w}V${y + w}M${x} ${y - w}V${y + w}M${x + w * .5} ${y - w}V${y + w}`, "none", I, 3)) + p(d, "none", I, 5); }
    else if (tip === "o") s = el(x, y, w * .42, w * .55, KR, I, 5);
    else if (tip === "dalga") s = p(`M${x - w} ${y + 2}Q${x - w * .66} ${y - w * .5} ${x - w * .33} ${y}T${x + w * .33} ${y}T${x + w} ${y - 2}`, "none", I, 5);
    else if (tip === "yan") s = p(`M${x - w * .8} ${y + 1}Q${x + w * .2} ${y + w * .55} ${x + w} ${y - w * .45}`, "none", I, 5.5) + p(`M${x + w * .86} ${y - w * .7}Q${x + w * 1.2} ${y - w * .5} ${x + w * 1.16} ${y - w * .12}`, "none", I, 4);
    else if (tip === "sisik") { const q = w * .95, kr = b.o.hay ? "#fff" : (o.kr || "#fff"); s = c(x - w * .9, y, q, kr, null) + c(x + w * .9, y, q, kr, null) + p(`M${f1(x - w * 1.2)} ${f1(y - q * .95)}A${f1(q)} ${f1(q)} 0 1 0 ${f1(x - w * .8)} ${f1(y + q)}M${f1(x + w * 1.2)} ${f1(y - q * .95)}A${f1(q)} ${f1(q)} 0 1 1 ${f1(x + w * .8)} ${f1(y + q)}`, "none", I, 4.5) + p(`M${x - 4} ${y - 4}L${x} ${y}L${x - 4} ${y + 4}M${x + 4} ${y - 4}L${x} ${y}L${x + 4} ${y + 4}`, "none", I, 4); }
    else if (tip === "dil") s = p(`M${x - w * .7} ${y + 2}Q${x} ${y - w * .5} ${x + w * .7} ${y + 2}`, "none", I, 5) + p(`M${x} ${y - 2}Q${x - 1} ${y + 15} ${x + 8} ${y + 14}Q${x + 14} ${y + 12} ${x + 11} ${y}Z`, DL, I, 4);
    else s = p(`M${x - w * .7} ${y}H${x + w * .7}`, "none", I, 5);
    b.ham(s); };
  const AG = { korku: "ciglik", efor: "dissik", olu: "dil", bogul: "sisik", mutlu: "acik", kizgin: "dissik" };
  const ter = b => { if (!b.o.hay) for (const [x, y, d] of [[-66, -104, -46], [-50, -124, -28], [66, -108, 40], [76, -88, 62]]) b.ham(g(`translate(${x} ${y}) rotate(${d})`, p("M0 -10Q8 2 0 6Q-8 2 0 -10Z", "#bfeaff", INK, 3.5))); };
  const yanak = (b, x1, x2, y) => { if (!b.o.hay) b.ham(el(x1, y, 7, 4.5, "#ff3d6e", null, 0, 'opacity=".6"') + el(x2, y, 6, 4.5, "#ff3d6e", null, 0, 'opacity=".6"')); };
  // ---------- eldiven ve bot ----------
  const ELL = { acik: ["M-7 2C-9 -5 -17 -7 -18 -13C-18 -19 -11 -19 -8 -14L-10 -25C-10 -32 -3 -32 -2 -26L-1 -19L2 -28C4 -34 11 -32 10 -26L7 -16L13 -21C18 -24 21 -18 17 -13L9 -2L7 2Z"], yumruk: ["M-9 2C-15 -2 -16 -18 -8 -21C0 -25 13 -23 14 -14C15 -4 11 0 7 2Z", "M-3 -20V-12M4 -21V-13"], isaret: ["M-8 2C-14 -2 -14 -14 -8 -17L-7 -32C-6 -39 3 -39 3 -32L3 -19C12 -20 16 -12 12 -4L7 2Z", "M5 -10H12M-7 -16Q-2 -12 3 -17"], bas: ["M-8 2C-13 -2 -14 -14 -9 -16L-8 -28C-6 -35 2 -33 2 -26V-19C12 -21 15 -12 13 -5Q12 1 7 2Z", "M4 -12H13M4 -6H12"] };
  const elciz = (b, x, y, don, tip, s, ayna) => { const [d, k] = ELL[tip], h = b.o.hay, I = murekkep(b); b.eller.push([d, `translate(${f1(x)} ${f1(y)}) rotate(${don}) scale(${ayna ? -s : s} ${s})`]); b.ham(g(`translate(${f1(x)} ${f1(y)}) rotate(${don}) scale(${ayna ? -s : s} ${s})`, (h ? "" : p(d, INK, INK, 5, 'transform="translate(1.200 1.600)"')) + p(d, "#fff", I, h ? 4 : 5) + (h ? "" : kirp(d, p(d, "#d9cfe6", null) + p(d, "#fff", null, 0, 'transform="translate(-4 -3)"')) + p(d, "none", INK, 5)) + (k ? p(k, "none", I, 3) : "") + r(-9, -1, 18, 9, 4, h ? "#fff" : b.bilek, I, 4))); };
  const BOT = "M-9 -15C-9 -8 -13 -4 -11 0H17C22 0 21 -9 13 -10C9 -11 8 -12 7 -15Z";
  const bot = (b, x, y, don, ayna, renk) => { const t = `translate(${f1(x)} ${f1(y)}) rotate(${don}) scale(${ayna ? -1 : 1} 1)`; b.eller.push([BOT, t]); b.ham(g(t, p(BOT, renk, INK, 5.5) + p("M-11 -1H18", "none", INK, 5) + p("M-4 -11L1 -12", "none", "#fff", 3.5))); };
  const uzuv = (b, x0, y0, x1, y1, e, w) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0) || 1, d = `M${f1(x0)} ${f1(y0)}Q${f1(mx - (y1 - y0) / l * e)} ${f1(my + (x1 - x0) / l * e)} ${f1(x1)} ${f1(y1)}`; b.cz.push([d, w]); b.ham(p(d, "none", INK, w)); };
  // ---------- pozlar: el [dx,dy,dönüş,tip,büküm,ayna] omuza göre; ayak [x,y,dönüş,ayna] ----------
  const POZ = {
    dur: { l: [-13, 20, 190, "yumruk", 9, 1], r: [13, 20, 170, "yumruk", -9], a: [[-15, 0, 0, 1], [15, 0, 0]] },
    bel: { l: [-4, 22, 120, "yumruk", 18, 1], r: [4, 22, -120, "yumruk", -18], a: [[-16, 0, 0, 1], [16, 0, 0]] },
    kos: { l: [-26, 10, 235, "yumruk", 12, 1], r: [26, -12, 50, "yumruk", 14], a: [[-32, -14, 62], [26, -3, -22]], don: 9 },
    zipla: { l: [-16, -30, -22, "acik", -8, 1], r: [18, -32, 22, "acik", 8], a: [[-20, -2, 28], [22, -12, -16]], don: -6, sy: 1.06, sx: .96 },
    korku: { l: [-20, -26, -30, "acik", -12, 1], r: [20, -28, 30, "acik", 12], a: [[-20, 0, 0, 1], [20, 0, 0]] },
    it: { arkada: 1, l: [98, 4, 90, "acik", -8], r: [30, -18, 90, "acik", 10], a: [[-36, 0, 14], [6, 0, 0]], don: 13 },
    tutun: { l: [-16, 24, 200, "acik", 12, 1], r: [18, -26, 40, "acik", 10], a: [[14, -30, -70], [6, 0, -50]], don: -8 },
    ikin: { l: [-20, 14, 210, "yumruk", 18, 1], r: [20, 14, 150, "yumruk", -18], a: [[-25, 0, 0, 1], [25, 0, 0]], sx: 1.09, sy: .86 },
    yuz: { l: [-15, -16, -8, "acik", -14, 1], r: [22, -8, 14, "acik", 12], a: [[-18, -4, 20], [19, -3, -14]], sy: 1.05 },
    ez: { l: [-34, 14, 262, "acik", 6, 1], r: [34, 12, 98, "acik", -6], a: [[-26, 0, 0, 1], [26, 0, 0]] },
    hay: { l: [-16, 10, 205, "acik", 0, 1], r: [18, -14, 40, "acik", 0], a: [] }
  };
  // ---------- karakterler ----------
  const yildiz = (n, cx, cy, a, b, ic, don = 0) => { let d = ""; for (let i = 0; i < n * 2; i++) { const t = i / (n * 2) * Math.PI * 2 + don, k = i % 2 ? ic : (i % 4 ? 1 : .9); d += `${i ? "L" : "M"}${f1(cx + Math.cos(t) * a * k)} ${f1(cy + Math.sin(t) * b * k)}`; } return d + "Z"; };
  const K = {
    kedi: { bilek: "#3a74ff", ad: "Kedi", huy: "Mahalle kabadayısı", renk: "#ff4a3d", omuz: [-34, 32, -40], bel: 34, imza: { l: [-10, -10, -18, "yumruk", -14, 1], r: [22, -14, 24, "yumruk", 14], a: [[-18, 0, 0, 1], [17, 0, 0]] },
      arka(b) { b.cizgi("M-26 -26C-56 -18 -76 -38 -62 -56C-54 -66 -60 -78 -74 -78", 19, "#ff4a3d"); if (!b.o.hay) b.ham(p("M-66 -51L-55 -47M-67 -67L-56 -66", "none", INK, 5)); },
      govde: "M-36 -66L-42 -110L-17 -92Q0 -96 17 -92L43 -112L39 -97L31 -93L39 -87L38 -66L52 -55L40 -50L48 -38L35 -36Q28 -13 0 -13Q-28 -13 -34 -36L-47 -38L-39 -50L-51 -55Z", isik: "M-26 -80Q-30 -70 -29 -60",
      ic: p("M-34 -76L-37 -99L-23 -87Z", "#8f1436", null) + p("M-5 -100L0 -76L6 -100ZM-17 -96L-11 -80L-8 -98ZM11 -98L13 -80L20 -96Z", INK, null) + el(6, -41, 21, 13, "#ffe3cf", null),
      yuz(b, st) { goz(b, -11, -63, 10.5, 11, st, { kapak: .3, kr: "#ff4a3d", kas: 8, egim: 1 }); goz(b, 20, -63, 9.5, 11, st, { kapak: .3, kr: "#ff4a3d", kas: 8, egim: 1 }); const I = murekkep(b); b.ham(p("M0 -52H12L6 -46Z", I, I, 3)); if (AG[st]) agiz(b, 6, -36, AG[st], 11); else b.ham(p("M-8 -39Q6 -31 21 -43", "none", I, 5) + p("M9 -37L13 -28L17 -39Z", "#fff", I, 3.5)); if (!b.o.hay) b.ham(g("rotate(-22 -30 -45)", r(-40, -50, 20, 10, 4, "#ffe9c4", INK, 3.5) + p("M-33 -50V-40M-27 -50V-40", "none", INK, 2.5))); } },
    anten: { bilek: "#ff4a3d", ad: "Antenli", huy: "Her şeye meraklı", renk: "#21c7e8", omuz: [-25, 25, -38], bel: 27, imza: { l: [-6, 22, 130, "yumruk", 18, 1], r: [26, -30, 18, "acik", 12], a: [[-13, 0, 0, 1], [13, 0, 0]] },
      arka(b) { b.cizgi("M0 -108Q-6 -130 12 -135", 8); b.sek("M10 -137A10 10 0 1 1 30 -137A10 10 0 1 1 10 -137Z", "#ffd02e", { k: .5 }); if (!b.o.hay) b.ham(p("M34 -150L41 -156M38 -138H47M20 -155V-164", "none", INK, 4)); },
      govde: "M-28 -38Q-32 -113 0 -114Q32 -113 28 -38Q28 -13 0 -13Q-28 -13 -28 -38Z", isik: "M-18 -92Q-14 -104 -4 -105",
      ic: p("M-40 -44Q0 -32 40 -44V0H-40Z", "#f3f6ff", null) + p("M10 -14V-40L40 -46V0Z", "#c3c9ea", null) + p("M-34 -46Q0 -33 34 -46", "none", INK, 14) + p("M-34 -46Q0 -33 34 -46", "none", "#ffd02e", 6) + c(-3, -25, 5, "#ff4a3d", INK, 3.5),
      yuz(b, st) { goz(b, 5, -80, 18.5, 19, st, { bebek: .52, bx: 5, kapak: .12, kr: "#21c7e8", w: 5.5 }); if (!b.o.hay && !AG[st]) b.ham(c(10, -80, 4, "#fff", null, 0, 'opacity=".0"')); agiz(b, 6, -54, AG[st] || "o", st === "bogul" ? 8 : 9, { kr: "#7fe3f5" }); } },
    boynuz: { bilek: "#ff4a3d", ad: "Boynuz", huy: "Önce tos, sonra söz", renk: "#ffd21f", omuz: [-40, 40, -52], bel: 42, eb: 1.24, imza: { l: [-24, -20, 22, "yumruk", -22, 1], r: [24, -20, -22, "yumruk", 22], a: [[-22, 0, 0, 1], [22, 0, 0]] },
      arka(b) { for (const k of [1, -1]) { const m = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${+x * k} ${y}`); b.sek(m("M-24 -86C-58 -80 -70 -102 -60 -128C-54 -112 -42 -106 -14 -98Z"), "#fff0d0", { k: .6, ic: p(m("M-40 -104L-72 -110L-60 -134Z"), INK, null) }); b.sek(m("M-38 -80Q-62 -84 -62 -68Q-50 -60 -38 -68Z"), "#e8a81c", { k: .5 }); } },
      govde: "M-44 -70Q-46 -93 -22 -93H22Q46 -93 44 -70L43 -36Q38 -13 0 -13Q-38 -13 -43 -36Z", isik: "M-34 -74Q-32 -84 -20 -85",
      ic: el(5, -42, 29, 17, "#fff0b0", null) + p("M-14 -26Q6 -20 26 -26", "none", INK, 3),
      yuz(b, st) { const I = murekkep(b); goz(b, -12, -67, 8.5, 8.5, st, { kapak: .25, kr: "#ffd21f" }); goz(b, 22, -67, 8, 8.5, st, { kapak: .25, kr: "#ffd21f" }); if (st !== "olu" && st !== "mutlu") b.ham(st === "korku" || st === "bogul" ? p("M-26 -80L-4 -88M36 -80L14 -88", "none", I, 8) : p("M-28 -86L5 -76L38 -86L36 -75L5 -66L-26 -75Z", I, I, 4)); b.ham(p("M-16 -92L-10 -106L-2 -95L6 -108L14 -93Z", I, I, 5) + el(-6, -48, 4, 5, I, null) + el(16, -48, 4, 5, I, null)); if (AG[st]) agiz(b, 5, -30, AG[st], 10); else b.ham(p("M-14 -33Q6 -27 24 -33", "none", I, 5) + p("M-9 -31V-41L-2 -30ZM19 -31V-41L12 -30Z", "#fff", I, 3)); b.ham(p("M-2 -45A7 8 0 1 0 12 -45", "none", I, 8) + p("M-2 -45A7 8 0 1 0 12 -45", "none", b.o.hay ? "#fff" : "#f2f6ff", 3)); } },
    horoz: { bilek: "#ff4a3d", ad: "Horoz", huy: "Havası bin beş yüz", renk: "#ffffff", koyu: "#aab4e6", omuz: [-32, 34, -46], bel: 41, imza: { l: [-2, 22, 118, "yumruk", 18, 1], r: [22, -8, 62, "isaret", 12], a: [[-14, 0, 0, 1], [20, 0, 0]] },
      arka(b) { b.sek("M-26 -34C-52 -24 -76 -32 -84 -52C-66 -46 -48 -48 -30 -52Z", "#ffd02e", { k: .6 }); b.sek("M-28 -42C-60 -42 -76 -64 -70 -86C-60 -70 -46 -64 -28 -62Z", "#ff4a3d", { k: .6 }); b.sek("M-24 -52C-52 -64 -58 -92 -44 -110C-42 -90 -32 -80 -18 -72Z", "#3a74ff", { k: .6 }); },
      govde: "M-20 -88Q-18 -110 5 -110Q29 -108 28 -82Q47 -62 43 -38Q36 -13 2 -13Q-34 -13 -41 -36Q-43 -60 -25 -72Z", isik: null,
      ic: p("M-26 -50q4 6 8 0M-14 -40q4 6 8 0M-28 -34q4 6 8 0M2 -48q4 6 8 0M-6 -28q4 6 8 0M12 -34q4 6 8 0", "none", "#8f9ad6", 3.5),
      yuz(b, st) { const I = murekkep(b), kor = ["korku", "bogul", "efor", "olu"].includes(st), acik = kor || st === "mutlu"; b.sek("M-16 -102C-34 -114 -26 -136 -10 -128C-10 -148 14 -152 19 -134C34 -146 54 -128 40 -112C35 -104 26 -100 18 -103Q0 -110 -16 -102Z", "#ff4a3d", { k: .7 }); b.sek("M24 -72Q16 -58 25 -48Q38 -50 36 -72Z", "#ff4a3d", { k: .5, w: 5 });
        if (acik) b.sek("M22 -78L48 -66Q40 -58 22 -64Z", "#ff9420", { k: .4, w: 5 }); b.sek(acik ? "M22 -94L60 -90Q54 -78 24 -76Z" : "M22 -92L62 -80Q50 -70 24 -72Z", "#ffb02e", { k: .5, w: 5 });
        if (kor) { goz(b, -3, -96, 8, 9, st, {}); goz(b, 17, -96, 7, 9, st, {}); b.ham(g("translate(-6 26) rotate(-12 6 -90)", p("M-18 -95H32L29 -79Q21 -74 13 -80L8 -87L3 -80Q-7 -74 -15 -82Z", b.o.hay ? "#fff" : INK, I, 5) + p("M-9 -90L-13 -83M20 -90L16 -83", "none", b.o.hay ? KAL : "#fff", 3.5))); } else b.ham(p("M-19 -97H33L30 -80Q22 -75 14 -81L8 -88L3 -81Q-7 -75 -16 -83Z", b.o.hay ? "#fff" : INK, I, 5) + p("M-8 -92L-13 -84M-2 -92L-6 -85M21 -92L16 -84", "none", b.o.hay ? KAL : "#fff", 3.5)); } },
    tavsan: { bilek: "#7be02b", ad: "Tavşan", huy: "Panik atak", renk: "#ff62b8", omuz: [-27, 28, -44], bel: 32, imza: "yuz",
      arka(b) { b.sek("M-44 -26A11 11 0 1 1 -22 -26A11 11 0 1 1 -44 -26Z", "#ffffff", { k: .4, koyu: "#d6b7dd" }); b.sek("M-20 -80C-42 -120 -38 -160 -22 -162C-4 -162 -1 -124 -2 -86Z", "#ff62b8", { k: .8, ic: p("M-16 -92C-30 -122 -28 -149 -21 -150C-13 -149 -9 -120 -9 -92Z", "#ffc9e6", null) }); b.sek("M4 -86C2 -124 18 -152 36 -144C50 -138 64 -122 68 -104C69 -92 55 -90 49 -99C43 -108 37 -112 34 -107C28 -98 25 -90 23 -80Z", "#ff62b8", { k: .8, ic: p("M36 -110Q52 -120 62 -104L50 -98Q42 -112 36 -110Z", "#b32a7c", null) }); },
      govde: "M-23 -70Q-26 -94 2 -94Q30 -94 27 -70Q36 -52 33 -34Q27 -13 0 -13Q-27 -13 -33 -34Q-36 -52 -23 -70Z", isik: "M-15 -80Q-10 -88 0 -88", ic: el(3, -27, 19, 15, "#ffd3ea", null),
      yuz(b, st) { const kr = "#ff62b8"; goz(b, -9, -71, 13, 14, st, { bebek: .34, kas: -6, kr }); goz(b, 20, -71, 10.5, 12, st, { bebek: .34, kas: -6, kr }); const I = murekkep(b); if (AG[st]) agiz(b, 6, -46, AG[st], st === "korku" ? 11 : 10, { kr: "#ff9ad2" }); else agiz(b, 6, -47, "dalga", 11); if (st !== "bogul" && st !== "efor") b.ham(p(st === "korku" ? "M-1 -55H12V-44H5.500V-55V-44H-1Z" : "M0 -47H12V-36H6V-47V-36H0Z", "#fff", I, 3.5)); b.ham(p("M2 -57L6 -53L10 -57Z", I, I, 3)); } },
    ucgoz: { bilek: "#ff62b8", ad: "Üçgöz", huy: "Neşeli sümük", renk: "#7be02b", omuz: [-41, 41, -38], bel: 45, imza: { l: [-18, -22, -40, "acik", -12, 1], r: [18, -22, 40, "acik", 12], a: [[-18, 0, 0, 1], [18, 0, 0]] },
      arka(b, st) { for (const [x0, y0, x, y] of [[-22, -74, -34, -100], [22, -74, 38, -98], [1, -78, 4, -112]]) b.cizgi(`M${x0} ${y0}Q${x0} ${(y0 + y) / 2} ${x} ${y}`, 17, "#7be02b"); for (const [x, y, q] of [[-35, -106, 13], [39, -104, 12], [4, -120, 16]]) { b.sil.push(`M${x - q} ${y}A${q} ${q} 0 1 1 ${x + q} ${y}A${q} ${q} 0 1 1 ${x - q} ${y}Z`); if (!b.o.hay) b.ham(c(x + 1.5, y + 2, q, INK, INK, 5)); if (["olu", "efor", "mutlu"].includes(st)) b.ham(c(x, y, q, b.o.hay ? "#fff" : "#a9ee5e", murekkep(b), 5)); goz(b, x, y, q, q, st, { bebek: .46, yon: x < 0 ? 1 : -1, kapak: x > 30 ? .34 : 0, kr: "#a9ee5e", bx: q * .3 }); } },
      govde: "M-45 -36Q-48 -74 -22 -80Q0 -86 22 -80Q48 -74 45 -36Q50 -14 41 -11Q32 -10 30 -18Q26 -27 20 -18Q18 -7 8 -7Q-2 -7 -4 -16Q-9 -25 -14 -16Q-17 -10 -26 -11Q-30 -20 -34 -15Q-43 -8 -47 -19Z", isik: "M-34 -58Q-33 -70 -20 -73",
      ic: c(-31, -34, 5, "#c8f78a", null) + c(33, -66, 4, "#c8f78a", null) + c(-22, -26, 3, "#c8f78a", null),
      yuz(b, st) { const I = murekkep(b), h = b.o.hay; if (st === "efor") return agiz(b, 4, -48, "dissik", 21); if (st === "bogul") return agiz(b, 4, -48, "sisik", 14, { kr: "#a9ee5e" }); if (st === "olu") return agiz(b, 4, -48, "dil", 18); const d = st === "korku" ? "M-24 -46Q4 -78 32 -48Q34 -24 4 -24Q-26 -24 -24 -46Z" : "M-28 -60Q4 -46 36 -62Q36 -27 6 -27Q-26 -27 -28 -60Z"; b.ham(p(d, h ? "#fff" : "#8f1436", null) + kirp(d, el(10, -28, 18, 10, h ? "#fff" : "#ff6f8e", null) + (st === "korku" ? "" : p("M-14 -62L-10 -44L-3 -60ZM14 -60L19 -45L25 -62Z", "#fff", I, 3.5))) + p(d, "none", I, 5.5)); if (st !== "korku") b.ham(p("M6 -34Q4 -14 14 -12Q26 -12 24 -34Q15 -40 6 -34Z", h ? "#fff" : "#ff6f8e", I, 4.5) + p("M15 -32V-22", "none", I, 3)); } },
    filiz: { bilek: "#4fb52e", ad: "Filiz", huy: "Beş dakika daha", renk: "#ff9420", omuz: [-32, 32, -50], bel: 27, imza: { l: [-9, 26, 186, "acik", 6, 1], r: [16, -14, 6, "yumruk", 16], a: [[-12, 0, 0, 1], [13, 0, 0]], don: -5 },
      arka(b) { b.sek("M-2 -94C-20 -92 -48 -102 -50 -128C-26 -130 -6 -118 0 -98Z", "#4fb52e", { k: .7, ic: p("M-44 -122Q-20 -116 -4 -98", "none", "#1f6b2c", 3.5) }); b.sek("M4 -94C22 -94 50 -106 50 -134C26 -134 8 -118 4 -98Z", "#4fb52e", { k: .7, ic: p("M44 -127Q20 -118 6 -98", "none", "#1f6b2c", 3.5) }); b.sek("M0 -94C-16 -112 -14 -142 2 -152C18 -140 18 -112 4 -94Z", "#7bd63f", { k: .7, ic: p("M2 -142V-98", "none", "#1f6b2c", 3.5) }); },
      govde: "M-37 -72Q-39 -99 -15 -99Q0 -94 15 -99Q39 -99 37 -72Q35 -42 17 -20Q0 -3 -17 -20Q-35 -42 -37 -72Z", isik: "M-28 -76Q-28 -90 -16 -91",
      ic: p("M-40 -58H-25M-36 -46H-26M40 -50H25M-26 -30H-14M20 -32H34M-40 -84H-31", "none", "#a3471c", 4.5),
      yuz(b, st) { const kr = "#ff9420"; goz(b, -9, -68, 12, 11, st, { kapak: .56, kr, by: 3 }); goz(b, 21, -68, 10.5, 11, st, { kapak: .62, kr, by: 3 }); if (AG[st]) agiz(b, 7, -45, AG[st], 11, { kr: "#ffc06a" }); else { const I = murekkep(b); b.ham(el(7, -44, 7, 8.5, b.o.hay ? "#fff" : "#8f1436", I, 5) + (b.o.hay ? "" : p("M12 -38Q18 -28 14 -24Q8 -26 10 -36Z", "#bfeaff", INK, 3))); } } },
    pervane: { bilek: "#ffd02e", ad: "Pervane", huy: "Ehliyetsiz pilot", renk: "#3a74ff", omuz: [-32, 33, -34], bel: 35, imza: { l: [-4, 20, 120, "yumruk", 16, 1], r: [16, -40, -34, "acik", 26], a: [[-15, 0, 0, 1], [15, 0, 0]] },
      arka(b) { b.sek("M-26 -40C-46 -54 -58 -32 -86 -46L-80 -28C-58 -14 -46 -28 -26 -26Z", "#ff4a3d", { k: .6 }); b.cizgi("M0 -100V-118", 9); if (!b.o.hay) b.ham(p("M-54 -132Q-62 -122 -54 -112M54 -130Q62 -120 54 -110", "none", INK, 4)); b.sek("M0 -119C-12 -134 -46 -132 -48 -121C-46 -110 -14 -108 0 -119C14 -130 46 -132 48 -119C46 -108 12 -106 0 -119Z", "#ffd02e", { k: .5 }); },
      govde: "M-33 -84Q-35 -98 -20 -100H20Q35 -98 33 -84L36 -30Q36 -13 20 -13H-20Q-36 -13 -36 -30Z", isik: null,
      ic: p("M-44 -64Q-40 -110 0 -110Q40 -110 44 -64L30 -68Q2 -82 -28 -68Z", "#8a4a2c", INK, 5) + p("M-44 -64Q-40 -110 0 -110L-6 -104Q-28 -100 -30 -70Z", "#b5673a", null) + c(-24, -21, 2.4, INK, null) + c(24, -21, 2.4, INK, null),
      yuz(b, st) { const I = murekkep(b), h = b.o.hay; b.duz("M-34 -72L-42 -50Q-34 -42 -27 -52L-26 -72Z", "#8a4a2c", 5, { sil: 1 }); b.ham(p("M-36 -72H38", "none", I, 9)); for (const [x, q] of [[-10, 15], [21, 14]]) { b.ham(c(x, -71, q, h ? "#fff" : "#ffd02e", I, 5)); b.ham(c(x, -71, q - 5, h ? "#fff" : "#dff5ff", I, 3.5)); goz(b, x, -71, q - 5, q - 5, st === "normal" ? "ic" : st, { bebek: .46, w: 3.5, ak: "#eafaff" }); if (!h) b.ham(p(`M${x - q * .55} -78L${x - q * .15} -82`, "none", "#fff", 4)); } if (AG[st]) agiz(b, 6, -47, AG[st], 9, { kr: "#86a9ff" }); else agiz(b, 6, -49, "sirit", 11); b.sek("M-36 -38Q0 -24 37 -38V-27Q0 -12 -37 -27Z", "#ff4a3d", { k: .5, w: 5, sil: false }); } },
    gaga: { bilek: "#ff7a1f", ad: "Gagalı", huy: "Asla susmaz", renk: "#a063ff", omuz: [-31, 33, -42], bel: 35, imza: { l: [-2, 22, 118, "yumruk", 18, 1], r: [20, -34, 8, "isaret", 14], a: [[-15, 0, 0, 1], [15, 0, 0]] },
      arka(b) { b.sek("M-14 -98L-40 -116L-22 -114L-28 -136L-8 -118L4 -138L10 -100Z", "#a063ff", { k: .6 }); b.sek("M-28 -26L-56 -14L-50 -28L-62 -36L-30 -42Z", "#a063ff", { k: .5 }); },
      govde: "M-35 -50Q-36 -106 2 -106Q38 -106 37 -56Q39 -13 0 -13Q-37 -13 -35 -50Z", isik: "M-24 -78Q-20 -94 -8 -97", ic: el(8, -28, 25, 24, "#f3e6ff", null) + p("M-2 -32q4 6 8 0M10 -26q4 6 8 0M4 -20q4 5 8 0", "none", "#a063ff", 3.5),
      yuz(b, st) { const kapali = st === "bogul" || st === "efor", kr = "#a063ff"; goz(b, -12, -84, 11, 11, st, { kapak: .28, kr, kas: 7 }); b.sek(kapali ? "M8 -66C30 -64 52 -62 66 -58C56 -44 28 -46 8 -54Z" : "M6 -60C26 -54 46 -44 56 -34C40 -26 16 -34 4 -48Z", "#ff7a1f", { k: .5 }); if (!kapali) { b.ham(p("M10 -64L54 -54L46 -42Q22 -50 8 -56Z", b.o.hay ? "#fff" : "#8f1436", murekkep(b), 4)); b.ham(p("M16 -56Q30 -58 42 -46Q28 -46 18 -51Z", b.o.hay ? "#fff" : "#ff6f8e", murekkep(b), 3)); }
        const U = "M2 -88C26 -106 66 -98 76 -66C79 -54 70 -50 66 -58C52 -66 28 -64 4 -60Z"; b.sek(U, "#ffb02e", { k: .7, ic: p("M56 -110L92 -92L84 -40L60 -56Z", INK, null) + p("M36 -110L46 -110L50 -56L40 -56Z", "#ff5a2a", null) }); goz(b, 14, -91, 9, 9.5, st, { kapak: .28, kr, kas: 7 }); } },
    diken: { bilek: "#ff4a3d", ad: "Dikenli", huy: "Dokunma bana", renk: "#12a86b", omuz: [-34, 36, -40], bel: 36, imza: { l: [-24, 16, 206, "yumruk", 10, 1], r: [24, 16, 154, "yumruk", -10], a: [[-16, 0, 0, 1], [16, 0, 0]] },
      arka() {}, govde: yildiz(13, 0, -57, 58, 54, .72, .12), isik: null,
      ic: el(5, -52, 31, 29, "#8be3a8", null) + p("M-30 -52Q-32 -78 -6 -82", "none", "#c5f7cf", 5),
      yuz(b, st) { const kr = "#8be3a8"; goz(b, -8, -60, 9.5, 10, st, { kapak: .34, kr, kas: 11 }); goz(b, 19, -60, 9, 10, st, { kapak: .34, kr, kas: 11 }); agiz(b, 6, -39, AG[st] || "dissik", 12, { kr }); if (!b.o.hay && (st === "normal" || st === "kizgin")) b.ham(p("M52 -106q8 -4 6 -12M64 -98q9 -1 10 -10", "none", INK, 4.5)); } },
    fiyonk: { bilek: "#d81e4e", ad: "Fiyonk", huy: "Melek yüzlü, bela", renk: "#ffb3a0", omuz: [-26, 28, -46], bel: 37, imza: { l: [-18, 12, 215, "yumruk", 8, 1], r: [24, -10, 30, "acik", 14], a: [[-13, 0, 0, 1], [13, 0, 0]] },
      arka(b) { b.cizgi("M20 -26C52 -14 66 -30 60 -52", 8); b.sek("M60 -72L74 -50L61 -54L49 -47Z", "#d81e4e", { k: .4, w: 4.5 }); if (b.o.poz === "imza" && !b.o.hay) { b.ham(simge("bomba", -58, -26, .52, -16)); b.sil.push("M-78 -22A20 20 0 1 1 -38 -22A20 20 0 1 1 -78 -22Z"); }
        b.cizgi("M-20 -100Q-34 -126 -18 -142", 4.5); b.sil.push("M-32 -146A34 13 0 1 1 36 -146A34 13 0 1 1 -32 -146Z"); const I = murekkep(b); b.ham(el(2, -146, 29, 8.5, "none", I, 13) + el(2, -146, 29, 8.5, "none", b.o.hay ? "#fff" : "#ffd02e", 6)); },
      govde: "M-24 -76Q-24 -100 2 -100Q30 -100 29 -76Q32 -50 46 -27Q40 -14 31 -20Q23 -9 14 -18Q5 -8 -4 -18Q-13 -9 -21 -19Q-32 -12 -42 -25Q-28 -50 -24 -76Z", isik: "M-15 -82Q-12 -92 -2 -94",
      ic: p("M-60 -46Q2 -32 60 -46V0H-60Z", "#46264f", null) + p("M-52 -24L-40 -34L-28 -22L-16 -32L-4 -20L8 -30L20 -20L32 -32L46 -24", "none", "#ffb3a0", 4) + p("M-60 -46Q2 -32 60 -46", "none", INK, 5),
      yuz(b, st) { const I = murekkep(b); goz(b, -9, -73, 11, 12, st, { bebek: .62, bx: 2 }); goz(b, 19, -73, 10, 12, st, { bebek: .62, bx: 2 }); if (!["olu", "efor"].includes(st)) b.ham(p("M-20 -78L-28 -82M-18 -84L-24 -90M29 -78L37 -82M27 -84L33 -90", "none", I, 4)); yanak(b, -21, 31, -60); if (AG[st]) agiz(b, 6, -54, AG[st], 9, { kr: "#ffd3c6" }); else { b.ham(p("M-5 -58Q6 -48 18 -59Q14 -46 6 -46Q-2 -46 -5 -58Z", "#fff", I, 4) + p("M-1 -55L2 -50L5 -53L8 -50L11 -55", "none", I, 2.5)); }
        const F = "M4 -101C-14 -128 -44 -128 -42 -106C-42 -86 -14 -88 4 -100C22 -88 50 -88 50 -108C50 -130 22 -128 4 -101Z"; b.sek(F, "#d81e4e", { k: .7, ic: b.o.hay ? "" : p("M-34 -132V-80M-20 -132V-80M28 -132V-80M42 -132V-80", "none", "#ffe3cf", 6) }); b.sek("M-6 -101A10 9 0 1 1 14 -101A10 9 0 1 1 -6 -101Z", "#d81e4e", { k: .4, w: 5 }); } },
    mantar: { bilek: "#ff4a3d", ad: "Mantar", huy: "Gölgede bekler", renk: "#5a5e78", omuz: [-27, 29, -38], bel: 30, imza: { l: [-2, 18, 118, "yumruk", 18, 1], r: [18, -10, 12, "isaret", 14], a: [[-14, 0, 0, 1], [15, 0, 0]] },
      arka(b) { b.sek("M-24 -34C-44 -44 -52 -26 -76 -36L-68 -18C-50 -10 -42 -22 -24 -22Z", "#ff4a3d", { k: .5 }); },
      govde: "M-27 -74H30Q38 -40 34 -27Q28 -13 2 -13Q-24 -13 -31 -27Q-35 -42 -27 -74Z", isik: null, ic: p("M-44 -80H50V-41Q3 -28 -44 -41Z", INK, null),
      yuz(b, st) { const I = murekkep(b), h = b.o.hay, G = h ? KAL : "#ffe04a"; if (st === "olu") b.ham(p("M-15 -55L-4 -44M-4 -55L-15 -44M13 -55L24 -44M24 -55L13 -44", "none", h ? KAL : "#fff", 5)); else if (st === "efor") b.ham(p("M-16 -55L-5 -49L-16 -43M25 -55L14 -49L25 -43", "none", G, 5)); else if (st === "korku" || st === "bogul") b.ham(c(-9, -49, 8, "#fff", h ? KAL : null, 4) + c(19, -49, 7.5, "#fff", h ? KAL : null, 4) + c(-7, -49, 2.6, I, null) + c(20, -49, 2.6, I, null)); else if (st === "mutlu") b.ham(p("M-17 -46Q-10 -58 -3 -46M12 -46Q19 -58 26 -46", "none", G, 5)); else b.ham(p("M-19 -55L-1 -48Q-3 -42 -10 -42Q-18 -44 -19 -55ZM29 -55L11 -48Q13 -42 20 -42Q28 -44 29 -55Z", h ? "#fff" : G, h ? KAL : null, 4)); b.sek("M-32 -34Q2 -24 35 -34V-24Q2 -13 -33 -24Z", "#ff4a3d", { k: .4, w: 5, sil: false });
        b.sek("M-58 -72C-64 -126 -28 -144 2 -144C34 -144 66 -126 60 -72C42 -62 -40 -62 -58 -72Z", "#e8382f", { k: 1.1, hic: [[-26, -101, 12], [12, -119, 11], [38, -93, 11], [4, -85, 8]].map(([x, y, q]) => c(x, y, q, "#fff", KAL, 3)).join(""), isik: "M-44 -97Q-40 -116 -22 -127", ic: [[-26, -101, 12], [12, -119, 11], [38, -93, 11], [4, -85, 8], [-48, -79, 7]].map(([x, y, q]) => el(x, y, q, q * .9, KREM, null)).join("") + p("M-58 -74C-40 -64 42 -64 60 -74", "none", "#8f1436", 5) }); } }
  };
  const SIRA = Object.keys(K);
  const minyon = (ad, x, y, s, o = {}) => {
    const k = K[ad], b = new Ciz(o), st = o.yuz || "normal", poz = o.hay ? (typeof o.poz === "object" ? o.poz : POZ.hay) : o.poz === "imza" ? (typeof k.imza === "string" ? POZ[k.imza] : k.imza) : typeof o.poz === "object" ? o.poz : POZ[o.poz || "dur"]; b.eller = []; b.bilek = k.bilek || "#ffd02e";
    const [ox, ux, oy] = k.omuz, eb = (k.eb || 1), botR = mix(k.renk === "#ffffff" ? "#ff9420" : k.renk, "#2a0a2a", .42);
    const kol = (h, x0, ayna) => { const [dx, dy, don, tip, e] = h, X = x0 + dx, Y = oy + dy; if (!o.hay) uzuv(b, x0, oy, X, Y, e, 9); elciz(b, X, Y, don, tip, .98 * eb, h[5]); };
    k.arka(b, st);
    if (!o.hay) for (const [i, a] of poz.a.entries()) { uzuv(b, i ? 11 : -11, -20, a[0] - (a[3] ? -1 : 1) * 1, a[1] - 11, i ? -4 : 4, 10); bot(b, a[0], a[1], a[2], a[3], botR); }
    if (o.hay) { const w = k.bel; const kesim = b.s; b.s = ""; b.sek(k.govde, k.renk, { koyu: k.koyu, ic: "" }); const gv = b.s; b.s = kesim + kirp("M-120 -220H120V-33H-120Z", gv); const t = `M${-w} -35C${-w} -10 -12 -14 -8 4C-4 20 18 16 18 4C12 6 8 0 14 -6C26 -14 ${w} -16 ${w} -35`; b.sil.push(t + "Z"); const [i, df] = doku(mix(k.renk, "#ffffff", k.renk === "#ffffff" ? 0 : .34), "t"); b.ham(df + p(t + "Z", "#fff", null) + p(t + "Z", `url(#${i})`, null, 0, 'opacity=".62"') + p(t, "none", KAL, 4.4) + p(t, "none", KAL, 1.8, 'transform="translate(2.200 -1.800)" opacity=".55"')); }
    else { if (poz.arkada) kol(poz.l, ox); b.sek(k.govde, k.renk, { koyu: k.koyu, ic: k.ic, isik: k.isik, k: 1.05, w: 6.5 }); }
    k.yuz(b, st);
    if (!poz.arkada) kol(poz.l, ox); if (!o.saklaSag) kol(poz.r, ux);
    if (st === "korku" && o.ter !== false) ter(b);
    if (o.ust) b.ham(o.ust);
    const t = `translate(${x} ${y + (poz.dy || 0) * s})${o.don || poz.don ? ` rotate(${(o.don || 0) + (poz.don || 0) * (o.ters ? -1 : 1)})` : ""} scale(${f1((o.ters ? -s : s) * (poz.sx || 1) * 100) / 100} ${f1(s * (poz.sy || 1) * 100) / 100})`, ek = 'stroke-linejoin="round" stroke-linecap="round"';
    const kn = o.kenar === undefined ? KREM : o.kenar, siluet = (f, w) => `<g fill="${f}" stroke="${f}" stroke-width="${w}">${b.sil.map(d => `<path d="${d}"></path>`).join("")}${b.eller.map(([d, t]) => `<path d="${d}" transform="${t}"></path>`).join("")}</g>${b.cz.length ? `<g fill="none" stroke="${f}">${b.cz.map(([d, q]) => `<path d="${d}" stroke-width="${q + w - 6}"></path>`).join("")}</g>` : ""}`;
    if (o.silu) return g(t, siluet(o.silu, 6), ek);
    return g(t, (kn ? siluet(kn, o.kk || 19) : "") + b.s, ek);
  };

  // ---------- Kalem GOD: ucu (0,0), gövdesi oyuncunun renginde ----------
  const kalem = (renk, hal) => {
    const G = "M0 0L-52 -74V-340H52V-74Z", acik = mix(renk, "#ffffff", .42), koyu = mix(renk, "#5a1050", .36);
    let s = `<path d="${G}" fill="${KREM}" stroke="${KREM}" stroke-width="26"></path>` + p(G, renk, INK, 9) + kirp(G, r(-60, -350, 40, 290, 0, acik, null) + r(18, -350, 40, 290, 0, koyu, null) + p("M0 4L-60 -82L-52 -92Q-34 -66 -18 -84Q0 -62 18 -84Q36 -66 54 -92L60 -82Z", "#f6d5a4", INK, 7) + p("M0 4L-22 -32Q0 -22 22 -32Z", INK, null)) + p(G, "none", INK, 9);
    for (const k of [-1, 1]) s += el(k * 24, -166, 20, hal === "gul" ? 17 : 24, "#fff", INK, 7);
    return s + (hal === "gul" ? p("M-24 -128Q0 -118 24 -128Q22 -98 0 -98Q-22 -98 -24 -128Z", "#a3203f", INK, 6) + p("M-18 -124Q0 -117 18 -124L15 -116Q0 -111 -15 -116Z", "#fff", null) : hal === "kizgin" ? p("M-22 -126H22V-108H-22Z", "#fff", INK, 6) + p("M-11 -126V-108M0 -126V-108M11 -126V-108", "none", INK, 3.5) : p("M-20 -112Q0 -130 20 -112", "none", INK, 7));
  };

  // ---------- Oyundaki haller ----------
  const kos = f => { const t = f / 8 * Math.PI * 2, ay = (q, a) => { const kalk = Math.max(0, -Math.sin(q)); return [Math.cos(q) * 25 + 2, -kalk * 15, kalk * (Math.cos(q) < 0 ? 55 : -20), 0]; }; return { l: [-15 - 12 * Math.cos(t + Math.PI), 8 + 6 * Math.sin(t), 225, "yumruk", 12, 1], r: [18 + 10 * Math.cos(t + Math.PI), -6 + 8 * Math.sin(t), 45, "yumruk", 14], a: [ay(t), ay(t + Math.PI)], don: 9, dy: -Math.abs(Math.sin(t)) * 6 }; };
  const HAL = { // [poz, yüz] ya da kareye göre poz
    dur: () => ["dur", "normal"], kirp: () => ["dur", "kirp"], kos: f => [kos(f), "normal"], kac: f => [kos(f), "korku"],
    zip: () => ["zipla", "normal"], dus: f => [{ ...POZ.zipla, l: [-20, -24 - f * 8, -40, "acik", -8, 1], r: [22, -24 - (1 - f) * 8, 40, "acik", 8], don: 0, sy: 1.04, sx: .97 }, "normal"], cak: f => [{ ...POZ.zipla, l: [-20, -24 - f * 8, -40, "acik", -8, 1], r: [22, -24 - (1 - f) * 8, 40, "acik", 8], don: 0 }, "korku"],
    duvar: () => ["tutun", "normal"], ikin: () => ["ikin", "efor"], korku: () => ["korku", "korku"], sersem: () => ["dur", "olu"], uc: () => ["zipla", "olu"], ez: () => ["ez", "olu"],
    bog: f => [{ ...POZ.yuz, l: [-15, -16 + f * 16, -8 - f * 50, "acik", -14, 1], r: [22, 6 - f * 16, 60 - f * 46, "acik", 12] }, "bogul"], sevin: f => [{ ...POZ.zipla, don: f ? 8 : -8 }, "mutlu"],
    hay: f => [{ l: [-16, 10 - f * 5, 205 + f * 14, "acik", 0, 1], r: [18, -14 + f * 6, 40 - f * 16, "acik", 0], a: [] }, "normal"], tasi: () => [{ l: [4, -52, -14, "acik", 0, 1], r: [-4, -52, 14, "acik", 0], a: [] }, "mutlu"], hak: f => [{ l: [-18, -30 + f * 8, -24, "acik", 0, 1], r: [20, -30 + f * 8, 24, "acik", 0], a: [] }, "mutlu"]
  };
  const HAYALET = { hay: 1, tasi: 1, hak: 1 };
  UTM.Cizgi = {
    INK, KREM, mix, boya, SIMGE, sayi: 12, huy: ch => K[SIRA[ch % 12]].huy, renk: ch => K[SIRA[ch % 12]].renk, hayaletMi: h => !!HAYALET[h],
    // Hazır hal çizimi: ayak ucu (0,0), 100 birim ≈ 1 kare
    hal(x, ch, hal, f = 0, kk = 17) { sifirla(); const [poz, yuz] = HAL[hal](f), hay = HAYALET[hal]; boya(x, minyon(SIRA[ch % 12], 0, 0, 1, { poz, yuz, hay, kk, ter: hal === "korku", kenar: hay ? "#ffffff" : KREM })); },
    poz(x, ch, poz, yuz = "normal", kk = 19) { sifirla(); boya(x, minyon(SIRA[ch % 12], 0, 0, 1, { poz, yuz, kk })); },
    simge(x, ad) { boya(x, g("scale(1)", SIMGE[ad], 'stroke-linejoin="round" stroke-linecap="round"')); },
    kalem(x, renk, hal) { sifirla(); boya(x, g("scale(1)", kalem(renk, hal), 'stroke-linejoin="round" stroke-linecap="round"')); }
  };
})();
