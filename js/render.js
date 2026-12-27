/* Çizim: çizgi roman sayfası, taşlar, minyonlar, hayaletler, tuzaklar, kalem GOD, başlık kartları ve efektler.
   Şekillerin kendisi cizgi.js içinde. Burada her hal bir kez küçük bir resme çizilir, sonra o resim kullanılır. */
(function () {
  "use strict";
  const C = UTM.CFG, TUR = UTM.TUR, HH = UTM.HH, TAU = Math.PI * 2, Z = UTM.Cizgi, { INK, KREM, mix } = Z;
  const YAZI = "Bangers, Impact, sans-serif", GOVDE = '"Barlow Condensed", "Arial Narrow", sans-serif', buyuk = s => String(s).toLocaleUpperCase("tr");
  const KAR = UTM.KARAKTER = ["Kedi", "Antenli", "Boynuz", "Horoz", "Tavşan", "Üçgöz", "Filiz", "Pervane", "Gagalı", "Dikenli", "Fiyonk", "Mantar"].map((ad, i) => ({ ad, r: Z.renk(i), huy: Z.huy(i) }));
  const TAS = { 1: ["#38b6ea", "#1b76bd"], 2: ["#ffd02e", "#ee9415"], 3: ["#8d62f2", "#5930b5"], 4: ["#7fd15a", "#37954b"], 5: ["#ff4b3e", "#bd2438"], 6: ["#ff86bd", "#da3d88"], 7: ["#ff9a3c", "#d45f18"], 8: ["#fff6e6", "#cdbcc6"] };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const az = matchMedia("(prefers-reduced-motion:reduce)").matches, sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const tuval = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
  const yildiz = (n, ic, a = 1, b = 1) => { const y = new Path2D(); for (let i = 0; i < n * 2; i++) { const t = i / (n * 2) * TAU, k = i % 2 ? ic : i % 4 ? 1 : .86; y.lineTo(Math.cos(t) * a * k, Math.sin(t) * b * k); } y.closePath(); return y; };
  const PATLAK = yildiz(13, .62), GENIS = yildiz(15, .74, 1.55, .8);

  // ---------- Resim deposu ----------
  let depo = {}, depoS = 0;
  const RG = 2.5, RY = 2.3, TABAN = 1.98;   // minyon resminin kare cinsinden boyu ve ayak hizası
  function minyonResmi(ch, hal, f) {
    const a = ch + hal + f; let cv = depo[a]; if (cv) return cv;
    cv = depo[a] = tuval(RG * depoS, RY * depoS); const c = cv.getContext("2d"), k = depoS * .0098; c.translate(cv.width / 2, TABAN * depoS); c.scale(k, k); Z.hal(c, ch, hal, f); return cv;
  }
  const minyonCiz = (c, ch, hal, f = 0) => c.drawImage(minyonResmi(ch, hal, f), -RG / 2, -TABAN, RG, RY);   // ayak ucu (0,0)
  function simgeResmi(ad) { let cv = depo["s" + ad]; if (cv) return cv; const n = depoS * 1.1; cv = depo["s" + ad] = tuval(n, n); const c = cv.getContext("2d"); c.translate(n / 2, n / 2); c.scale(n / 112, n / 112); Z.simge(c, ad); return cv; }
  const simge = (c, ad, boy = 1) => c.drawImage(simgeResmi(ad), -boy / 2, -boy / 2, boy, boy);
  function kafaResmi(ch) { let cv = depo["k" + ch]; if (cv) return cv; const n = depoS * .5; cv = depo["k" + ch] = tuval(n, n); kafa(cv.getContext("2d"), n, ch, false); return cv; }
  function kalemResmi(renk, hal) { let cv = depo["g" + renk + hal]; if (cv) return cv; const k = depoS * .0112; cv = depo["g" + renk + hal] = tuval(150 * k, 380 * k); const c = cv.getContext("2d"); c.translate(75 * k, 362 * k); c.scale(k, k); Z.kalem(c, renk, hal); return cv; }

  // Taş karesi: hangi yanında aynı taşın devamı varsa oraya kontur çizilmez, parça tek gövde görünür
  function kareResmi(tip, m) {
    const a = "t" + tip + "," + m; let cv = depo[a]; if (cv) return cv;
    const n = Math.max(4, Math.ceil(depoS)); cv = depo[a] = tuval(n, n); kareCiz(cv.getContext("2d"), n, tip, m); return cv;
  }
  function kareCiz(c, n, tip, m) {
    const [f, k] = TAS[tip], w = .075, U = !(m & 1), Sg = !(m & 2), A = !(m & 4), Sl = !(m & 8), q = [U && Sl, U && Sg, A && Sg, A && Sl], x0 = Sl ? w : 0, y0 = U ? w : 0, x1 = Sg ? 1 - w : 1, y1 = A ? 1 - w : 1;
    c.save(); c.scale(n, n); c.fillStyle = INK; rr(c, 0, 0, 1, 1, q.map(b => b ? .19 : 0)); c.fill();
    c.save(); rr(c, x0, y0, x1 - x0, y1 - y0, q.map(b => b ? .11 : 0)); c.clip(); c.fillStyle = k; c.fillRect(0, 0, 1, 1); c.fillStyle = f; c.fillRect(x0, y0, x1 - x0 - (Sg ? .1 : 0), y1 - y0 - (A ? .15 : 0));
    c.fillStyle = k; c.globalAlpha = tip === 8 ? .35 : .6; for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((i + (j % 2 ? .75 : .25)) / 6, (j + .5) / 7, .012 + j * .0075, 0, TAU); c.fill(); } c.globalAlpha = 1;
    c.lineCap = "round"; c.strokeStyle = INK;
    if (tip === 8) { c.lineWidth = .06; c.beginPath(); for (const i of [.25, .5, .75]) { c.moveTo(i - .13, .7); c.lineTo(i + .13, .34); } c.stroke(); }
    if (tip === 3) { c.fillStyle = "#ffd02e"; c.beginPath(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, z = i % 2 ? .07 : .23; c.lineTo(.5 + Math.sin(t) * z, .5 - Math.cos(t) * z); } c.fill(); }
    c.globalAlpha = .5; c.lineWidth = .05; c.beginPath(); if (!Sg) { c.moveTo(1, .1); c.lineTo(1, .9); } if (!Sl) { c.moveTo(0, .1); c.lineTo(0, .9); } if (!A) { c.moveTo(.1, 1); c.lineTo(.9, 1); } if (!U) { c.moveTo(.1, 0); c.lineTo(.9, 0); } c.stroke(); c.globalAlpha = 1;
    if (U && Sl) { c.strokeStyle = "#fff"; c.lineWidth = .075; c.globalAlpha = .92; c.beginPath(); c.moveTo(.19, .42); c.lineTo(.19, .28); c.quadraticCurveTo(.19, .19, .28, .19); c.lineTo(.52, .19); c.stroke(); }
    c.restore(); c.fillStyle = INK; for (const [d, a, b, x, y] of [[16, U, Sg, 1 - w, 0], [32, A, Sg, 1 - w, 1 - w], [64, A, Sl, 0, 1 - w], [128, U, Sl, 0, 0]]) if (!a && !b && !(m & d)) c.fillRect(x, y, w, w);   // iç köşe
    c.restore();
  }
  const YON8 = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8], [1, -1, 16], [1, 1, 32], [-1, 1, 64], [-1, -1, 128]], maskeler = {}, hatlar = {};
  function parcaMaske(tip, rot) { const a = tip * 4 + rot; if (!maskeler[a]) { const h = UTM.HUCRE[tip][rot], v = new Set(h.map(String)); maskeler[a] = h.map(([x, y]) => YON8.reduce((m, [i, j, b]) => m | (v.has([x + i, y + j] + "") ? b : 0), 0)); } return maskeler[a]; }
  function hat(tip, rot) { // parçanın dış çizgisi (iniş gölgesi için)
    const a = tip * 4 + rot; if (hatlar[a]) return hatlar[a]; const h = UTM.HUCRE[tip][rot], v = new Set(h.map(String)), sonra = {}, yol = new Path2D();
    for (const [x, y] of h) { if (!v.has(x + "," + (y - 1))) sonra[[x, y]] = [x + 1, y]; if (!v.has((x + 1) + "," + y)) sonra[[x + 1, y]] = [x + 1, y + 1]; if (!v.has(x + "," + (y + 1))) sonra[[x + 1, y + 1]] = [x, y + 1]; if (!v.has((x - 1) + "," + y)) sonra[[x, y + 1]] = [x, y]; }
    const b = Object.keys(sonra)[0].split(",").map(Number); let q = b, n = 0; do { yol.lineTo(q[0], q[1]); q = sonra[q]; } while (q && (q[0] !== b[0] || q[1] !== b[1]) && n++ < 40); yol.closePath(); return hatlar[a] = yol;
  }

  // ---------- Arayüz resimleri ----------
  function kafa(c, n, ch, hay) { c.save(); c.translate(n * .47, n * 1.08); c.scale(n / 122, n / 122); Z.hal(c, ch, hay ? "hay" : "dur", 0, 14); c.restore(); }
  UTM.karakterCiz = function (cv, ch, hay, tip) {
    const c = cv.getContext("2d"), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H); if (!tip) return kafa(c, W, ch, hay);
    c.save(); c.translate(W / 2, H * .92); const k = Math.min(W / 215, H / 184); c.scale(k, k); if (tip === "imza") Z.poz(c, ch, "imza"); else Z.hal(c, ch, tip, 0, 19); c.restore();
  };
  UTM.simgeCiz = (cv, ad) => { const c = cv.getContext("2d"), n = cv.width; c.clearRect(0, 0, n, n); c.save(); c.translate(n / 2, n / 2); c.scale(n / 112, n / 112); Z.simge(c, ad); c.restore(); };
  UTM.kalemCiz = (cv, renk, hal) => { const c = cv.getContext("2d"), k = cv.height / 380; c.clearRect(0, 0, cv.width, cv.height); c.save(); c.translate(cv.width / 2, cv.height * .955); c.scale(k, k); Z.kalem(c, renk, hal); gozBebek(c, .3, .5, hal); c.restore(); };
  UTM.tasCiz = (cv, tip) => { const c = cv.getContext("2d"), n = cv.height; c.clearRect(0, 0, cv.width, n); if (!tip) return; const h = UTM.HUCRE[tip][0], m = parcaMaske(tip, 0), xs = h.map(q => q[0]), ys = h.map(q => q[1]), w = Math.max(...xs) - Math.min(...xs) + 1, b = Math.max(...ys) - Math.min(...ys) + 1, k = Math.floor(Math.min(cv.width / 4.2, n / 2.2)); h.forEach((q, i) => { c.save(); c.translate(Math.round((cv.width - w * k) / 2) + (q[0] - Math.min(...xs)) * k, Math.round((n - b * k) / 2) + (q[1] - Math.min(...ys)) * k); kareCiz(c, k, tip, m[i]); c.restore(); }); };

  // ---------- Sahne ----------
  const R = UTM.Cizim = { w: null, me: -1, ist: false, vitrin: false, parca: [], yazi: [], yum: {}, pat: [], bom: {}, leke: [], cenaze: [], kes: null, salla: 0, d: {}, tas: {}, bak: [], alan: { x: 0, y: 0, w: 1, h: 1 } };
  let cv, ctx, dpr = 1, arka = null, arkaKey = "", isinma = [];
  const UST = R.UST = 2.8, ALT = R.ALT = .7;
  R.kur = canvas => { cv = canvas; ctx = cv.getContext("2d"); if (document.fonts) { document.fonts.load("40px Bangers").catch(() => {}); document.fonts.load('italic 700 16px "Barlow Condensed"').catch(() => {}); document.fonts.ready.then(() => { arkaKey = ""; }); } };
  R.sifirla = () => { R.parca = []; R.yazi = []; R.yum = {}; R.pat = []; R.bom = {}; R.d = {}; R.tas = {}; R.bak = []; R.leke = []; R.cenaze = []; R.kes = null; R.salla = 0; isinma = null; };
  R.boyut = () => { dpr = Math.min(2, devicePixelRatio || 1); const b = cv.getBoundingClientRect(), W = Math.max(1, Math.round(b.width * dpr)), H = Math.max(1, Math.round(b.height * dpr)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; arkaKey = ""; } };

  // Sayfa zemini: derin mavi katmanlar. Oyun hızlandıkça mordan kırmızıya döner.
  function sayfa(c, W, H, q) {
    const ara = (a, b, d) => q < .5 ? mix(a, b, q * 2) : mix(b, d, q * 2 - 1), ust = ara("#0a1a6e", "#2c0f6b", "#4a0a35"), alt = ara("#1c6bff", "#8a2be0", "#ff2f4f"), isik = ara("#39d3ff", "#ff6fd0", "#ffb02e");
    let g = c.createLinearGradient(0, 0, W * .25, H); g.addColorStop(0, ust); g.addColorStop(1, alt); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const serit = (x, w, a, col) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.moveTo(x * W + H * .34, 0); c.lineTo((x + w) * W + H * .34, 0); c.lineTo((x + w) * W - H * .1, H); c.lineTo(x * W - H * .1, H); c.fill(); };
    serit(-.12, .16, .2, isik); serit(.07, .03, .32, "#ffffff"); serit(.3, .24, .13, isik); serit(.66, .1, .18, ust); serit(.8, .2, .2, isik); serit(1.03, .02, .3, "#ffffff"); c.globalAlpha = 1;
    c.save(); c.translate(W * .5, H * .5); c.rotate(-.2); c.font = `${Math.min(H * .62, W * .36)}px ${YAZI}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = Math.max(2, H * .004); c.strokeStyle = isik; c.globalAlpha = .3; c.strokeText("MAYHEM", 0, -H * .3); c.strokeText("MAYHEM", W * .06, H * .34); c.restore(); c.globalAlpha = 1;
    const a = Math.max(11, H / 58); c.fillStyle = isik; c.globalAlpha = .5; for (let j = 0; j < H / a * 2; j++) for (let i = 0; i < W / a; i++) { const x = (i + (j % 2) * .5) * a, y = j * a * .5, z = Math.max((y / H - .5) * 1.5 - Math.abs(x / W - .5) * .5, (.34 - y / H) * 1.1 - (1 - x / W) * 1.5); if (z > .06) { c.beginPath(); c.arc(x, y, Math.min(.46, z * .62) * a, 0, TAU); c.fill(); } } c.globalAlpha = 1;
  }
  function arkaplan(w, s, ox, oy, sev) {
    const key = [cv.width, cv.height, w.W, w.H, s.toFixed(2), ox | 0, oy | 0, sev].join(); if (key === arkaKey) return; arkaKey = key;
    arka = arka || document.createElement("canvas"); arka.width = cv.width; arka.height = cv.height; const c = arka.getContext("2d"), W = cv.width, H = cv.height, K = C.KENAR; sayfa(c, W, H, Math.min(1, sev / 7));
    c.save(); c.translate(ox, oy); c.scale(s, s); c.lineJoin = "round";
    const dort = (a, b, d, e) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.closePath(); }, nokta = (x0, y0, x1, y1, col, guc) => { c.fillStyle = col; const n = .34; for (let j = 0; j * n / 2 < y1 - y0; j++) { const z = (j * n / 2) / (y1 - y0), b = Math.pow(z, guc) * .15; if (b < .012) continue; for (let i = 0; i * n < x1 - x0 + n; i++) { c.beginPath(); c.arc(x0 + (i + (j % 2) * .5) * n, y0 + j * n / 2, b, 0, TAU); c.fill(); } } };
    // yan paneller: tuzakların çıktığı yer
    for (const [sol, a] of [[-K, 0], [w.W, 1]]) { const x0 = sol + (a ? .62 : .16), x1 = sol + K - (a ? .16 : .62); dort([x0 + (a ? 0 : .22), -.1], [x1 - (a ? .22 : 0), .16 - a * .3], [x1, w.H + .28 + a * .06], [x0, w.H + .34 - a * .06]); c.fillStyle = INK; c.lineWidth = .62; c.strokeStyle = INK; c.stroke(); c.lineWidth = .34; c.strokeStyle = "#ffffff"; c.stroke(); c.fillStyle = "#cfeefc"; c.fill(); c.save(); c.clip(); nokta(x0, w.H * .35, x1, w.H + .5, "#7fcdf0", 1); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + 1.9, 0); c.lineTo(x0, 5.2); c.fill(); c.restore(); dort([x0 + (a ? 0 : .22), -.1], [x1 - (a ? .22 : 0), .16 - a * .3], [x1, w.H + .28 + a * .06], [x0, w.H + .34 - a * .06]); c.lineWidth = .15; c.strokeStyle = INK; c.stroke(); }
    // kuyu: krem kâğıt, mavi kılavuz çizgileri
    c.fillStyle = INK; dort([-.52, -.42], [w.W + .5, -.55], [w.W + .56, w.H + .58], [-.46, w.H + .66]); c.fill(); c.fillStyle = "#ffffff"; dort([-.4, -.3], [w.W + .38, -.42], [w.W + .44, w.H + .47], [-.35, w.H + .54]); c.fill();
    c.fillStyle = INK; c.fillRect(-.17, -.17, w.W + .34, w.H + .34); c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w.W, w.H);
    c.save(); c.beginPath(); c.rect(0, 0, w.W, w.H); c.clip(); nokta(0, w.H * .3, w.W, w.H, "#d3effb", .8); c.fillStyle = "#c3e6f5"; for (let x = 1; x < w.W; x++) c.fillRect(x - .025, 0, .05, w.H); for (let y = 1; y < w.H; y++) c.fillRect(0, y - .025, w.W, .05); c.fillStyle = "rgba(57,182,234,.16)"; c.fillRect(0, 0, w.W, 2); c.fillStyle = "#38b6ea"; for (let x = 0; x < w.W; x += .5) c.fillRect(x, 1.965, .28, .07); c.restore();
    c.restore();
  }

  function gozBebek(c, bx, by, hal, a = 0) {
    c.fillStyle = INK; for (const k of [-1, 1]) { if (hal !== "gul") { c.beginPath(); c.arc(k * 24 + bx * 9, -166 + by * 11, 9.5, 0, TAU); c.fill(); } else { c.lineWidth = 8; c.strokeStyle = INK; c.beginPath(); c.arc(k * 24, -160, 11, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
    c.lineWidth = 15; c.strokeStyle = INK; c.lineCap = "round"; c.beginPath(); for (const k of [-1, 1]) { c.moveTo(k * 7, -188 + a * 10); c.lineTo(k * 47, -205 - a * 4 + (hal === "gul" ? 8 : 0)); } c.stroke();
  }
  function godCiz(c, w, g, t, dt) { // kalem taşı çizer, sonra yukarıda onu izler
    const p = w.pieces[g], god = w.players[w.gods[g]], serit = w.W / w.gods.length, k = .0112 * sinir(serit / 7, .62, 1), b = R.bak[g] = R.bak[g] || { x: serit * (g + .5), y: -.3, ex: 0, ey: 1, a: 0, v: 0, son: 0 };
    const orta = p ? p.x + UTM.KUTU(p.type) / 2 : serit * (g + .5), yeni = p && p.y < 1.4, hx = sinir(orta, .5, w.W - .3), hy = p ? (p.cak ? (p.cb > 0 ? -1.1 : .55) : yeni ? .28 : p.soft ? .18 : -.22) : -.5, f = 1 - Math.exp(-dt * 13), x0 = b.x;
    b.x += (hx - b.x) * f; b.y += (hy - b.y) * f; b.v += ((b.x - x0) / Math.max(.004, dt) - b.v) * (1 - Math.exp(-dt * 10)); b.sas = Math.max(0, (b.sas || 0) - dt); b.a += ((b.sas > 0 ? -1.6 : p && p.cak ? 1.6 : p && p.soft ? 1 : 0) - b.a) * f; b.gul = Math.max(0, (b.gul || 0) - dt);
    b.ex += (sinir((orta - b.x) / 2 + b.v * .12, -1, 1) - b.ex) * f; b.ey += ((p ? Math.min(1, .3 + p.y / 7) : .2) - b.ey) * f;
    const hal = b.gul > 0 ? "gul" : p && (p.soft || p.cak) ? "kizgin" : "dur", ciz = yeni && !az ? Math.sin(t * 34) * .05 : 0;
    c.save(); c.translate(b.x + ciz, b.y + Math.abs(ciz) * .8 + (hal === "gul" || b.sas > .4 ? Math.sin(t * 26) * .07 : Math.sin(t * 2.2 + g) * .04)); c.rotate(.24 + sinir(b.v * .02, -.22, .22)); c.scale(k, k); c.drawImage(kalemResmi(Z.renk(god.ch), hal), -75, -362, 150, 380); gozBebek(c, b.ex, b.ey, hal, b.a); c.restore();
  }

  // ---------- Efektler ----------
  const P = (x, y, vx, vy, om, r, col, tip) => { if (R.parca.length < 420) R.parca.push({ x, y, vx, vy, om, o0: om, r, col, tip }); };
  const sac = (x, y, n, col, v, r = .1, om = .6) => { if (az) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.35 + Math.random() * .65); P(x, y, Math.cos(a) * q, Math.sin(a) * q - v * .3, om * (.6 + Math.random() * .6), r * (.6 + Math.random() * .8), col); } };
  const toz = (x, y, vx, r = .15) => P(x, y, vx, -.6, .38, r, "#ffffff", "toz");
  const yaz = (x, y, s, col, b = .62, o = {}) => { if (R.yazi.length > 24) R.yazi.shift(); R.yazi.push({ x, y, s, col, b, t: 0, don: o.don === undefined ? (Math.random() - .5) * .24 : o.don, ...o }); };
  function lekele(x, y, col, r) { // ölenin rengi kâğıda mürekkep gibi sıçrar ve oyun boyunca kalır
    const y2 = new Path2D(), n = 11, q = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = r * (i % 2 ? .55 + Math.random() * .2 : .8 + Math.random() * .75); q.push([Math.cos(a) * k, Math.sin(a) * k]); }
    q.forEach((a, i) => { const b = q[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) y2.moveTo((q[n - 1][0] + a[0]) / 2, (q[n - 1][1] + a[1]) / 2); y2.quadraticCurveTo(a[0], a[1], m[0], m[1]); });
    for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, d = r * (1.2 + Math.random() * 1.3), z = r * (.05 + Math.random() * .13), px = Math.cos(a) * d, py = Math.sin(a) * d; y2.moveTo(px + z, py); y2.arc(px, py, z, 0, TAU); } R.leke.push({ x, y, col, yol: y2 }); if (R.leke.length > 36) R.leke.shift();
  }
  // Yüz bandı: oynayan birinin (canlı minyon, GOD) önünü kapatmasın diye onda taşların arkasından geçer
  const kesit = (ch, yazi, alt, renk, hal, sure = 1.25) => { if (R.vitrin) return; const b = R.w.players[R.me]; R.kes = { ch, yazi, alt, renk, hal, sure, t: 0, arkada: !!b && (b.god || b.alive) }; };
  const OLUM = { ezilme: ["PAT!", "ezildi"], bogulma: ["GLUP!", "boğuldu"], intihar: ["BAM!", "patladı"], ok: ["ŞAK!", "vuruldu"], sicak: ["COSS!", "yandı"], bomba: ["BUM!", "havaya uçtu"] };
  R.olay = function (e) {
    const w = R.w, m = e.p !== undefined && w.players[e.p], renk = m ? KAR[m.ch % 12].r : "#fff", vurgu = renk === "#ffffff" ? "#ff4a3d" : renk;
    switch (e.k) {
      case "otur": for (const c of UTM.HUCRE[e.c][e.r]) toz(e.x + c[0] + .5, e.y + c[1] + .95, (Math.random() - .5) * 5, .12); if (e.h) { const xs = UTM.HUCRE[e.c][e.r], y = Math.max(...xs.map(c => c[1])), mx = e.x + xs.reduce((s, c) => s + c[0], 0) / 4 + .5; for (let i = 0; i < 12; i++) toz(mx + (Math.random() - .5) * 2, e.y + y + .9, (i % 2 ? 1 : -1) * (4 + Math.random() * 8), .2); sac(mx, e.y + y + .6, 16, "#ffd02e", 10, .13, .5); yaz(mx, e.y + y - .6, "GÜÜM!", "#ffffff", 1.25, { pat: "#ff3b3b" }); R.salla = Math.max(R.salla, .5); } else if (R.hizli > 0) { const xs = UTM.HUCRE[e.c][e.r], y = Math.max(...xs.map(c => c[1])); yaz(e.x + UTM.KUTU(e.c) / 2, e.y + y - .4, "GÜM!", "#ffffff", .6); R.salla = Math.max(R.salla, .16); } else R.salla = Math.max(R.salla, .08); break;
      case "satir": for (const j of e.r) for (let x = 0; x < w.W; x++) sac(x + .5, j + .5, 2, ["#ffd02e", "#38b6ea", "#ff4b3e", "#ff86bd"][x % 4], 7, .12, .7); R.salla = Math.max(R.salla, .24); yaz(w.W / 2, e.r[0], e.r.length > 1 ? e.r.length + " SATIR!" : "ŞLAK!", "#ffd02e", e.r.length > 1 ? 1.4 : 1.1, { pat: "#ff4b3e", don: -.1 }); break;
      case "olum": { const [ses, ne] = OLUM[e.c] || ["PAT!", "öldü"]; sac(e.x, e.y, 20, renk, 8, .15, .8); lekele(e.x, e.y + .2, renk === "#ffffff" ? "#b9c2ec" : renk, .75); R.salla = Math.max(R.salla, .35); R.cenaze.push({ x: e.x, y: e.y + HH, ch: m.ch, ez: e.c === "ezilme", yuz: m.face, vx: (Math.random() - .5) * 5, t: 0 });
        if (e.g >= 0) { const b = R.bak[w.gods.indexOf(e.g)]; if (b) b.gul = 1.1; } yaz(e.x, e.y - .75, ses, "#ffffff", .95, { pat: vurgu, alt: buyuk(m.name + " " + ne) });
        if (e.p === R.me) kesit(m.ch, buyuk(ne === "öldü" ? "öldün" : { ezildi: "ezildin!", boğuldu: "boğuldun!", patladı: "patladın!", vuruldu: "vuruldun!", yandı: "yandın!", "havaya uçtu": "havaya uçtun!" }[ne]), "Artık hayaletsin. Tuzak kur!", "#1c4fe0", "sersem"); break; }
      case "puan": yaz(m.x, m.y - .8, "+" + e.n, vurgu, .8); break;
      case "revenge": yaz(m.x, m.y - 1.7, "REVENGE!", "#ff3b3b", 1); kesit(m.ch, "REVENGE!", m.name + " intikamını aldı: " + w.players[e.v].name, "#e0213a", "hay"); break;
      case "asist": yaz(m.x, m.y - .8, "asist +" + e.n, vurgu, .6); break;
      case "hak": sac(m.x, m.y, 14, "#ffd02e", 5, .1, .9); break;
      case "diril": R.pat.push({ x: e.x, y: e.y, t: 0, r: 1.3, col: vurgu }); yaz(e.x, e.y - 1.1, "CUP!", vurgu, .9); { const d = R.d[e.p]; if (d) d.boya = .45; } if (e.p === R.me) kesit(m.ch, "GERİ DÖNDÜN!", "Bu sefer ölme.", "#ff9a1e", "sevin"); break;
      case "zip": if (m) for (const s of [-1, 0, 1]) toz(m.x + s * .2, m.y + HH, s * 2, .1); break;
      case "duvar": if (m) for (let i = 0; i < 4; i++) toz(m.x + e.s * .35, m.y + (i - 1.5) * .18, -e.s * 2, .1); break;
      case "kon": if (m) { const d = R.d[m.id]; if (d) d.ez = 1; for (const s of [-1, 1]) toz(m.x + s * .25, m.y + HH, s * 2.6, .12); } break;
      case "blok": for (const s of [-1, 1]) toz(e.x + .5 + s * .5, e.y + .8, s * 3, .14); yaz(e.x + .5, e.y - .9, "TOK!", "#ffffff", .6); { const d = R.d[e.p]; if (d) d.ez = .8; } break;
      case "yumruk": R.yum[e.t] = .4; R.salla = Math.max(R.salla, .18); yaz(e.x + .5 + UTM.DX[e.d] * 1.2, e.y + .5 + UTM.DY[e.d] * 1.2, "KÜT!", "#ffd02e", .95, { pat: "#ff4b3e" }); break;
      case "at": toz(e.x + .5, e.y + .5, 0, .2); break;
      case "patla": sac(e.x, e.y, 20, "#ffd02e", 11, .16, .6); sac(e.x, e.y, 10, INK, 6, .13, .8); R.pat.push({ x: e.x, y: e.y, t: 0, r: C.BOMBA_ALAN, col: "#ff5a2a" }); yaz(e.x, e.y, "BUM!", "#ffffff", 1.15); R.salla = Math.max(R.salla, .4); break;
      case "carp": sac(e.x, e.y, 5, "#ffffff", 4, .07, .35); break;
      case "koy": sac(e.x + .5, e.y + .5, 8, renk, 4, .09, .4); if (e.g >= 0) { yaz(e.x + .5, e.y - .3, "TAK!", vurgu, .75); const b = R.bak[w.gods.indexOf(e.g)]; if (b) b.sas = .8; } break;
      case "sondu": for (let i = 0; i < 4; i++) toz(e.x + Math.random(), e.y + .1, Math.random() - .5, .14); break;
      case "mayin": for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; P(e.x, e.y, Math.cos(a) * 9, Math.sin(a) * 9, .4, .14, "#38b6ea"); } yaz(e.x, e.y - .9, "TİK TAK!", "#38b6ea", .95); if (e.g >= 0) { const b = R.bak[w.gods.indexOf(e.g)]; if (b) b.sas = .8; } R.salla = Math.max(R.salla, .3); break;
      case "sonsans": R.salla = .3; break;
    }
  };

  function metin(c, s, x, y, b, col, o = {}) { // kalın konturlu, sağ alta basılmış iri yazı
    c.save(); c.translate(x, y); if (o.don) c.rotate(o.don); if (o.egik) c.transform(1, 0, o.egik, 1, 0, 0); c.font = `${b}px ${YAZI}`; if (o.en) { const g = c.measureText(s).width; if (g > o.en) { b *= o.en / g; c.font = `${b}px ${YAZI}`; } } c.textAlign = o.hiza || "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = o.kontur || INK; c.fillStyle = o.kontur || INK; c.lineWidth = b * .2;
    c.strokeText(s, b * .045, b * .06); c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); return b;
  }

  // ---------- Kare ----------
  R.ciz = function (alpha, dt, t) {
    const w = R.w; if (!w || !cv.width) return; dt = Math.min(dt, .05);
    const c = ctx, A = R.alan, ax = A.x * dpr, ay = A.y * dpr, aw = A.w * dpr, ah = A.h * dpr;
    const s = Math.min(aw / (w.W + 2 * C.KENAR), ah / (w.H + UST + ALT)), ox = Math.round(ax + (aw - w.W * s) / 2), oy = Math.round(ay + (ah - (w.H + UST + ALT) * s) / 2 + UST * s);
    if (!isFinite(s) || s < 1) return;
    if (Math.abs(depoS - s) > .01) { depoS = s; depo = {}; isinma = null; }
    const seviye = Math.floor(w.time / C.HIZLANMA_ARALIK); arkaplan(w, s, ox, oy, w.phase === "geri" ? 0 : Math.min(7, seviye)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(arka, 0, 0); if (R.kes && R.kes.arkada) kesitCiz(c, dt, t, ax, ay, aw, ah, s);
    if (w.phase === "geri" && w.geri > 2.4 && !R.vitrin) { baslikKarti(c, w, t); isit(w, 5); return; }
    isit(w, 1); R.hizli = Math.max(0, (R.hizli || 0) - dt); if (w.pieces.some(p => p && p.soft)) R.hizli = .12;
    R.salla = az ? 0 : Math.max(0, R.salla - dt * 1.2); const sh = R.salla * s * .5;
    c.setTransform(s, 0, 0, s, ox + (Math.random() - .5) * sh, oy + (Math.random() - .5) * sh); c.lineJoin = "round"; c.lineCap = "butt";
    const e = .6 / s, kare = (tip, m, x, y) => c.drawImage(kareResmi(tip, m), x, y, 1 + e, 1 + e);

    for (const l of R.leke) { c.save(); c.beginPath(); c.rect(0, 0, w.W, w.H); c.clip(); c.translate(l.x, l.y); c.globalAlpha = .42; c.fillStyle = l.col; c.fill(l.yol); c.restore(); }
    // zaman alanları
    for (const z of w.zones) { const q = Math.min(1, z.t * 2), r = C.MAYIN_YARICAP; c.save(); c.globalAlpha = q; c.translate(...alanYeri(w, z)); c.fillStyle = "rgba(56,182,234,.3)"; rr(c, -r, -r, r * 2, r * 2, .5); c.fill(); c.lineWidth = .2; c.strokeStyle = INK; c.stroke(); c.lineWidth = .1; c.strokeStyle = "#38b6ea"; c.setLineDash([.5, .3]); c.lineDashOffset = -t * .4; c.stroke(); c.setLineDash([]); c.lineCap = "round"; c.lineWidth = .16; c.strokeStyle = "rgba(28,79,224,.45)"; c.beginPath(); c.arc(0, 0, r * .7, 0, TAU); for (const [h, u] of [[.5, .55], [.09, .36]]) { c.moveTo(0, 0); c.lineTo(Math.cos(t * h) * r * u, Math.sin(t * h) * r * u); } c.stroke(); c.restore(); }
    // iniş gölgesi
    w.pieces.forEach(p => { if (!p) return; let y = Math.ceil(p.y - 1e-4), k = 0; while (k++ < 40 && UTM.fits(w, p, p.x, y + 1, p.rot, true)) y++; c.save(); c.translate(p.x, y); const h = hat(p.type, p.rot); const cakYan = p.cak && Math.sin(t * 26) > -.2;
      if (p.cak) { c.globalAlpha = .2; c.fillStyle = "#ff3b3b"; for (const a of UTM.HUCRE[p.type][p.rot]) if (!UTM.HUCRE[p.type][p.rot].some(z => z[0] === a[0] && z[1] < a[1])) c.fillRect(a[0], a[1], 1, p.y - y); }   // taşın ineceği sütunlar
      c.globalAlpha = p.cak ? .75 : .34; c.fillStyle = Z.renk(w.players[p.god].ch); if (c.fillStyle === "#ffffff") c.fillStyle = "#b9c2ec"; if (p.cak) c.fillStyle = cakYan ? "#ff3b3b" : "#ffd02e"; c.fill(h); c.globalAlpha = .85; c.lineWidth = .09; c.strokeStyle = INK; c.setLineDash([.27, .18]); c.lineDashOffset = -t * .5; c.stroke(h); c.restore(); });
    // ızgara: aynı taşın kareleri tek gövde
    const sil = w.clear ? w.clear.rows : [], yan = Math.sin(t * 40) > 0, G = w.grid, D = w.pid, W = w.W;
    for (let j = 0; j < w.H; j++) { const y = j - w.off[j];
      for (let x = 0; x < W; x++) { const i = j * W + x, v = G[i]; if (!v) continue; let m = 0; for (const [a, b, bit] of YON8) { const x2 = x + a, j2 = j + b; if (x2 < 0 || x2 >= W || j2 < 0 || j2 >= w.H) continue; const k = j2 * W + x2; if (G[k] === v && D[k] === D[i] && w.off[j2] === w.off[j]) m |= bit; } kare(v, m, x, y); }
      if (sil.includes(j)) { c.fillStyle = yan ? "#ffffff" : "#ffd02e"; c.globalAlpha = .82; c.fillRect(0, y, W, 1); c.globalAlpha = 1; c.fillStyle = "#ff3b3b"; const q = 1 - w.clear.t / C.SATIR_SILME; c.beginPath(); c.moveTo(-.4, y + .74); c.lineTo(W * q * 1.3, y + .3); c.lineTo(W * q * 1.3, y + .55); c.lineTo(-.4, y + .8); c.fill(); } }
    for (const tr of w.traps) if (!tr.tp) tuzakCiz(c, w, tr, t, dt, tr.cx, tr.cy - w.off[tr.cy], tr.dir);
    // taşlar: yeni taş önce mavi eskizdir, kalem onu boyar
    w.pieces.forEach(p => {
      if (!p) return; const d = R.tas[p.id] = R.tas[p.id] || { x: p.x, yas: 0 }; d.yas += dt; d.x += (p.x - d.x) * (1 - Math.exp(-dt * 38)); if (Math.abs(d.x - p.x) > 3) d.x = p.x;
      const kq = p.cak && p.cb > 0 ? 1 - p.cb / C.CAKMA_BEKLEME : 0, titre = az ? 0 : kq * .1;   // çakmadan önce geri çekilip titrer
      const dx0 = d.x; if (titre) d.x += (Math.random() - .5) * titre;
      const y = (p.py !== undefined && Math.abs(p.y - p.py) < .6 ? p.py + (p.y - p.py) * alpha : p.y) - (kq < .85 ? Math.sin(kq / .85 * Math.PI / 2) * .26 : .26 * (1 - kq) / .15), H = UTM.HUCRE[p.type][p.rot], M = parcaMaske(p.type, p.rot), q = az ? 1 : Math.min(1, d.yas / .32);
      const inis = p.cak && !(p.cb > 0); if ((p.soft || inis) && !az) { c.fillStyle = inis ? "#ff3b3b" : "#38b6ea"; c.globalAlpha = .7; for (const a of H) if (!H.some(z => z[0] === a[0] && z[1] < a[1])) for (let i = 0; i < 3; i++) { const u = d.x + a[0] + .2 + i * .3, v = y + a[1] - .25, L = (.7 + ((t * 6 + i * .37) % 1) * 1.1) * (inis ? 2.6 : 1); c.beginPath(); c.moveTo(u - .06, v); c.lineTo(u + .06, v); c.lineTo(u, v - L); c.fill(); } c.globalAlpha = 1; }
      if (q < 1) { c.save(); c.translate(d.x, y); c.fillStyle = "#ffffff"; c.fill(hat(p.type, p.rot)); c.strokeStyle = "#2f6fb8"; c.lineWidth = .08; c.setLineDash([.24, .14]); c.stroke(hat(p.type, p.rot)); c.setLineDash([]); c.beginPath(); c.moveTo(-1, -1); c.lineTo(5.5 * q + .6, -1); c.lineTo(5.5 * q - .8, 5); c.lineTo(-1, 5); c.clip(); H.forEach((a, i) => kare(p.type, M[i], a[0], a[1])); c.restore(); }
      else H.forEach((a, i) => kare(p.type, M[i], d.x + a[0], y + a[1]));
      if (p.cak) { c.save(); c.translate(d.x, y); const h = hat(p.type, p.rot); c.lineWidth = .34; c.strokeStyle = INK; c.stroke(h); c.lineWidth = .17; c.strokeStyle = Math.sin(t * 30) > 0 ? "#ffd02e" : "#ff3b3b"; c.stroke(h); c.restore(); }
      d.x = dx0; d.y = y; for (const tr of w.traps) if (tr.tp === p.id) tuzakCiz(c, w, tr, t, dt, d.x + H[tr.h][0], y + H[tr.h][1], (tr.dir + p.rot) & 3);   // inen taşa takılı tuzaklar
    });
    for (const id in R.tas) if (!w.pieces.some(p => p && p.id == id)) delete R.tas[id];
    // zaman alanının ortasındaki mayın: çevresindeki halka kalan süreyi gösterir
    for (const z of w.zones) { c.save(); c.globalAlpha = Math.min(1, z.t * 2); c.translate(...alanYeri(w, z)); c.fillStyle = "#ffffff"; c.strokeStyle = INK; c.lineWidth = .24; c.beginPath(); c.arc(0, 0, .5, 0, TAU); c.fill(); c.stroke(); c.lineWidth = .12; c.strokeStyle = "#38b6ea"; c.beginPath(); c.arc(0, 0, .5, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, z.t / C.MAYIN_SURE)); c.stroke(); simge(c, "mayin", .84); c.restore(); }
    // oklar
    for (const a of w.arrows) { const x = a.x + UTM.DX[a.dir] * C.OK_HIZ * alpha / 60, y = a.y + UTM.DY[a.dir] * C.OK_HIZ * alpha / 60; c.save(); c.translate(x, y); c.rotate(a.dir * Math.PI / 2); c.lineCap = "round"; c.strokeStyle = "rgba(56,182,234,.7)"; c.lineWidth = .06; c.beginPath(); c.moveTo(-.16, .8); c.lineTo(-.16, 1.35); c.moveTo(.16, .75); c.lineTo(.16, 1.5); c.stroke(); c.strokeStyle = INK; c.lineWidth = .19; c.beginPath(); c.moveTo(0, -.1); c.lineTo(0, .55); c.moveTo(-.13, .68); c.lineTo(0, .5); c.lineTo(.13, .68); c.stroke(); c.strokeStyle = KAR[w.players[a.o].ch % 12].r; c.lineWidth = .085; c.beginPath(); c.moveTo(0, -.1); c.lineTo(0, .55); c.stroke(); c.fillStyle = KREM; c.lineWidth = .07; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, -.36); c.lineTo(.17, .02); c.lineTo(-.17, .02); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    // bombalar
    for (const b of w.bombs) {
      const d = R.bom[b.id] = R.bom[b.id] || { x: b.x, y: b.y, a: 0 }, k = R.ist ? 1 - Math.exp(-dt * 22) : 1; d.a += (b.x - d.x) * 4; d.x += (b.x - d.x) * k; d.y += (b.y - d.y) * k; const son = b.f < 1, yan = Math.sin(t * (son ? 32 : 12)) > 0;
      c.save(); c.translate(d.x, d.y); c.globalAlpha = son ? .34 : .15; c.fillStyle = "#ff4b3e"; c.beginPath(); c.arc(0, 0, C.BOMBA_ALAN * (son ? 1 : .96 + Math.sin(t * 5) * .04), 0, TAU); c.fill(); c.globalAlpha = son ? 1 : .55; c.strokeStyle = "#d0213a"; c.lineWidth = .08; c.setLineDash([.26, .18]); c.lineDashOffset = t; c.stroke(); c.restore();
      c.save(); c.translate(d.x, d.y); c.rotate(d.a); const z = son && yan ? 1.05 : .88; simge(c, "bomba", z); c.restore();
    }
    for (const id in R.bom) if (!w.bombs.some(b => b.id == id)) delete R.bom[id];
    R.pat = R.pat.filter(p => (p.t += dt) < .34); for (const p of R.pat) { const q = p.t / .34, r = p.r * (.55 + q * .55); c.save(); c.translate(p.x, p.y); c.rotate(p.x); c.globalAlpha = Math.min(1, (1 - q) * 2.2); c.scale(r, r); c.fillStyle = p.col; c.strokeStyle = INK; c.lineWidth = .1; c.fill(PATLAK); c.stroke(PATLAK); c.scale(.62, .62); c.fillStyle = "#ffd02e"; c.fill(PATLAK); c.scale(.55, .55); c.fillStyle = "#ffffff"; c.fill(PATLAK); c.restore(); }
    // eşyalar: çıkartma gibi
    const ben = w.players[R.me];
    for (const it of w.items) { const ad = TUR[it.kind], yakin = ben && !ben.god && !ben.alive && ben.carry < 0 && Math.hypot(ben.x - it.x, ben.y - it.y) < C.ALMA_MENZIL; c.save(); c.translate(it.x, it.y + Math.sin(t * 2.4 + it.id) * .08); c.rotate(Math.sin(t * 1.7 + it.id * 2) * .1); c.fillStyle = "rgba(46,16,36,.28)"; c.beginPath(); c.arc(.08, .1, .62, 0, TAU); c.fill(); c.fillStyle = yakin ? "#ffd02e" : "#ffffff"; c.strokeStyle = INK; c.lineWidth = yakin ? .12 : .08; c.beginPath(); c.arc(0, 0, yakin ? .66 : .6, 0, TAU); c.fill(); c.stroke(); simge(c, ad, ad === "kalp" ? 1.12 + Math.sin(t * 6) * .08 : 1.06); c.restore(); }
    w.gods.forEach((_, g) => godCiz(c, w, g, t, dt));
    // karakterler: önce yaşayanlar, sonra hayaletler, en üstte kendin
    R.cenaze = R.cenaze.filter(o => (o.t += dt) < (o.ez ? .8 : 1)); for (const o of R.cenaze) { c.save(); c.globalAlpha = Math.min(1, (o.ez ? .8 : 1) * 3 - o.t * 3); if (o.ez) { c.translate(o.x, o.y); c.scale(1.45 * (o.yuz < 0 ? -1 : 1), .42); minyonCiz(c, o.ch, "ez"); } else { c.translate(o.x + o.vx * o.t, o.y - .5 - 9 * o.t + 13 * o.t * o.t); c.rotate(o.vx * o.t * 2.4); c.translate(0, .5); minyonCiz(c, o.ch, "uc"); } c.restore(); }
    const sira = w.players.filter(m => !m.god).sort((a, b) => (a.id === R.me) - (b.id === R.me) || b.alive - a.alive);
    for (const m of sira) oyuncu(c, w, m, alpha, dt, t, s);
    if (ben && !ben.god && !ben.alive) { const h = ben.aim || ben.tgt; if (h && ben.carry >= 0) hedefCiz(c, w, h, TUR[ben.carry], !!ben.aim, KAR[ben.ch % 12].r, t); }
    // parçacıklar
    R.parca = R.parca.filter(p => (p.om -= dt) > 0); c.strokeStyle = INK; for (const p of R.parca) { const q = p.om / p.o0; if (p.tip === "toz") { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .9; const r = p.r * (1.5 - q * .5); c.globalAlpha = Math.min(1, q * 1.8); c.fillStyle = p.col; c.lineWidth = .05; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); c.stroke(); } else { p.vy += 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, q * 1.6); c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); } } c.globalAlpha = 1;
    // ses yazıları
    R.yazi = R.yazi.filter(y => (y.t += dt) < 1.25);
    for (const y of R.yazi) { const k = y.t < .12 ? .5 + y.t / .12 * .75 : y.t < .2 ? 1.25 - (y.t - .12) / .08 * .25 : 1, b = Math.max(y.b, 13 * dpr / s) * k, yy = Math.max(1, y.y - y.t * .8), xx = sinir(y.x, 2 - C.KENAR + 1, w.W + C.KENAR - 3); c.globalAlpha = Math.min(1, (1.25 - y.t) * 4); if (y.pat) { c.save(); c.translate(xx, yy); c.rotate(y.don); c.scale(b * (.75 + y.s.length * .13), b * 1.15); c.fillStyle = y.pat; c.strokeStyle = INK; c.lineWidth = .1; c.fill(GENIS); c.stroke(GENIS); c.restore(); } metin(c, y.s, xx, yy, b, y.col, { don: y.don }); if (y.alt) metin(c, y.alt, xx, yy + b * .98, Math.max(b * .46, 12 * dpr / s), "#ffffff", { don: y.don }); } c.globalAlpha = 1;
    if (w.phase === "oyun" && w.sonSans > 0) {
      const hak = w.players.filter(m => m.canRevive), ad = hak.some(m => m.id === R.me) ? "SPACE İLE DİRİL!" : !hak.length ? "KALBİ KAP!" : hak.length === 1 ? buyuk(hak[0].name) + " DİRİLEBİLİR" : hak.length + " HAYALET DİRİLEBİLİR";
      c.save(); c.translate(w.W / 2, 4.1); c.rotate(-.05); const yr = w.W / 2 + 1.3; c.fillStyle = INK; c.fillRect(-yr, -1.45, yr * 2, 2.9); c.fillStyle = "#ff3b3b"; c.fillRect(-yr, -1.3, yr * 2, 2.6); c.fillStyle = "#c21f3a"; for (let i = -yr; i < yr; i += 1.1) { const u = i + (t * 1.6) % 1.1; c.beginPath(); c.moveTo(u, -1.3); c.lineTo(u + .5, -1.3); c.lineTo(u - .3, 1.3); c.lineTo(u - .8, 1.3); c.fill(); } metin(c, "SON ŞANS " + Math.ceil(w.sonSans), 0, -.42, 1.5, "#ffd02e", { en: w.W - .6, egik: -.14 }); metin(c, ad, 0, .78, .8, "#ffffff", { en: w.W - .6, egik: -.14 }); c.restore();
    }
    if (w.phase === "geri" && !R.vitrin) { const n = Math.ceil(w.geri), f = w.geri % 1, b = Math.min(w.W * .5, 5) * (1 + Math.max(0, f - .75) * 2); c.save(); c.translate(w.W / 2, w.H * .45); c.rotate(-.08); c.save(); c.scale(b * .92, b * .92); c.fillStyle = "#ff3b3b"; c.strokeStyle = INK; c.lineWidth = .06; c.fill(PATLAK); c.stroke(PATLAK); c.restore(); metin(c, String(n), 0, .1, b, "#ffd02e"); c.restore(); }
    if (R.kes && !R.kes.arkada) kesitCiz(c, dt, t, ax, ay, aw, ah, s);
  };

  function isit(w, n) { // maç başında bütün halleri önceden çiz ki oyun sırasında takılma olmasın
    if (!isinma) { isinma = []; for (const m of w.players) if (!m.god) for (const [h, k] of [["dur", 1], ["kos", 8], ["zip", 1], ["dus", 2], ["hay", 2], ["kirp", 1], ["duvar", 1], ["korku", 1], ["kac", 8], ["cak", 2], ["ikin", 1], ["tasi", 1], ["uc", 1], ["ez", 1], ["sersem", 1], ["bog", 2], ["hak", 2], ["sevin", 2]]) for (let f = 0; f < k; f++) isinma.push([m.ch, h, f]); isinma.reverse(); }
    for (; n > 0 && isinma.length; n--) minyonResmi(...isinma.pop());
  }

  // Yüz yakın planı: ekranı kesen eğik bant
  function yakin(ch, hal, n) { const a = "y" + ch + hal + (n | 0); let k = depo[a]; if (k) return k; k = depo[a] = tuval(n * 1.3, n); const c = k.getContext("2d"); c.translate(n * .65, n * 1.42); c.scale(n / 92, n / 92); Z.hal(c, ch, hal, 0, 12); return k; }
  function kesitCiz(c, dt, t, ax, ay, aw, ah, s) {
    const k = R.kes; k.t += dt; if (k.t >= k.sure) { R.kes = null; return; }
    const g = az ? 1 : 1 - Math.pow(1 - Math.min(1, k.t / .16), 3), son = Math.min(1, (k.sure - k.t) / .14), W = cv.width, h = Math.min(ah * .27, s * 5.4) * son, y = ay + ah * .4, eg = .085, bant = (b, f, x = 0) => { c.fillStyle = f; c.beginPath(); c.moveTo(-W * .6 + x, -b); c.lineTo(W * .6 + x, -b); c.lineTo(W * .6 + x, b); c.lineTo(-W * .6 + x, b); c.fill(); };
    c.save(); c.setTransform(1, 0, 0, 1, W / 2 - (1 - g) * W, y); c.rotate(-eg); bant(h * .62, "#ffffff"); bant(h * .57, INK); bant(h * .5, k.renk); c.beginPath(); c.rect(-W * .6, -h * .5, W * 1.2, h); c.clip();
    c.fillStyle = "rgba(255,255,255,.2)"; for (let i = 0; i < 16; i++) { const u = ((i * 397 + t * 2600) % (W * 1.3)) - W * .65, v = ((i * 53) % 100 / 100 - .5) * h; c.beginPath(); c.moveTo(u, v); c.lineTo(u + W * .2, v + h * .012); c.lineTo(u, v + h * .03); c.fill(); }
    const m = Math.min(W * .46, Math.max(W * .28, s * 9)), n = Math.ceil(Math.min(ah * .27, s * 5.4) * 1.08); c.drawImage(yakin(k.ch, k.hal, n), -m - n * .5 + g * n * .12, -n * .5); const x = -m + n * .82, en = Math.max(s * 5, m * 2 - n * .86); metin(c, k.yazi, x, -h * .1, h * .5, "#ffffff", { hiza: "left", egik: -.16, en }); if (k.alt) { c.font = `italic 700 ${Math.max(13 * dpr, h * .13)}px ${GOVDE}`; c.textAlign = "left"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = h * .035; c.strokeStyle = INK; c.strokeText(k.alt, x, h * .3, en); c.fillStyle = "#ffd02e"; c.fillText(k.alt, x, h * .3, en); } c.restore();
  }
  // Maç başı başlık kartı: bir an bütün ekranı kaplar
  function baslikKarti(c, w, t) {
    const W = cv.width, H = cv.height, y = C.GERI_SAYIM - w.geri, u = Math.min(1, y / .14), z = az ? 1 : 1.5 - u * .5 + Math.max(0, .1 - Math.abs(y - .18)) * .4, kay = az ? 0 : Math.max(0, .22 - Math.max(0, w.geri - 2.4)) / .22, benG = w.gods.includes(R.me), g0 = w.players[w.gods[0]], renk = Z.renk(g0.ch), b = Math.min(H * .3, W * .17);
    c.save(); c.setTransform(1, 0, 0, 1, kay * kay * W * 1.4, 0); c.fillStyle = "#ffd02e"; c.beginPath(); c.moveTo(-kay * W * .3, 0); c.lineTo(W * 1.1, 0); c.lineTo(W * 1.1, H); c.lineTo(-W * .1, H); c.fill();
    c.fillStyle = "#ffe57a"; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + .1; c.beginPath(); c.moveTo(W * .5, H * .5); c.lineTo(W * .5 + Math.cos(a) * W, H * .5 + Math.sin(a) * W); c.lineTo(W * .5 + Math.cos(a + .17) * W, H * .5 + Math.sin(a + .17) * W); c.fill(); }
    c.fillStyle = "#ff9420"; const a = Math.max(14, H / 46); c.globalAlpha = .6; for (let j = 0; j < H / a * 2; j++) for (let i = 0; i < W / a; i++) { const q = (j * a * .5 / H - .45) * .8; if (q > .03) { c.beginPath(); c.arc((i + j % 2 * .5) * a, j * a * .5, q * a, 0, TAU); c.fill(); } } c.globalAlpha = 1;
    c.translate(W / 2, H / 2); c.scale(z, z); c.rotate(-.07); c.fillStyle = INK; c.fillRect(-W, -b * .78, W * 2, b * 1.56); c.fillStyle = "#1c4fe0"; c.fillRect(-W, -b * .7, W * 2, b * 1.4); c.fillStyle = "#1740b8"; for (let i = -14; i < 14; i++) { c.beginPath(); c.moveTo(i * b * .5, -b * .7); c.lineTo(i * b * .5 + b * .2, -b * .7); c.lineTo(i * b * .5 - b * .25, b * .7); c.lineTo(i * b * .5 - b * .45, b * .7); c.fill(); }
    const kn = Math.ceil(b * 2.5), kr = depo["bk" + renk + kn] || (() => { const k = depo["bk" + renk + kn] = tuval(kn * .42, kn); UTM.kalemCiz(k, renk, "gul"); return k; })(), mn = Math.ceil(b * 1.9), mr = depo["bm" + g0.ch + mn] || (() => { const k = depo["bm" + g0.ch + mn] = tuval(mn * 1.18, mn); UTM.karakterCiz(k, g0.ch, false, "imza"); return k; })();
    c.save(); c.translate(W * .36, b * 1.0); c.rotate(.42); c.drawImage(kr, -kn * .21, -kn * .96); c.restore(); c.drawImage(mr, -W * .42, -mn * .62);
    metin(c, "TETRIS GOD", W * .0, -b * .92, b * .44, "#ffffff", { egik: -.16, en: W * .5 }); metin(c, buyuk(benG && w.gods.length < 2 ? "SENSİN!" : w.gods.map(i => i === R.me ? "SEN" : w.players[i].name).join(" ve ")), W * .0, 0, b, "#ffd02e", { egik: -.16, en: W * .46 });
    const rol = benG ? "HEPSİNİ EZ!" : R.me >= 0 ? "SEN MİNYONSUN: HAYATTA KAL!" : "İZLİYORSUN"; c.font = `${b * .28}px ${YAZI}`; const rw = Math.min(W * .56, c.measureText(rol).width + b * .5); c.save(); c.translate(0, b * .98); c.transform(1, 0, -.2, 1, 0, 0); c.fillStyle = INK; c.fillRect(-rw / 2, -b * .23, rw, b * .46); c.fillStyle = "#ffffff"; c.fillRect(-rw / 2 + b * .05, -b * .18, rw - b * .1, b * .36); c.fillStyle = "#e0213a"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(rol, 0, b * .02, rw - b * .3); c.restore(); c.restore();
  }

  function alanYeri(w, z) { const p = z.tp && w.pieces.find(q => q && q.id === z.tp), d = p && R.tas[p.id]; return d && d.y !== undefined ? [z.x + d.x - p.x, z.y + d.y - p.y] : [z.x, z.y]; }   // taşa takılıysa çizilen taşla aynı yerde
  function kart(c, zemin, renk) { c.fillStyle = INK; rr(c, -.49, -.49, .98, .98, .2); c.fill(); c.fillStyle = zemin; rr(c, -.4, -.4, .8, .8, .13); c.fill(); c.lineWidth = .085; c.strokeStyle = renk; rr(c, -.36, -.36, .72, .72, .1); c.stroke(); }
  function tuzakCiz(c, w, tr, t, dt, x, y, dir) {
    const sahip = w.players[tr.o], renk = KAR[sahip.ch % 12].r, kur = tr.age < C.KURULMA, sicak = tr.kind === "sicak" ? (tr.age > C.KURULMA + C.SICAK_UYARI ? 2 : tr.age > C.KURULMA ? 1 : 0) : 0, yan = Math.sin(t * 25) > 0;
    c.save(); c.translate(x + .5, y + .5);
    if (sicak === 2) { c.fillStyle = "#ff5a2a"; c.strokeStyle = INK; c.lineWidth = .05; c.save(); c.rotate(Math.floor(t * 9) * .4); c.scale(.86, .86); c.fill(PATLAK); c.stroke(PATLAK); c.restore(); if (Math.random() < .3) P(x + Math.random(), y, 0, -2, .5, .08, "#ffd02e"); }
    kart(c, tr.kind === "buz" ? "#d6f5ff" : sicak === 2 ? "#ffd02e" : sicak === 1 && yan ? "#ffb02e" : KREM, renk === "#ffffff" ? "#9aa6e0" : renk);
    if (tr.kind === "buz") { c.fillStyle = "#ffffff"; c.strokeStyle = INK; c.lineWidth = .05; c.beginPath(); c.moveTo(-.5, -.34); c.lineTo(-.5, -.5); c.lineTo(.5, -.5); c.lineTo(.5, -.32); c.quadraticCurveTo(.36, -.12, .24, -.34); c.quadraticCurveTo(.06, -.08, -.1, -.34); c.quadraticCurveTo(-.3, -.12, -.5, -.34); c.fill(); c.stroke(); }
    c.save(); if (kur || sicak === 0 && tr.kind === "sicak") c.globalAlpha = .5; if (UTM.TUZAK[tr.kind].yonlu) c.rotate(dir * Math.PI / 2);
    let u = 0; if (R.yum[tr.id] > 0) { const q = 1 - R.yum[tr.id] / .4; u = q < .25 ? q * 4 : 1 - (q - .25) / .75; R.yum[tr.id] -= dt; }
    if (u > 0) { const L = u * 1.25; c.lineJoin = "round"; for (const [col, lw] of [[INK, .2], ["#ffd02e", .1]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(0, 0); for (let i = 1; i <= 7; i++) c.lineTo(i % 2 ? .16 : -.16, -L * i / 7); c.stroke(); } c.translate(0, -L - .1); simge(c, "yumruk", 1.35); }
    else { if (tr.kind === "bomba") { c.fillStyle = INK; c.beginPath(); c.moveTo(0, -.56); c.lineTo(.15, -.36); c.lineTo(-.15, -.36); c.fill(); } simge(c, tr.kind, .78); }
    c.restore();
    if (kur) { c.lineWidth = .15; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, .28, 0, TAU); c.stroke(); c.lineWidth = .09; c.strokeStyle = "#ffd02e"; c.beginPath(); c.arc(0, 0, .28, -Math.PI / 2, -Math.PI / 2 + TAU * tr.age / C.KURULMA); c.stroke(); }
    c.drawImage(kafaResmi(sahip.ch), .14, .1, .42, .42); c.restore();   // kimin tuzağı
  }
  function hedefCiz(c, w, h, kind, kilit, renk, t) {
    const q = UTM.tuzakYeri(w, h); if (!q) return; const d = q.p && R.tas[q.p.id], yx = d ? d.x - q.p.x : 0, yy = d && d.y !== undefined ? d.y - q.p.y : 0;
    c.save(); c.translate(q.x + yx + .5, q.y + yy + .5); const b = .58 + (kilit ? 0 : Math.sin(t * 6) * .04); c.lineWidth = .2; c.strokeStyle = INK; rr(c, -b, -b, b * 2, b * 2, .16); c.stroke(); c.lineWidth = .1; c.strokeStyle = "#ffd02e"; c.setLineDash([.3, .16]); c.lineDashOffset = -t * .7; c.stroke(); c.setLineDash([]);
    if (kilit) kart(c, "rgba(255,250,240,.94)", renk === "#ffffff" ? "#9aa6e0" : renk);
    if (UTM.TUZAK[kind].yonlu) { c.rotate(q.dir * Math.PI / 2); if (kilit) simge(c, kind, .8); c.fillStyle = "#ffd02e"; c.strokeStyle = INK; c.lineWidth = .09; c.beginPath(); const u = -.78 - Math.abs(Math.sin(t * 6)) * .1; c.moveTo(0, u - .44); c.lineTo(.34, u); c.lineTo(-.34, u); c.closePath(); c.fill(); c.stroke(); }
    else if (kilit) simge(c, kind, .8);
    c.restore();
  }

  const tehlike = (w, m) => w.pieces.some(p => p && p.y < m.y && m.y - p.y < (p.cak ? 40 : 6) && UTM.HUCRE[p.type][p.rot].some(q => Math.abs(p.x + q[0] + .5 - m.x) < .8));
  function halSec(w, m, d, t, bog) {
    const iki = h => Math.floor(t * h + m.id) % 2;
    if (!m.alive) return m.carry >= 0 ? ["tasi", 0] : m.canRevive ? ["hak", iki(4)] : ["hay", iki(2.4)];
    if (m.launch > 0 || m.noctl || m.flying) return ["uc", 0]; if (m.stun > 0 || m.stunned) return ["sersem", 0]; if (w.phase === "son") return ["sevin", iki(5)];
    if (bog) return ["bog", iki(6)]; if (m.sui > 0 || m.kan > 0) return ["ikin", 0]; const korkak = tehlike(w, m);
    if (!m.ground) return m.wall && m.vy > -3 ? ["duvar", 0] : m.vy < -1 ? ["zip", 0] : [korkak || m.vy > 14 ? "cak" : "dus", iki(9)];
    if (Math.abs(m.vx) > 1) return [korkak ? "kac" : "kos", Math.floor((d.yol || 0) * 4.6) % 8];
    return korkak ? ["korku", 0] : [(t * .31 + m.ch * .37) % 1 > .965 ? "kirp" : "dur", 0];
  }
  function cubuk(c, q, col) { c.fillStyle = INK; rr(c, -.58, -1.28, 1.16, .28, .14); c.fill(); c.fillStyle = "#ffffff"; rr(c, -.51, -1.21, 1.02, .14, .07); c.fill(); c.fillStyle = col; rr(c, -.51, -1.21, 1.02 * Math.max(.06, q), .14, .07); c.fill(); }

  function oyuncu(c, w, m, alpha, dt, t, s) {
    const d = R.d[m.id] = R.d[m.id] || { x: m.x, y: m.y, ez: 0, cx: 0, cy: 0, canli: m.alive }, x0 = d.x;
    const yerel = !R.ist || m.id === R.me;
    if (yerel) { // tahminli ya da gerçek konum: iki adım arası + sıçrama yumuşatma
      const k = Math.exp(-dt * 22); d.cx *= k; d.cy *= k;
      const px = m.px === undefined ? m.x : m.px, py = m.py === undefined ? m.y : m.py; d.x = px + (m.x - px) * alpha + d.cx; d.y = py + (m.y - py) * alpha + d.cy;
    } else { // ağdan gelen: hızla ileri tahmin + yumuşatma
      const y = Math.min(.12, (m.yas = (m.yas || 0) + dt)), tx = m.x + m.vx * y, ty = m.y + (m.ground ? 0 : m.vy * y), k = 1 - Math.exp(-dt * 24);
      if (Math.hypot(tx - d.x, ty - d.y) > 3) { d.x = tx; d.y = ty; } else { d.x += (tx - d.x) * k; d.y += (ty - d.y) * k; }
    }
    d.yol = (d.yol || 0) + Math.min(.5, Math.abs(d.x - x0)); d.ez = Math.max(0, d.ez - dt * 6); d.boya = Math.max(0, (d.boya || 0) - dt);
    const renk = KAR[m.ch % 12].r, sui = m.alive && m.sui > 0, bog = m.alive && m.air < C.BOGULMA - .15, ben = R.me === m.id;
    if (m.alive && m.kan > 0) { // kurulan bloğun taslağı aşağıdan yukarı dolar
      const q = Math.min(1, m.kan / C.BLOK_SURE), cx = Math.floor(m.x), cy = Math.floor(m.y + HH - .05); c.save(); c.fillStyle = "#ffd02e"; c.globalAlpha = .8; c.fillRect(cx, cy + 1 - q, 1, q); c.globalAlpha = 1; c.lineWidth = .1; c.strokeStyle = INK; c.setLineDash([.22, .14]); c.strokeRect(cx + .05, cy + .05, .9, .9); c.restore();
    }
    c.save(); c.translate(d.x, d.y);
    if (!m.alive) { c.translate(0, Math.sin(t * 3 + m.id) * .06); if (m.canRevive) { c.save(); c.translate(0, -.1); c.rotate(t * .8); c.scale(.98 + Math.sin(t * 7) * .06, .98 + Math.sin(t * 7) * .06); c.globalAlpha = .85; c.fillStyle = "#ffd02e"; c.strokeStyle = INK; c.lineWidth = .07; c.fill(PATLAK); c.stroke(PATLAK); c.restore(); } }
    if (ben) { c.fillStyle = "rgba(255,208,46,.95)"; c.strokeStyle = INK; c.lineWidth = .06; c.beginPath(); c.ellipse(0, m.alive ? HH : .52, .6, .14, 0, 0, TAU); c.fill(); c.stroke(); }
    c.save(); c.translate(0, HH);
    if (m.alive) { const v = sinir(m.ground ? 0 : m.vy / 26, -1, 1), sq = d.ez * .28, nefes = m.ground && Math.abs(m.vx) < 1 ? Math.sin(t * 3.4 + m.id) * .02 : 0; c.scale(1 + sq - Math.abs(v) * .1 - nefes, 1 - sq + Math.abs(v) * .12 + nefes); if (sui || m.kan > 0) { const q = sui ? m.sui / C.INTIHAR : m.kan / C.BLOK_SURE * .4; c.translate((Math.random() - .5) * .14 * q, 0); if (sui) c.scale(1 + q * .3, 1 + q * .12); } }
    if (m.launch > 0 || m.noctl || m.flying) { c.translate(0, -.5); c.rotate(t * 14 % TAU); c.translate(0, .5); }
    c.scale(m.face < 0 ? -1 : 1, 1); if (!m.alive) c.globalAlpha = .93; const [hal, f] = halSec(w, m, d, t, bog); minyonCiz(c, m.ch, hal, f);
    if (d.boya > 0 && m.alive) { c.save(); c.beginPath(); c.rect(-1.3, -2, 2.6, 2.4 * d.boya / .45); c.clip(); minyonCiz(c, m.ch, "hak", 0); c.restore(); }   // dirilirken yukarıdan aşağı boyanır
    c.restore(); c.globalAlpha = 1;
    if (m.carry >= 0) { c.save(); c.translate(0, -.98); c.fillStyle = "#ffffff"; c.strokeStyle = INK; c.lineWidth = .06; c.beginPath(); c.arc(0, 0, .36, 0, TAU); c.fill(); c.stroke(); simge(c, TUR[m.carry], .64); c.restore(); }
    if (m.alive && (m.stun > 0 || m.stunned)) for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; c.save(); c.translate(Math.cos(a) * .42, -.72 + Math.sin(a) * .12); c.scale(.14, .14); c.fillStyle = "#ffd02e"; c.strokeStyle = INK; c.lineWidth = .3; c.fill(PATLAK); c.stroke(PATLAK); c.restore(); }
    if (bog) { const q = Math.max(0, m.air / C.BOGULMA); cubuk(c, q, q < .35 ? "#ff3b3b" : "#38b6ea"); if (Math.random() < dt * 6) P(d.x + .1, d.y - .3, 0, -2.4, .5, .07, "#8fdcf2", "toz"); }
    else if (m.alive && m.kan > 0) cubuk(c, Math.min(1, m.kan / C.BLOK_SURE), "#ffb02e");
    // isim ve intikam hedefi
    const b = Math.max(.46, 13 * dpr / s), ustY = bog || (m.alive && m.kan > 0) ? -1.42 : m.carry >= 0 ? -1.45 : -1.02; c.font = `italic 700 ${b}px ${GOVDE}`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; const ad = ben ? "SEN" : m.name, ny = ustY - (m.ch % 12 === 4 || m.ch % 12 === 1 || m.ch % 12 === 6 || m.ch % 12 === 10 ? .3 : 0) * (m.carry >= 0 ? 0 : 1);
    c.lineWidth = b * .34; c.strokeStyle = INK; c.strokeText(ad, 0, ny); c.fillStyle = ben ? "#ffd02e" : "#ffffff"; c.fillText(ad, 0, ny); void renk;
    const bk = w.players[R.me];
    if (bk && !bk.god && bk.killedBy === m.id && m.alive) { const q = .82 + Math.sin(t * 8) * .05; for (const [col, lw] of [[INK, .2], ["#ff3b3b", .1]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(0, -.05, q, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.moveTo(Math.cos(a) * q * .75, -.05 + Math.sin(a) * q * .75); c.lineTo(Math.cos(a) * q * 1.3, -.05 + Math.sin(a) * q * 1.3); } c.stroke(); } }
    c.restore();
  }
})();
