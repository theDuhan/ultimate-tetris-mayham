/* Çizim: tapınak kuyusu, taşlar, minyonlar, hayaletler, tuzaklar ve efektler. */
(function () {
  "use strict";
  const C = UTM.CFG, TUR = UTM.TUR, HH = UTM.HH, TAU = Math.PI * 2;
  const INK = "#14211f";
  // 12 karakter: her birinin rengi ve silueti farklı, hayalet hali aynı silueti korur
  const KAR = UTM.KARAKTER = [
    { ad: "Kedi", r: "#ff4a3d" }, { ad: "Antenli", r: "#21c7e8" }, { ad: "Boynuz", r: "#ffd21f" }, { ad: "Horoz", r: "#ffffff" },
    { ad: "Tavşan", r: "#ff62b8" }, { ad: "Üçgöz", r: "#7be02b" }, { ad: "Filiz", r: "#ff9420" }, { ad: "Pervane", r: "#3a74ff" },
    { ad: "Gagalı", r: "#a063ff" }, { ad: "Dikenli", r: "#12a86b" }, { ad: "Fiyonk", r: "#ffb3a0" }, { ad: "Mantar", r: "#5a5e78" }
  ];
  const TAS = { 1: "#5b9096", 2: "#cc9a3b", 3: "#935f83", 4: "#7c8f41", 5: "#b9533d", 6: "#4d6d95", 7: "#bd763a", 8: "#c98f4e" };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const az = matchMedia("(prefers-reduced-motion:reduce)").matches;

  // ---------- Karakterler ----------
  // Merkez (0,0), 1 birim = 1 kare. o: {hay, yuz, kos, t, stun, bog, sui, ez}
  function karakter(c, ch, o) {
    const k = KAR[ch % 12], hay = o.hay, renk = hay ? mix(k.r, "#ffffff", 0.35) : k.r, koyu = mix(k.r, INK, 0.38), t = o.t || 0;
    c.save(); c.lineJoin = c.lineCap = "round"; c.lineWidth = 0.065; c.strokeStyle = INK;
    if (hay) { c.globalAlpha *= 0.86; c.strokeStyle = mix(k.r, INK, 0.6); }
    c.scale(o.yuz < 0 ? -1 : 1, 1);
    const f = (fn, col) => { c.beginPath(); fn(); c.fillStyle = col || renk; c.fill(); c.stroke(); };
    // arkadaki parçalar
    const s = Math.sin(t * 9) * 0.03;
    switch (ch % 12) {
      case 0: f(() => { c.moveTo(-.3, -.22); c.lineTo(-.29, -.6 + s); c.lineTo(-.04, -.38); }); f(() => { c.moveTo(.3, -.22); c.lineTo(.29, -.6 + s); c.lineTo(.04, -.38); }); break;
      case 1: c.beginPath(); c.moveTo(0, -.36); c.quadraticCurveTo(.02, -.5, .1 + s, -.6); c.stroke(); f(() => c.arc(.12 + s, -.64, .085, 0, TAU), "#ffd21f"); break;
      case 2: f(() => { c.moveTo(-.12, -.36); c.quadraticCurveTo(-.4, -.4, -.4, -.66); c.quadraticCurveTo(-.24, -.5, -.02, -.4); }, "#fff3d6"); f(() => { c.moveTo(.12, -.36); c.quadraticCurveTo(.4, -.4, .4, -.66); c.quadraticCurveTo(.24, -.5, .02, -.4); }, "#fff3d6"); break;
      case 3: f(() => { c.moveTo(-.2, -.34); c.arc(-.13, -.47, .1, 2.6, 5.6); c.arc(.03, -.54, .11, 3.4, 5.9); c.arc(.18, -.44, .09, 4, 7.4); }, "#ff4a3d"); break;
      case 4: f(() => c.ellipse(-.14, -.58, .085, .24, -.12 + s, 0, TAU)); f(() => c.ellipse(.13, -.58, .085, .24, .16 - s, 0, TAU)); break;
      case 5: f(() => { c.arc(-.36, -.02, .1, 0, TAU); }); f(() => { c.arc(.36, -.02, .1, 0, TAU); }); break;
      case 6: c.beginPath(); c.moveTo(0, -.36); c.lineTo(0, -.52); c.stroke(); f(() => c.ellipse(-.13, -.6, .15, .075, .45 + s * 3, 0, TAU), "#62c22e"); f(() => c.ellipse(.13, -.6, .15, .075, -.45 - s * 3, 0, TAU), "#62c22e"); break;
      case 7: c.beginPath(); c.moveTo(0, -.4); c.lineTo(0, -.54); c.stroke(); f(() => c.ellipse(0, -.57, .32 * Math.abs(Math.cos(t * (hay ? 7 : 16))) + .05, .055, 0, 0, TAU), "#ffd21f"); break;
      case 9: for (let i = 0; i < 5; i++) { const a = -2.75 + i * .59; f(() => { c.moveTo(Math.cos(a - .2) * .34, Math.sin(a - .2) * .38); c.lineTo(Math.cos(a) * .55, Math.sin(a) * .6); c.lineTo(Math.cos(a + .2) * .34, Math.sin(a + .2) * .38); }, koyu); } break;
    }
    // ayaklar
    if (!hay) { const a = o.kos ? Math.sin(t * 22) * .1 : 0; f(() => c.ellipse(-.14 + a, .39, .11, .055, 0, 0, TAU), koyu); f(() => c.ellipse(.14 - a, .39, .11, .055, 0, 0, TAU), koyu); }
    // gövde
    if (hay) f(() => { c.moveTo(-.33, .05); c.bezierCurveTo(-.35, -.55, .35, -.55, .33, .05); c.lineTo(.33, .38); for (let i = 0; i < 4; i++) { const x = .33 - i * .165; c.quadraticCurveTo(x - .04, .25 + Math.sin(t * 6 + i) * .05, x - .0825, .33); c.quadraticCurveTo(x - .125, .46, x - .165, .36); } c.closePath(); });
    else f(() => c.roundRect(-.33, -.4, .66, .79, ch % 3 === 1 ? [.33, .33, .2, .2] : ch % 3 === 2 ? .2 : .27));
    c.save(); c.clip(); c.fillStyle = "#ffffff"; c.globalAlpha *= .28; c.beginPath(); c.ellipse(-.12, -.28, .2, .1, -.4, 0, TAU); c.fill(); c.restore();
    if (ch % 12 === 11) f(() => { c.moveTo(-.44, -.2); c.bezierCurveTo(-.42, -.74, .42, -.74, .44, -.2); c.closePath(); }, "#e8482f");
    if (ch % 12 === 11) { c.fillStyle = "#fff"; for (const [x, y, r] of [[-.2, -.36, .07], [.05, -.47, .06], [.24, -.32, .06]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
    if (ch % 12 === 10) { f(() => { c.moveTo(.1, -.4); c.lineTo(-.13, -.54); c.lineTo(-.13, -.26); c.closePath(); }, "#e8325a"); f(() => { c.moveTo(.1, -.4); c.lineTo(.33, -.54); c.lineTo(.33, -.26); c.closePath(); }, "#e8325a"); f(() => c.arc(.1, -.4, .06, 0, TAU), "#ffd21f"); }
    // yüz
    const goz = (x, y, r) => {
      if (o.stun) { c.beginPath(); c.moveTo(x - r * .7, y - r * .7); c.lineTo(x + r * .7, y + r * .7); c.moveTo(x + r * .7, y - r * .7); c.lineTo(x - r * .7, y + r * .7); c.stroke(); return; }
      if (o.sui) { c.beginPath(); c.moveTo(x - r, y - r * .5); c.lineTo(x + r * .6, y); c.lineTo(x - r, y + r * .5); c.stroke(); return; }
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.lineWidth = .045; c.stroke();
      const kirp = (t * .31 + ch * .37) % 1 > .965; c.fillStyle = INK; c.beginPath(); if (kirp) c.rect(x - r, y - .015, r * 2, .04); else c.arc(x + r * .3, y + (o.bak || 0) * r * .4, r * .52, 0, TAU); c.fill(); c.lineWidth = .065;
    };
    const ey = ch % 12 === 11 ? -.05 : -.1;
    if (ch % 12 === 1) goz(.05, ey, .17); else if (ch % 12 === 5) { goz(-.13, ey, .1); goz(.09, ey - .1, .1); goz(.24, ey + .06, .09); } else { goz(-.06, ey, .115); goz(.18, ey, .115); }
    if (ch % 12 === 8) f(() => { c.moveTo(.12, .02); c.lineTo(.46, .1); c.lineTo(.12, .19); c.closePath(); }, "#ffb01f");
    else { c.beginPath(); if (o.bog) { c.ellipse(.07, .17, .06, .08, 0, 0, TAU); c.fillStyle = INK; c.fill(); } else if (o.sui) { c.moveTo(-.05, .17); for (let i = 1; i < 5; i++) c.lineTo(-.05 + i * .06, .17 + (i % 2 ? -.04 : .04)); c.stroke(); } else if (hay) { c.ellipse(.07, .13, .05, .07, 0, 0, TAU); c.fillStyle = mix(k.r, INK, .6); c.fill(); } else { c.arc(.07, .08, .1, .3, 2.6); c.stroke(); } }
    c.restore();
  }
  UTM.karakterCiz = function (cv, ch, hay) { const c = cv.getContext("2d"), n = cv.width; c.clearRect(0, 0, n, n); c.save(); c.translate(n / 2, n * .6); c.scale(n * .72, n * .72); karakter(c, ch, { hay, yuz: 1, t: 1 }); c.restore(); };

  // ---------- Tuzak simgeleri (merkez 0,0; yukarı bakar) ----------
  function simge(c, kind, t, durum) {
    c.lineJoin = c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = .06;
    if (kind === "arbalet") {
      c.fillStyle = "#8a5a33"; rr(c, -.07, -.2, .14, .55, .05); c.fill(); c.stroke();
      c.lineWidth = .1; c.beginPath(); c.moveTo(-.34, .06); c.quadraticCurveTo(0, -.34, .34, .06); c.stroke(); c.strokeStyle = "#e9e2d0"; c.lineWidth = .05; c.stroke();
      c.strokeStyle = INK; c.lineWidth = .03; c.beginPath(); c.moveTo(-.34, .06); c.lineTo(0, .16); c.lineTo(.34, .06); c.stroke();
      c.fillStyle = "#dfe7ea"; c.lineWidth = .045; c.beginPath(); c.moveTo(0, -.46); c.lineTo(.09, -.28); c.lineTo(-.09, -.28); c.closePath(); c.fill(); c.stroke();
    } else if (kind === "yumruk") {
      const u = durum || 0; // 0..1 uzama
      if (u > 0) { c.strokeStyle = INK; c.lineWidth = .13; for (let q = 0; q < 2; q++) { c.beginPath(); c.moveTo(0, .1); const n = 7, L = u * 1.25; for (let i = 1; i <= n; i++) c.lineTo((i % 2 ? .15 : -.15), .1 - L * i / n); c.stroke(); c.strokeStyle = "#ffd21f"; c.lineWidth = .07; } }
      c.save(); c.translate(0, -u * 1.25); c.strokeStyle = INK; c.lineWidth = .06;
      c.fillStyle = "#3a74ff"; rr(c, -.15, .1, .3, .16, .05); c.fill(); c.stroke();
      c.fillStyle = "#f0302b"; c.beginPath(); c.moveTo(-.2, .12); c.bezierCurveTo(-.36, -.1, -.3, -.42, .02, -.4); c.bezierCurveTo(.34, -.4, .34, -.02, .2, .12); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(-.22, -.08, .09, .14, .3, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(.1, -.26, .08, .05, .5, 0, TAU); c.fill(); c.restore();
    } else if (kind === "sicak") {
      const h = durum === 2 ? 1 : durum === 1 ? (Math.sin(t * 25) > 0 ? .7 : .2) : .25;
      c.fillStyle = mix("#6b2418", "#ff5a1f", h); c.beginPath(); c.moveTo(0, -.42); c.bezierCurveTo(.08, -.2, .32, -.12, .3, .14); c.bezierCurveTo(.28, .4, -.28, .4, -.3, .14); c.bezierCurveTo(-.32, 0, -.18, -.08, -.16, -.24); c.bezierCurveTo(-.06, -.16, -.02, -.24, 0, -.42); c.fill(); c.stroke();
      c.fillStyle = mix("#a8522d", "#ffd63d", h); c.beginPath(); c.moveTo(.02, -.08); c.bezierCurveTo(.16, .04, .16, .28, 0, .28); c.bezierCurveTo(-.16, .28, -.14, .08, .02, -.08); c.fill();
    } else if (kind === "buz") {
      c.strokeStyle = "#2f86b8"; c.lineWidth = .13; const kol = () => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(Math.cos(a) * .34, Math.sin(a) * .34); c.lineTo(-Math.cos(a) * .34, -Math.sin(a) * .34); c.stroke(); } }; kol(); c.strokeStyle = "#f2fdff"; c.lineWidth = .065; kol();
    } else if (kind === "kalp") {
      const k = 1 + Math.sin(t * 6) * .07; c.save(); c.scale(k, k); c.fillStyle = "#ff3b5c"; c.beginPath(); c.moveTo(0, .36); c.bezierCurveTo(-.62, -.06, -.4, -.46, -.16, -.38); c.quadraticCurveTo(-.04, -.34, 0, -.2); c.quadraticCurveTo(.04, -.34, .16, -.38); c.bezierCurveTo(.4, -.46, .62, -.06, 0, .36); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(-.19, -.18, .08, .05, -.7, 0, TAU); c.fill(); c.restore();
    } else if (kind === "bomba") {
      c.fillStyle = INK; c.beginPath(); c.arc(0, -.24, .19, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.arc(-.07, -.31, .05, 0, TAU); c.fill();
      c.fillStyle = "#4f8f5b"; c.beginPath(); c.moveTo(-.27, -.2); c.lineTo(.27, -.2); c.lineTo(.21, .24); c.lineTo(-.21, .24); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#ffc93c"; rr(c, -.31, -.24, .62, .13, .05); c.fill(); c.stroke(); c.fillStyle = "#8a5a33"; rr(c, -.3, .2, .6, .16, .05); c.fill(); c.stroke();
    } else {
      c.fillStyle = "#e9e2d0"; c.beginPath(); c.arc(0, .02, .33, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = "#f0302b"; c.beginPath(); c.arc(0, -.36, .08, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = .06; c.beginPath(); c.moveTo(0, .02); c.lineTo(Math.cos(t * 1.4) * .2, .02 + Math.sin(t * 1.4) * .2); c.moveTo(0, .02); c.lineTo(Math.cos(t * .3) * .13, .02 + Math.sin(t * .3) * .13); c.stroke();
    }
  }
  UTM.simgeCiz = (cv, kind) => { const c = cv.getContext("2d"), n = cv.width; c.clearRect(0, 0, n, n); c.save(); c.translate(n / 2, n / 2); c.scale(n * .9, n * .9); simge(c, kind, 1, kind === "sicak" ? 2 : 0); c.restore(); };

  // ---------- Taş ----------
  function tasSprite(type, s) {
    const cv = document.createElement("canvas"), n = Math.max(4, Math.ceil(s)); cv.width = cv.height = n; const c = cv.getContext("2d"), r = TAS[type]; c.scale(n, n);
    c.fillStyle = mix(r, INK, .45); c.fillRect(0, 0, 1, 1);
    c.fillStyle = r; rr(c, .035, .035, .93, .9, .1); c.fill();
    c.fillStyle = mix(r, "#ffffff", .32); rr(c, .035, .035, .93, .12, [.1, .1, 0, 0]); c.fill();
    c.fillStyle = mix(r, INK, .22); rr(c, .035, .82, .93, .12, [0, 0, .1, .1]); c.fill();
    c.strokeStyle = mix(r, INK, .3); c.lineWidth = .06; c.lineCap = "round"; c.beginPath();
    const g = { 1: () => { c.moveTo(.5, .3); c.lineTo(.5, .7); c.moveTo(.32, .3); c.lineTo(.32, .7); c.moveTo(.68, .3); c.lineTo(.68, .7); }, 2: () => c.rect(.3, .3, .4, .4), 3: () => { c.moveTo(.3, .34); c.lineTo(.7, .34); c.moveTo(.5, .34); c.lineTo(.5, .7); }, 4: () => { c.moveTo(.7, .32); c.quadraticCurveTo(.3, .3, .5, .5); c.quadraticCurveTo(.7, .7, .3, .68); }, 5: () => { c.moveTo(.3, .32); c.lineTo(.7, .32); c.lineTo(.3, .68); c.lineTo(.7, .68); }, 6: () => { c.arc(.5, .5, .2, 0, TAU); c.moveTo(.54, .5); c.arc(.5, .5, .04, 0, TAU); }, 8: () => { c.rect(.16, .2, .68, .62); c.moveTo(.16, .2); c.lineTo(.84, .82); c.moveTo(.84, .2); c.lineTo(.16, .82); }, 7: () => { c.moveTo(.3, .68); c.lineTo(.3, .5); c.lineTo(.5, .5); c.lineTo(.5, .32); c.lineTo(.7, .32); } }; g[type](); c.stroke();
    return cv;
  }

  // ---------- Sahne ----------
  const R = UTM.Cizim = { w: null, me: -1, ist: false, parca: [], yazi: [], yum: {}, pat: [], bom: {}, salla: 0, d: {}, tas: {}, bak: [], alan: { x: 0, y: 0, w: 1, h: 1 } };
  let cv, ctx, dpr = 1, arka = null, arkaKey = "", sprite = {}, spriteS = 0;
  const UST = 3.1, ALT = .7;
  R.kur = canvas => { cv = canvas; ctx = cv.getContext("2d"); };
  R.sifirla = () => { R.parca = []; R.yazi = []; R.yum = {}; R.pat = []; R.bom = {}; R.d = {}; R.tas = {}; R.bak = []; R.salla = 0; };
  R.boyut = () => { dpr = Math.min(2, devicePixelRatio || 1); const b = cv.getBoundingClientRect(), W = Math.max(1, Math.round(b.width * dpr)), H = Math.max(1, Math.round(b.height * dpr)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; arkaKey = ""; } };

  function arkaplan(w, s, ox, oy) {
    const key = [cv.width, cv.height, w.W, w.H, s.toFixed(2), ox | 0, oy | 0].join(); if (key === arkaKey) return; arkaKey = key;
    arka = arka || document.createElement("canvas"); arka.width = cv.width; arka.height = cv.height; const c = arka.getContext("2d"), W = cv.width, H = cv.height;
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0c4650"); g.addColorStop(1, "#2f9a92"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // güneş halesi
    const cx = ox + w.W * s / 2, cy = oy - s * .5; for (const [r, a] of [[17, .1], [12.5, .13], [8.5, .2]]) { c.fillStyle = `rgba(255,214,120,${a})`; c.beginPath(); c.arc(cx, cy, r * s, 0, TAU); c.fill(); }
    // bulutlar
    const bul = (x, y, k, a) => { c.fillStyle = `rgba(214,244,232,${a})`; c.beginPath(); c.ellipse(x, y, 3.2 * k, .62 * k, 0, 0, TAU); c.ellipse(x - k, y - .45 * k, 1.2 * k, .8 * k, 0, 0, TAU); c.ellipse(x + .7 * k, y - .55 * k, 1.5 * k, .95 * k, 0, 0, TAU); c.fill(); };
    bul(W * .1, H * .22, s * 1.4, .16); bul(W * .93, H * .14, s * 1.7, .15); bul(W * .86, H * .46, s, .1); bul(W * .03, H * .55, s * 1.1, .1);
    // basamaklı tapınaklar
    const tap = (x, w0, h0, col, col2) => { const n = 6; for (let i = 0; i < n; i++) { const ww = w0 * (1 - i / n * .8), y = H - h0 * (i + 1) / n; c.fillStyle = col; c.fillRect(x - ww / 2, y, ww, h0 / n + 1); c.fillStyle = col2; c.fillRect(x - ww / 2, y, ww, h0 / n * .16); } c.fillStyle = col2; c.fillRect(x - w0 * .045, H - h0, w0 * .09, h0); };
    tap(W * .02, H * .75, H * .46, "#1d6f70", "#278483"); tap(W * .98, H * .8, H * .5, "#1d6f70", "#278483"); tap(W * .17, H * .5, H * .24, "#145559", "#1c6869"); tap(W * .84, H * .46, H * .2, "#145559", "#1c6869");
    // tuzak alanları
    const K = C.KENAR; c.save(); c.translate(ox, oy); c.scale(s, s);
    for (const x of [-K, w.W]) { c.fillStyle = "rgba(6,38,46,.62)"; rr(c, x + .12, 0, K - .24, w.H, .5); c.fill(); c.setLineDash([.28, .3]); c.lineWidth = .06; c.strokeStyle = "rgba(255,226,160,.35)"; rr(c, x + .35, .25, K - .7, w.H - .5, .35); c.stroke(); c.setLineDash([]); }
    // kuyu
    c.fillStyle = "#072a30"; rr(c, -.45, -.2, w.W + .9, w.H + .75, .35); c.fill();
    c.fillStyle = "#c79a55"; rr(c, -.3, w.H, w.W + .6, .4, .1); c.fill(); c.fillStyle = "#e6bf78"; c.fillRect(-.3, w.H, w.W + .6, .12);
    for (const x of [-.3, w.W]) { c.fillStyle = "#c79a55"; c.fillRect(x, 0, .3, w.H); c.fillStyle = "#a97d3d"; for (let y = 1; y < w.H; y += 2) c.fillRect(x, y, .3, .07); }
    g = c.createLinearGradient(0, 0, 0, w.H); g.addColorStop(0, "#fbeecb"); g.addColorStop(1, "#efd49a"); c.fillStyle = g; c.fillRect(0, 0, w.W, w.H);
    c.fillStyle = "rgba(20,60,60,.1)"; c.fillRect(0, 0, w.W, 2);
    c.fillStyle = "rgba(130,85,25,.09)"; for (let x = 1; x < w.W; x++) c.fillRect(x - .02, 2, .04, w.H - 2); for (let y = 2; y < w.H; y++) c.fillRect(0, y - .02, w.W, .04);
    c.restore();
  }

  function godYuz(c, w, g, t, dt) {
    const p = w.pieces[g], god = w.players[w.gods[g]], cx = w.W * (g + .5) / w.gods.length, r = KAR[god.ch % 12].r;
    const b = R.bak[g] = R.bak[g] || { x: 0, y: 1, a: 0 }, tx = p ? Math.max(-1, Math.min(1, (p.x + 1.5 - cx) / 5)) : 0, ty = p ? Math.min(1, p.y / 8 + .25) : .3, k = 1 - Math.exp(-dt * 9);
    b.x += (tx - b.x) * k; b.y += (ty - b.y) * k; b.a += ((p && p.soft ? 1 : 0) - b.a) * k; b.gul = Math.max(0, (b.gul || 0) - dt);
    c.save(); c.translate(cx, -1.12 + Math.sin(t * 1.6 + g) * .05); { const k = Math.min(1, w.W / w.gods.length / 6); c.translate(0, 1.1); c.scale(k, k); c.translate(0, -1.1); }   // dar şeritte yüz küçülür c.lineWidth = .1; c.strokeStyle = INK; c.lineJoin = "round";
    // ışın tacı
    for (let i = -4; i <= 4; i++) { const a = -Math.PI / 2 + i * .27; c.fillStyle = i % 2 ? r : "#ffc93c"; c.beginPath(); c.moveTo(Math.cos(a - .1) * 1.7, Math.sin(a - .1) * 1.1); c.lineTo(Math.cos(a) * 2.75, Math.sin(a) * 1.85); c.lineTo(Math.cos(a + .1) * 1.7, Math.sin(a + .1) * 1.1); c.closePath(); c.fill(); c.stroke(); }
    // kulaklıklar
    for (const s of [-1, 1]) { c.fillStyle = r; rr(c, s * 2.05 - .32, -.35, .64, 1.1, .2); c.fill(); c.stroke(); c.fillStyle = "#ffc93c"; c.beginPath(); c.arc(s * 2.05, .2, .2, 0, TAU); c.fill(); c.stroke(); }
    // yüz
    c.fillStyle = "#c79a55"; c.beginPath(); c.moveTo(-1.9, -.75); c.quadraticCurveTo(0, -1.35, 1.9, -.75); c.lineTo(1.7, .85); c.quadraticCurveTo(0, 1.35, -1.7, .85); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = "#e6bf78"; c.fillRect(-2, -1.4, 4, .75); c.fillStyle = "rgba(70,35,10,.2)"; c.fillRect(-2, .55, 4, 1); c.restore();
    for (const s of [-1, 1]) {
      c.fillStyle = "#fff8e6"; c.beginPath(); c.ellipse(s * .82, -.1, .5, .42, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = r; c.beginPath(); c.arc(s * .82 + b.x * .22, -.1 + b.y * .2 - .05, .23, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(s * .82 + b.x * .24, -.1 + b.y * .22 - .05, .12, 0, TAU); c.fill();
      c.fillStyle = "#7d5524"; c.beginPath(); const kas = .12 + b.a * .22; c.moveTo(s * .2, -.42 + kas); c.lineTo(s * 1.45, -.72 - b.a * .06); c.lineTo(s * 1.4, -.46 - b.a * .06); c.lineTo(s * .24, -.2 + kas); c.closePath(); c.fill(); c.stroke();
    }
    const ag = b.gul > 0 ? .34 : p ? .1 : .2; c.fillStyle = "#4a1712"; c.beginPath(); c.ellipse(0, .68, .62, ag, 0, 0, TAU); c.fill(); c.stroke(); if (ag > .15) { c.fillStyle = "#fff8e6"; for (const x of [-.3, -.02, .26]) c.fillRect(x - .08, .68 - ag * .8, .18, .13); }
    c.restore();
  }

  // ---------- Efektler ----------
  const P = (x, y, vx, vy, om, r, col, tip) => { if (R.parca.length < 500) R.parca.push({ x, y, vx, vy, om, o0: om, r, col, tip }); };
  const sac = (x, y, n, col, v, r = .1, om = .6) => { if (az) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.35 + Math.random() * .65); P(x, y, Math.cos(a) * q, Math.sin(a) * q - v * .3, om * (.6 + Math.random() * .6), r * (.6 + Math.random() * .8), col); } };
  const yaz = (x, y, s, col, b = .62) => R.yazi.push({ x, y, s, col, b, t: 0 });
  R.olay = function (e) {
    const w = R.w, m = e.p !== undefined && w.players[e.p], renk = m ? KAR[m.ch % 12].r : "#fff";
    switch (e.k) {
      case "otur": for (const c of UTM.HUCRE[e.c][e.r]) sac(e.x + c[0] + .5, e.y + c[1] + .95, 2, "#d9b06a", 3, .09, .4); R.salla = Math.max(R.salla, .1); break;
      case "satir": for (const j of e.r) for (let x = 0; x < w.W; x++) sac(x + .5, j + .5, 2, x % 2 ? "#fff3c4" : "#ffc93c", 6, .12, .7); R.salla = Math.max(R.salla, .22); yaz(w.W / 2, e.r[0], e.r.length > 1 ? e.r.length + " SATIR!" : "SATIR!", "#ffc93c", .9); break;
      case "olum": sac(e.x, e.y, 22, renk, 8, .15, .8); sac(e.x, e.y, 8, "#fff", 5, .09, .5); R.salla = Math.max(R.salla, .35);
        if (e.g >= 0) { const b = R.bak[w.gods.indexOf(e.g)]; if (b) b.gul = 1; }
        yaz(e.x, e.y - .7, { ezilme: "EZİLDİ!", bogulma: "BOĞULDU!", intihar: "PATLADI!", ok: "VURULDU!", sicak: "YANDI!", bomba: "HAVAYA UÇTU!" }[e.c] || "ÖLDÜ!", renk, .6); break;
      case "puan": yaz(m.x, m.y - .8, "+" + e.n, renk, .8); break;
      case "revenge": yaz(m.x, m.y - 1.7, "REVENGE!", "#ff4a3d", 1); break;
      case "asist": yaz(m.x, m.y - .8, "asist +" + e.n, renk, .6); break;
      case "hak": sac(m.x, m.y, 14, "#fff3a8", 5, .1, .9); break;
      case "diril": for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; P(e.x, e.y, Math.cos(a) * 6, Math.sin(a) * 6, .5, .13, i % 2 ? renk : "#fff"); } break;
      case "zip": if (m) for (let i = 0; i < 4; i++) P(m.x + (Math.random() - .5) * .5, m.y + HH, (Math.random() - .5) * 3, -Math.random(), .3, .09, "#d9b06a"); break;
      case "duvar": if (m) for (let i = 0; i < 6; i++) P(m.x + e.s * .35, m.y + (Math.random() - .3) * .6, -e.s * Math.random() * 3, Math.random() * 2 - 1, .35, .1, "#fff3c4"); break;
      case "kon": if (m) { const d = R.d[m.id]; if (d) d.ez = 1; for (const s of [-1, 1]) P(m.x + s * .2, m.y + HH, s * 2.5, -.5, .3, .09, "#d9b06a"); } break;
      case "blok": sac(e.x + .5, e.y + .8, 9, "#e6bf78", 4, .1, .45); { const d = R.d[e.p]; if (d) d.ez = .8; } break;
      case "yumruk": R.yum[e.t] = .4; R.salla = Math.max(R.salla, .18); break;
      case "at": sac(e.x + .5, e.y + .5, 5, "#c9c4b8", 2.5, .1, .4); break;
      case "patla": sac(e.x, e.y, 26, "#ffb52e", 11, .17, .6); sac(e.x, e.y, 14, "#5a5148", 5, .2, .9); R.pat.push({ x: e.x, y: e.y, t: 0 }); R.salla = Math.max(R.salla, .4); break;
      case "carp": sac(e.x, e.y, 7, "#f2ead6", 4, .07, .35); break;
      case "koy": sac(e.x + .5, e.y + .5, 8, renk, 4, .09, .4); break;
      case "sondu": sac(e.x + .5, e.y + .2, 8, "#8d8a83", 2, .13, .8); break;
      case "mayin": for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; P(e.x, e.y, Math.cos(a) * 9, Math.sin(a) * 9, .4, .14, "#8fd6ff"); } R.salla = Math.max(R.salla, .3); break;
    }
  };

  // ---------- Kare ----------
  R.ciz = function (alpha, dt, t) {
    const w = R.w; if (!w || !cv.width) return; dt = Math.min(dt, .05);
    const c = ctx, A = R.alan, ax = A.x * dpr, ay = A.y * dpr, aw = A.w * dpr, ah = A.h * dpr;
    const s = Math.min(aw / (w.W + 2 * C.KENAR), ah / (w.H + UST + ALT)), ox = Math.round(ax + (aw - w.W * s) / 2), oy = Math.round(ay + (ah - (w.H + UST + ALT) * s) / 2 + UST * s);
    if (!isFinite(s) || s < 1) return;
    if (Math.abs(spriteS - s) > .01) { spriteS = s; sprite = {}; for (const k in TAS) sprite[k] = tasSprite(k, s); }
    arkaplan(w, s, ox, oy); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(arka, 0, 0);
    R.salla = az ? 0 : Math.max(0, R.salla - dt * 1.2); const sh = R.salla * s * .5;
    c.setTransform(s, 0, 0, s, ox + (Math.random() - .5) * sh, oy + (Math.random() - .5) * sh);
    const seviye = Math.floor(w.time / C.HIZLANMA_ARALIK), hiddet = Math.min(.3, seviye * .035); if (hiddet && w.phase !== "geri") { c.fillStyle = `rgba(255,85,40,${hiddet})`; c.fillRect(0, 0, w.W, w.H); }
    const px = 1 / s, img = (type, x, y) => c.drawImage(sprite[type], x, y, 1 + px * .6, 1 + px * .6);

    // zaman alanları
    for (const z of w.zones) { const q = Math.min(1, z.t * 2), r = C.MAYIN_YARICAP; c.save(); c.globalAlpha = q; c.fillStyle = "rgba(64,150,215,.3)"; rr(c, z.x - r, z.y - r, r * 2, r * 2, .5); c.fill(); c.lineWidth = .1; c.strokeStyle = "#2a7fc4"; c.setLineDash([.4, .25]); c.lineDashOffset = -t * .4; c.stroke(); c.setLineDash([]); c.restore(); }
    // iniş gölgesi
    w.pieces.forEach((p, g) => {
      if (!p) return; let y = Math.ceil(p.y - 1e-4), k = 0; while (k++ < 30 && UTM.fits(w, p, p.x, y + 1, p.rot, true)) y++;
      const col = KAR[w.players[p.god].ch % 12].r;
      c.lineWidth = .07; c.strokeStyle = INK; c.fillStyle = mix(col, "#fbeecb", .45); c.globalAlpha = .5; for (const q of UTM.HUCRE[p.type][p.rot]) { c.fillRect(p.x + q[0] + .06, y + q[1] + .06, .88, .88); c.setLineDash([.16, .14]); c.strokeRect(p.x + q[0] + .06, y + q[1] + .06, .88, .88); } c.setLineDash([]); c.globalAlpha = 1;
    });
    // ızgara
    const sil = w.clear ? w.clear.rows : [], yan = Math.sin(t * 40) > 0;
    for (let j = 0; j < w.H; j++) { const y = j - w.off[j]; for (let x = 0; x < w.W; x++) { const v = w.grid[j * w.W + x]; if (v) img(v, x, y); } if (sil.includes(j)) { c.fillStyle = yan ? "rgba(255,255,255,.85)" : "rgba(255,201,60,.6)"; c.fillRect(0, y, w.W, 1); } }
    // tuzaklar
    for (const tr of w.traps) tuzakCiz(c, w, tr, t, dt);
    // taşlar
    w.pieces.forEach(p => {
      if (!p) return; const d = R.tas[p.id] = R.tas[p.id] || { x: p.x, py: p.y }; d.x += (p.x - d.x) * (1 - Math.exp(-dt * 38)); if (Math.abs(d.x - p.x) > 3) d.x = p.x;
      const y = p.py !== undefined && Math.abs(p.y - p.py) < .6 ? p.py + (p.y - p.py) * alpha : p.y;
      if (p.soft && !az) { c.fillStyle = "rgba(255,255,255,.35)"; for (const q of UTM.HUCRE[p.type][p.rot]) if (!UTM.HUCRE[p.type][p.rot].some(z => z[0] === q[0] && z[1] < q[1])) for (let i = 0; i < 3; i++) c.fillRect(d.x + q[0] + .18 + i * .28, y + q[1] - .5 - ((t * 5 + i * .37) % 1) * .8, .07, .5); }
      for (const q of UTM.HUCRE[p.type][p.rot]) img(p.type, d.x + q[0], y + q[1]);
    });
    for (const id in R.tas) if (!w.pieces.some(p => p && p.id == id)) delete R.tas[id];
    // oklar
    for (const a of w.arrows) { const x = a.x + UTM.DX[a.dir] * C.OK_HIZ * alpha / 60, y = a.y + UTM.DY[a.dir] * C.OK_HIZ * alpha / 60; c.save(); c.translate(x, y); c.rotate(a.dir * Math.PI / 2); c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = .13; c.beginPath(); c.moveTo(0, -.1); c.lineTo(0, .5); c.stroke(); c.strokeStyle = KAR[w.players[a.o].ch % 12].r; c.lineWidth = .07; c.stroke(); c.fillStyle = "#eef4f5"; c.lineWidth = .04; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, -.28); c.lineTo(.12, 0); c.lineTo(-.12, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    // bombalar
    for (const b of w.bombs) {
      const d = R.bom[b.id] = R.bom[b.id] || { x: b.x, y: b.y, a: 0 }, k = R.ist ? 1 - Math.exp(-dt * 22) : 1; d.a += (b.x - d.x) * 4; d.x += (b.x - d.x) * k; d.y += (b.y - d.y) * k;
      const son = b.f < 1, yan = Math.sin(t * (son ? 32 : 12)) > 0, renk = KAR[w.players[b.o].ch % 12].r;
      c.save(); c.translate(d.x, d.y); c.globalAlpha = son ? .32 : .14; c.fillStyle = "#ff5a36"; c.beginPath(); c.arc(0, 0, C.BOMBA_ALAN * (son ? 1 : .96 + Math.sin(t * 5) * .04), 0, TAU); c.fill(); c.globalAlpha = son ? .9 : .45; c.strokeStyle = "#d8361a"; c.lineWidth = .07; c.setLineDash([.22, .18]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      c.fillStyle = son && yan ? "#ff5a36" : INK; c.strokeStyle = renk; c.lineWidth = .08; c.beginPath(); c.arc(0, 0, .27, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(-.09, -.1, .06, 0, TAU); c.fill();
      c.strokeStyle = "#8a5a33"; c.beginPath(); c.moveTo(.12, -.22); c.quadraticCurveTo(.2, -.42, .32, -.38); c.stroke(); c.fillStyle = yan ? "#ffe14a" : "#ff7a2a"; c.beginPath(); c.arc(.33, -.39, .09, 0, TAU); c.fill(); c.restore();
    }
    for (const id in R.bom) if (!w.bombs.some(b => b.id == id)) delete R.bom[id];
    R.pat = R.pat.filter(p => (p.t += dt) < .35); for (const p of R.pat) { const q = p.t / .35; c.globalAlpha = 1 - q; c.fillStyle = q < .3 ? "#fff6d0" : "#ff8a2e"; c.beginPath(); c.arc(p.x, p.y, C.BOMBA_ALAN * (.5 + q * .55), 0, TAU); c.fill(); } c.globalAlpha = 1;
    // GOD yüzleri
    w.gods.forEach((_, g) => godYuz(c, w, g, t, dt));
    // eşyalar
    const ben = w.players[R.me];
    for (const it of w.items) { c.save(); c.translate(it.x, it.y + Math.sin(t * 2.4 + it.id) * .08); const yakin = ben && !ben.god && !ben.alive && ben.carry < 0 && Math.hypot(ben.x - it.x, ben.y - it.y) < C.ALMA_MENZIL; c.fillStyle = "#fbeecb"; c.strokeStyle = yakin ? "#ffffff" : INK; c.lineWidth = yakin ? .13 : .07; c.beginPath(); c.arc(0, 0, .58, 0, TAU); c.fill(); c.stroke(); c.scale(.95, .95); simge(c, TUR[it.kind], t, 0); c.restore(); }
    // karakterler: önce yaşayanlar, sonra hayaletler, en üstte kendin
    const sira = w.players.filter(m => !m.god).sort((a, b) => (a.id === R.me) - (b.id === R.me) || b.alive - a.alive);
    for (const m of sira) oyuncu(c, w, m, alpha, dt, t, s);
    // hedef bloğu
    if (ben && !ben.god && !ben.alive) { const h = ben.aim || ben.tgt; if (h && ben.carry >= 0) hedefCiz(c, w, h, TUR[ben.carry], !!ben.aim, KAR[ben.ch % 12].r, t); }
    // parçacıklar
    R.parca = R.parca.filter(p => (p.om -= dt) > 0); for (const p of R.parca) { p.vy += 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, p.om / p.o0 * 1.6); c.fillStyle = p.col; c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } c.globalAlpha = 1;
    // yazılar
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    R.yazi = R.yazi.filter(y => (y.t += dt) < 1.3); for (const y of R.yazi) { const k = Math.min(1, y.t * 8), b = Math.max(y.b, 13 * dpr / s); c.globalAlpha = Math.min(1, (1.3 - y.t) * 3); c.font = `${b * k}px Bungee, Impact, sans-serif`; c.strokeStyle = INK; c.lineWidth = b * .24; const yy = Math.max(1, y.y - y.t * 1.1), xx = Math.max(1.5 - C.KENAR + 1, Math.min(w.W + C.KENAR - 2.5, y.x)); c.strokeText(y.s, xx, yy); c.fillStyle = y.col; c.fillText(y.s, xx, yy); } c.globalAlpha = 1;
    if (w.phase === "oyun" && w.sonSans > 0) {
      const hak = w.players.filter(m => m.canRevive), ad = hak.some(m => m.id === R.me) ? "SPACE İLE DİRİL!" : !hak.length ? "KALBİ KAP!" : hak.length === 1 ? hak[0].name.toLocaleUpperCase("tr") + " DİRİLEBİLİR" : hak.length + " HAYALET DİRİLEBİLİR";
      [["SON ŞANS " + Math.ceil(w.sonSans), 1.5, "#ff5a36", 3.4], [ad, .95, "#fbeecb", 4.8]].forEach(([m, b0, col, yy]) => { c.font = `${b0}px Bungee, Impact, sans-serif`; const b = Math.min(b0, b0 * (w.W - 1) / c.measureText(m).width); c.font = `${b}px Bungee, Impact, sans-serif`; c.strokeStyle = INK; c.lineWidth = b * .26; c.strokeText(m, w.W / 2, yy); c.fillStyle = col; c.fillText(m, w.W / 2, yy); });
    }
    if (w.phase === "geri") { const n = Math.ceil(w.geri), f = w.geri % 1; c.font = `${3.6 + f * 1.4}px Bungee, Impact, sans-serif`; c.strokeStyle = INK; c.lineWidth = .7; c.strokeText(n, w.W / 2, w.H * .42); c.fillStyle = "#ffc93c"; c.fillText(n, w.W / 2, w.H * .42);
      if (R.me >= 0 || !R.vitrin) { const ben = w.gods.includes(R.me), ad = ben ? "SENSİN!" : w.gods.map(i => w.players[i].name).join(" ve ").toLocaleUpperCase("tr"); [["TETRIS GOD", .95, "#fbeecb"], [ad, 1.5, ben ? "#ff5a36" : KAR[w.players[w.gods[0]].ch % 12].r]].forEach(([m, b, col], i) => { c.font = `${b}px Bungee, Impact, sans-serif`; b = Math.min(b, b * (w.W - 1) / c.measureText(m).width); c.font = `${b}px Bungee, Impact, sans-serif`; c.lineWidth = b * .28; c.strokeText(m, w.W / 2, w.H * .62 + i * 1.5); c.fillStyle = col; c.fillText(m, w.W / 2, w.H * .62 + i * 1.5); }); } }
  };

  function tuzakCiz(c, w, tr, t, dt) {
    const y = tr.cy - w.off[tr.cy], sahip = w.players[tr.o], renk = KAR[sahip.ch % 12].r, kur = tr.age < C.KURULMA;
    c.save(); c.translate(tr.cx + .5, y + .5);
    const sicak = tr.kind === "sicak" ? (tr.age > C.KURULMA + C.SICAK_UYARI ? 2 : tr.age > C.KURULMA ? 1 : 0) : 0;
    c.fillStyle = tr.kind === "buz" ? "#bfeaff" : sicak === 2 ? "#ff7a2a" : sicak === 1 ? (Math.sin(t * 25) > 0 ? "#ffb35c" : "#5c3a30") : "#3b4a4a"; rr(c, -.47, -.47, .94, .94, .12); c.fill();
    if (sicak === 2) { c.fillStyle = "rgba(255,120,30,.35)"; rr(c, -.62, -.62, 1.24, 1.24, .25); c.fill(); if (Math.random() < .3) P(tr.cx + Math.random(), y, 0, -2, .5, .08, "#ffb52e"); }
    if (tr.kind === "buz") { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-.47, -.47); c.lineTo(.47, -.47); c.lineTo(.47, -.2); c.quadraticCurveTo(.3, -.05, .2, -.25); c.quadraticCurveTo(0, 0, -.12, -.24); c.quadraticCurveTo(-.3, -.08, -.47, -.26); c.closePath(); c.fill(); }
    c.save(); if (kur) c.globalAlpha = .45; if (UTM.TUZAK[tr.kind].yonlu) c.rotate(tr.dir * Math.PI / 2);
    let u = 0; if (R.yum[tr.id] > 0) { const q = 1 - R.yum[tr.id] / .4; u = q < .25 ? q * 4 : 1 - (q - .25) / .75; R.yum[tr.id] -= dt; }
    if (tr.kind !== "buz") c.scale(.88, .88); simge(c, tr.kind, t, tr.kind === "sicak" ? sicak : u); c.restore();
    c.lineWidth = .11; c.strokeStyle = INK; rr(c, -.47, -.47, .94, .94, .12); c.stroke(); c.lineWidth = .075; c.strokeStyle = renk; c.stroke();
    if (kur) { c.lineWidth = .12; c.strokeStyle = "#fff"; c.beginPath(); c.arc(0, 0, .3, -Math.PI / 2, -Math.PI / 2 + TAU * tr.age / C.KURULMA); c.stroke(); }
    c.translate(.36, .32); c.scale(.42, .42); karakter(c, sahip.ch, { yuz: 1, t: 1 }); c.restore();   // kimin tuzağı
  }
  function hedefCiz(c, w, h, kind, kilit, renk, t) {
    c.save(); c.translate(h.cx + .5, h.cy + .5); c.lineWidth = .12; c.strokeStyle = "#fff"; const b = .56 + (kilit ? 0 : Math.sin(t * 6) * .04); rr(c, -b, -b, b * 2, b * 2, .16); c.stroke(); c.lineWidth = .06; c.strokeStyle = renk; c.stroke();
    if (kilit) { c.fillStyle = "rgba(251,238,203,.85)"; rr(c, -.45, -.45, .9, .9, .1); c.fill(); }
    if (UTM.TUZAK[kind].yonlu) { c.rotate(h.dir * Math.PI / 2); if (kilit) { c.save(); c.scale(.85, .85); simge(c, kind, t, 0); c.restore(); } c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = .07; c.beginPath(); const q = -.75 - Math.abs(Math.sin(t * 6)) * .1; c.moveTo(0, q - .4); c.lineTo(.3, q); c.lineTo(-.3, q); c.closePath(); c.fill(); c.stroke(); }
    else if (kilit) simge(c, kind, t, 0);
    c.restore();
  }

  function oyuncu(c, w, m, alpha, dt, t, s) {
    const d = R.d[m.id] = R.d[m.id] || { x: m.x, y: m.y, ez: 0, cx: 0, cy: 0, canli: m.alive };
    const yerel = !R.ist || m.id === R.me;
    if (yerel) { // tahminli ya da gerçek konum: iki adım arası + sıçrama yumuşatma
      const k = Math.exp(-dt * 22); d.cx *= k; d.cy *= k;
      const px = m.px === undefined ? m.x : m.px, py = m.py === undefined ? m.y : m.py; d.x = px + (m.x - px) * alpha + d.cx; d.y = py + (m.y - py) * alpha + d.cy;
    } else { // ağdan gelen: hızla ileri tahmin + yumuşatma
      const y = Math.min(.12, (m.yas = (m.yas || 0) + dt)), tx = m.x + m.vx * y, ty = m.y + (m.ground ? 0 : m.vy * y), k = 1 - Math.exp(-dt * 24);
      if (Math.hypot(tx - d.x, ty - d.y) > 3) { d.x = tx; d.y = ty; } else { d.x += (tx - d.x) * k; d.y += (ty - d.y) * k; }
    }
    d.ez = Math.max(0, d.ez - dt * 6);
    const renk = KAR[m.ch % 12].r, stun = m.alive && (m.stun > 0 || m.stunned), sui = m.alive && m.sui > 0, bog = m.alive && m.air < C.BOGULMA - .15;
    if (m.alive && m.kan > 0) { // kurulan bloğun taslağı aşağıdan yukarı dolar
      const q = Math.min(1, m.kan / C.BLOK_SURE), cx = Math.floor(m.x), cy = Math.floor(m.y + HH - .05); c.save(); c.globalAlpha = .75; c.fillStyle = "#c98f4e"; c.fillRect(cx, cy + 1 - q, 1, q); c.globalAlpha = 1; c.lineWidth = .08; c.strokeStyle = INK; c.setLineDash([.2, .14]); c.strokeRect(cx + .04, cy + .04, .92, .92); c.restore();
    }
    c.save(); c.translate(d.x, d.y);
    if (!m.alive) { c.translate(0, Math.sin(t * 3 + m.id) * .06); if (m.canRevive) { c.save(); c.globalAlpha = .5 + Math.sin(t * 7) * .25; c.fillStyle = "#fff3a8"; c.beginPath(); c.arc(0, 0, .72 + Math.sin(t * 7) * .06, 0, TAU); c.fill(); c.restore(); } }
    if (m.id === R.me) { c.strokeStyle = "#fff"; c.lineWidth = .06; c.globalAlpha = .9; c.beginPath(); c.ellipse(0, m.alive ? HH - .02 : .5, .5, .13, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    c.save();
    if (m.alive) { const v = Math.max(-1, Math.min(1, m.ground ? 0 : m.vy / 26)), sq = d.ez * .28; c.translate(0, HH); c.scale(1 + sq - Math.abs(v) * .12, 1 - sq + Math.abs(v) * .16); c.translate(0, -HH); if (sui) { const q = m.sui / C.INTIHAR; c.translate((Math.random() - .5) * .12 * q, 0); c.scale(1 + q * .3, 1 + q * .12); } }
    if (m.launch > 0 || m.noctl || m.flying) c.rotate(t * 14 % TAU);
    karakter(c, m.ch, { hay: !m.alive, yuz: m.face, kos: m.alive && m.ground && Math.abs(m.vx) > 1, t: t + m.id, stun, sui, bog });
    c.restore();
    if (m.carry >= 0) { c.save(); c.translate(0, -.78); c.scale(.62, .62); c.fillStyle = "#fbeecb"; c.strokeStyle = INK; c.lineWidth = .08; c.beginPath(); c.arc(0, 0, .56, 0, TAU); c.fill(); c.stroke(); simge(c, TUR[m.carry], t, 0); c.restore(); }
    if (!m.alive && m.canRevive) { c.save(); c.translate(.5, -.42); c.scale(.55, .55); simge(c, "kalp", t + m.id, 0); c.restore(); }   // dirilme hakkı işareti
    if (stun) for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; c.fillStyle = "#ffd21f"; c.beginPath(); c.arc(Math.cos(a) * .36, -.58 + Math.sin(a) * .1, .07, 0, TAU); c.fill(); }
    if (bog) { const q = Math.max(0, m.air / C.BOGULMA); c.fillStyle = INK; rr(c, -.52, -.98, 1.04, .24, .12); c.fill(); c.fillStyle = q < .35 ? "#ff4a3d" : "#4cc4f0"; rr(c, -.46, -.93, .92 * q, .14, .07); c.fill(); if (Math.random() < dt * 6) P(d.x + .1, d.y - .3, 0, -2.4, .5, .06, "#bfeaff"); }
    if (m.alive && m.kan > 0 && !bog) { const q = Math.min(1, m.kan / C.BLOK_SURE); c.fillStyle = INK; rr(c, -.52, -.98, 1.04, .24, .12); c.fill(); c.fillStyle = "#ffc93c"; rr(c, -.46, -.93, .92 * q, .14, .07); c.fill(); }
    // isim ve intikam hedefi
    const ben = w.players[R.me], ustY = (bog || (m.alive && m.kan > 0) ? -1.2 : m.carry >= 0 ? -1.35 : -.95);
    const b = Math.max(.4, 11 * dpr / s); c.font = `700 ${b}px Rubik, sans-serif`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = b * .3; c.strokeStyle = m.id === R.me ? INK : "rgba(20,33,31,.8)"; const ad = m.id === R.me ? "SEN" : m.name; c.strokeText(ad, 0, ustY); c.fillStyle = m.id === R.me ? "#fff" : mix(renk, "#ffffff", .35); c.fillText(ad, 0, ustY);
    if (ben && !ben.god && ben.killedBy === m.id && m.alive) { c.strokeStyle = "#ff2f1f"; c.lineWidth = .09; const q = .68 + Math.sin(t * 8) * .05; c.beginPath(); c.arc(0, 0, q, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.moveTo(Math.cos(a) * q * .75, Math.sin(a) * q * .75); c.lineTo(Math.cos(a) * q * 1.3, Math.sin(a) * q * 1.3); } c.stroke(); }
    c.restore();
  }
  UTM.tasCiz = (cv, type) => { const c = cv.getContext("2d"), n = cv.height; c.clearRect(0, 0, cv.width, n); if (!type) return; const cs = UTM.HUCRE[type][0], xs = cs.map(q => q[0]), ys = cs.map(q => q[1]), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1, k = Math.min(cv.width / 4.2, n / 2.2), sp = tasSprite(type, k); for (const q of cs) c.drawImage(sp, (cv.width - w * k) / 2 + (q[0] - Math.min(...xs)) * k, (n - h * k) / 2 + (q[1] - Math.min(...ys)) * k, k, k); };
})();
