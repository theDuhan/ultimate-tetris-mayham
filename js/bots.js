/* Botlar: boş koltukları doldurur. İnsanlarla aynı tuşlara basarlar, hile yapmazlar. */
(function () {
  "use strict";
  const C = UTM.CFG, K = UTM.TUS, TUR = UTM.TUR, HW = UTM.HW, HH = UTM.HH;
  const KARAR = 5;   // GOD botu taş yere bu kadar kare kala planını kilitler; küçültürsen bot zorlaşır
  const CIK = Math.floor(C.ZIPLAMA);   // zıplayınca çıkılabilen basamak
  const dolu = (w, x, y) => x < 0 || x >= w.W || y >= w.H || (y >= 0 && w.grid[y * w.W + x] > 0);
  const yuzey = (w, x) => { for (let y = 0; y < w.H; y++) if (w.grid[y * w.W + x]) return y; return w.H; };

  // ---------- Tetris GOD ----------
  function godPlan(w, p, b) {
    const W = w.W, H = w.H, ms = w.players.filter(m => m.alive), hs = []; for (let x = 0; x < W; x++) hs[x] = yuzey(w, x);
    let best = null; const y0 = Math.ceil(p.y);
    const lanes = w.gods.length > 1 ? w.gods.indexOf(p.god) : -1;
    for (let r = 0; r < (p.type === 2 ? 1 : 4); r++) for (let x = -2; x < W; x++) {
      if (!UTM.fits(w, p, x, y0, r, true)) continue;
      let y = y0; while (UTM.fits(w, p, x, y + 1, r, true)) y++;
      const cs = UTM.HUCRE[p.type][r].map(c => [x + c[0], y + c[1]]);
      let s = 0, holes = 0, lines = 0;
      for (const [cx, cy] of cs) {
        s -= (H - cy) * 0.35;
        for (let k = cy + 1; k < H && !w.grid[k * W + cx] && !cs.some(c => c[0] === cx && c[1] === k); k++) holes++;
      }
      for (const j of new Set(cs.map(c => c[1]))) { let n = 0; for (let i = 0; i < W; i++) if (w.grid[j * W + i] || cs.some(c => c[0] === i && c[1] === j)) n++; if (n === W) lines++; else s += n / W * 0.8; }
      s += lines * 4 - holes * 1.3;
      const kat = Math.min(...hs) < 7 ? 0.35 : 1;                   // yığın yükselince avı bırak, satır temizle
      for (const m of ms) {
        const mx = Math.floor(m.x), my = Math.floor(m.y);
        if (cs.some(c => c[0] === mx) && cs.every(c => c[1] <= my + 1)) {
          const alt = Math.max(...cs.filter(c => c[0] === mx).map(c => c[1]));
          if (alt >= my - 1) s += 5.5 * kat;                         // tam tepesine
          else if (hs[mx] > my) s += 1.5 * kat;
        }
        if (holes && Math.abs(mx - x - 1) < 3 && my > y) s += 1.2 * kat;     // üstünü kapatma
      }
      if (lanes >= 0) s -= Math.abs(x + 1 - W * (lanes + 0.5) / w.gods.length) * 0.12;
      s -= Math.abs(x - p.x) * 0.05; s += w.rnd() * 0.8;
      if (!best || s > best.s) best = { s, x, r };
    }
    b.plan = best;
  }
  function godBot(w, i, b, dt) {
    const p = w.pieces[w.gods.indexOf(i)]; if (!p) { b.pid = 0; return 0; }
    if (b.pid !== p.id) { b.pid = p.id; b.re = 0; b.cd = 0.25; b.cak = w.rnd() < 0.35 ? 2 + w.rnd() * 6 : 0; }
    // İnsan gibi davransın: taş inişe yaklaşınca hedef değiştirmeyi bırakır
    let kalan = 0; { let y = Math.ceil(p.y); while (UTM.fits(w, p, p.x, y + 1, p.rot, true)) y++; kalan = y - p.y; }
    if ((b.re -= dt) <= 0 && (kalan > KARAR || !b.plan)) { b.re = 1; godPlan(w, p, b); }
    if (p.cak) return 0;
    let mk = 0; if (!b.plan) return K.ASAGI;
    const hizali = p.x === b.plan.x && p.rot === b.plan.r;
    if ((b.cd -= dt) <= 0 && kalan > KARAR - 2) {
      b.cd = 0.13;
      if (p.rot !== b.plan.r) mk |= (b.plan.r - p.rot + 4) % 4 === 3 ? K.G_TERS : K.G_DON;
      else if (p.x < b.plan.x) mk |= K.G_SAG; else if (p.x > b.plan.x) mk |= K.G_SOL;
    }
    if (kalan > KARAR - 2 && Math.abs(b.plan.x - p.x) > 2) mk |= b.plan.x > p.x ? K.SAG : K.SOL;   // uzaksa basılı tut, yaklaşınca bırak
    if (hizali && b.cak && p.y > b.cak && kalan > KARAR) return K.G_CAK;   // bazı taşları çakar
    if (hizali || (p.y < 3 && w.time > 4)) mk |= K.ASAGI;
    return mk;
  }

  // ---------- Minyon ----------
  function cikis(w, sx, sy) { // üstü kapalıysa gökyüzüne giden yolun ilk yönü
    const W = w.W, from = new Int32Array(W * w.H).fill(-1), q = [sy * W + sx]; from[q[0]] = q[0];
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % W, y = (i / W) | 0; let acik = true;
      for (let k = y; k >= 0; k--) if (w.grid[k * W + x]) { acik = false; break; }
      if (acik) { let a = i, yol = [i]; while (from[a] !== a) { a = from[a]; yol.push(a); } return yol.reverse().slice(0, 4).map(v => [v % W, (v / W) | 0]); }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) { const a = x + dx, c = y + dy, k = c * W + a; if (!dolu(w, a, c) && c >= 0 && from[k] < 0) { from[k] = i; q.push(k); } }
    }
    return null;
  }
  function minyonBot(w, m, b, dt) {
    if ((b.t = (b.t || 0) - dt) <= 0) {
      b.t = 0.1 + w.rnd() * 0.06;
      const mx = Math.max(0, Math.min(w.W - 1, Math.floor(m.x))), my = Math.max(0, Math.min(w.H - 1, Math.floor(m.y)));
      b.tirman = b.kur = false; b.hx = m.x;
      let ustu = false; for (let k = my - 1; k >= 0; k--) if (w.grid[k * w.W + mx]) { ustu = true; break; }
      const yol = ustu ? cikis(w, mx, my) : null;
      if (yol && yol.length > 1) { const s = yol[yol.length - 1]; b.hx = s[0] + 0.5; b.zip = yol.some(a => a[1] < my); }
      else {
        const hs = []; for (let x = 0; x < w.W; x++) hs[x] = yuzey(w, x);
        let best = null;
        const tara = (x, cost, yon) => {
          let s = -cost * 0.3;
          for (const p of w.pieces) if (p) {
            const xs = UTM.HUCRE[p.type][p.rot].map(c => p.x + c[0]), l = Math.min(...xs), r = Math.max(...xs) + 1, alt = p.y + 2;
            const cx = x + 0.5, uz = cx < l ? l - cx : cx > r ? cx - r : 0;
            if (alt > hs[x] + 0.5) continue;
            const yakin = p.cak ? 1.3 : Math.max(0.2, 1 - (hs[x] - alt) / 12);   // çakılan taştan hemen kaç
            s -= Math.max(0, 9 - uz * 2.6) * yakin;                    // taşın altı ve yakını
            // alçalan taşın altından karşıya geçme
            if (yon && hs[mx] - alt < 3.5 && ((m.x < l && cx > r) || (m.x > r && cx < l) || (uz === 0 && (m.x < l || m.x > r)))) s -= 7;
          }
          const sol = Math.min(...hs.slice(Math.max(0, x - 3), x).concat(x < 1 ? [-9] : [])), sag = Math.min(...hs.slice(x + 1, x + 4).concat(x > w.W - 2 ? [-9] : []));
          const cukur = Math.min(sol < 0 ? 0 : hs[x] - sol, sag < 0 ? 0 : hs[x] - sag);
          if (cukur > 0) s -= cukur * 1.5;                             // iki yanı yüksek yerde kapanma riski
          if (x > 0 && x < w.W - 1 && hs[x] - Math.max(hs[x - 1], hs[x + 1]) > 1) s -= 3;
          s -= hs[x] * 0.35;                                           // yüksek yer iyidir
          for (const z of w.traps) {
            const q = UTM.tuzakYeri(w, z); if (!q) continue;
            const t = { kind: z.kind, dir: q.dir, cx: q.x, cy: q.y }, d = Math.abs(t.cx - x) + Math.abs(t.cy - hs[x]);
            if (t.kind === "sicak" && d < 2) s -= 9;
            else if (t.kind === "arbalet" && ((t.dir === 1 && x > t.cx) || (t.dir === 3 && x < t.cx)) && Math.abs(t.cy - hs[x] + 1) < 1) s -= 2.5;
            else if (t.kind === "arbalet" && !(t.dir & 1) && t.cx === x) s -= 3;
            else if (t.kind === "yumruk" && d < 3) s -= 1.5;
          }
          for (const q of w.bombs) { const d = Math.hypot(q.x - x - 0.5, q.y - hs[x] + 0.5); if (d < C.BOMBA_ALAN + 1) s -= 6; }
          for (const o of w.players) if (o.alive && o !== m && Math.abs(o.x - x - 0.5) < 1.5) s -= 1.4;   // dağıl
          s -= Math.abs(x - b.tercih) * 0.14;
          if (x === b.sonx) s += 1.6;                                  // kararsızlığı önle
          if (!best || s > best.s) best = { s, x };
        };
        if (b.tercih === undefined || w.rnd() < 0.02) b.tercih = w.rnd() * w.W;
        tara(mx, 0, 0);
        for (const d of [1, -1]) { let h = hs[mx]; for (let x = mx + d, c = 1; x >= 0 && x < w.W && c < 10; x += d, c++) { if (h - hs[x] > CIK) break; h = hs[x]; tara(x, c, d); } }
        b.sonx = best.x;
        b.hx = best.x + 0.5;
        // Çukurdaysa ya da canı inşaat çekiyorsa ve üstünde taş yoksa blok koyup yükselir
        if (b.usta === undefined) b.usta = w.rnd() < 0.25;
        const tehlike = w.pieces.some(p => p && p.x - 2 < mx + 1 && p.x + 6 > mx && hs[mx] - p.y < 13);
        const kenar = Math.min(mx ? hs[mx - 1] : 99, mx < w.W - 1 ? hs[mx + 1] : 99);
        b.kur = !tehlike && hs[mx] > 5 && !w.arrows.length && (hs[mx] - kenar >= 2 || (b.usta && hs[mx] > w.H * 0.45)) && Math.abs(b.hx - m.x) < 0.8;
        // Çukur: iki yan da zıplama boyundan yüksekse walljump ile çık
        let l = mx, r = mx, h = hs[mx];
        while (l >= 0 && h - hs[l] <= CIK) { h = hs[l]; l--; } h = hs[mx];
        while (r < w.W && h - hs[r] <= CIK) { h = hs[r]; r++; }
        if (r - l - 1 <= 4 && (l >= 0 || r < w.W)) { b.tirman = true; b.l = l; b.r = r; b.hl = l < 0 ? -9 : hs[l]; b.hr = r >= w.W ? -9 : hs[r]; }
        b.zip = false;
      }
    }
    if (b.kur && m.ground && !b.zip) return b.f % 600 === 0 ? 0 : K.BOSLUK;
    let mk = 0; const dx = b.hx - m.x, d = Math.abs(dx) > 0.12 ? Math.sign(dx) : 0;
    b.f = (b.f || 0) + 1;
    if (b.tirman) {
      const ayak = m.y + HH; let y = m.lastWall ? -m.lastWall : b.f % 90 < 45 ? 1 : -1;
      if (!m.ground && b.hl > 0 && ayak < b.hl) y = -1; else if (!m.ground && b.hr > 0 && ayak < b.hr) y = 1;
      mk |= y > 0 ? K.SAG : K.SOL;
      if (m.ground || (m.wall && m.wall !== m.lastWall && m.vy > -5)) mk |= b.f % 4 < 2 ? K.YUKARI : 0; else if (m.vy < 0) mk |= K.YUKARI;
      return mk;
    }
    if (d) mk |= d > 0 ? K.SAG : K.SOL;
    const on = Math.floor(m.x + d * (HW + 0.35)), ay = Math.floor(m.y);
    if (m.ground ? (b.zip || (d && dolu(w, on, ay))) && b.f % 6 < 3 : m.vy < 0) mk |= K.YUKARI;
    return mk;
  }

  // ---------- Hayalet ----------
  function hayaletBot(w, m, b, dt) {
    let tx = m.x, ty = m.y, bas = false;
    if (m.canRevive) {
      if ((b.t = (b.t || 0) - dt) <= 0 || b.d === undefined) {
        b.t = 0.5; let best = null;
        for (let x = 0; x < w.W; x++) { const h = yuzey(w, x); let s = -h - Math.abs(x + 0.5 - m.x) * 0.3; for (const p of w.pieces) if (p && Math.abs(p.x + 1 - x) < 3) s -= 12; if (h < 4) s -= 20; if (!best || s > best.s) best = { s, x, y: h - 1.2 }; }
        b.d = best;
      }
      tx = b.d.x + 0.5; ty = b.d.y; bas = Math.hypot(tx - m.x, ty - m.y) < 0.5 && UTM.dirilebilir(w, m);
    } else if (m.aim) {
      b.a = (b.a || 0) + dt; const v = w.players[b.v], q = UTM.tuzakYeri(w, m.aim); let mk = b.a < 0.35 ? K.BOSLUK : 0;
      if (mk && v && q && b.a > 0.1) { const dx = v.x - q.x - 0.5, dy = v.y - q.y - 0.5; mk |= Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? K.SAG : K.SOL) : dy > 0 ? K.ASAGI : K.YUKARI; }
      return mk;
    } else if (m.carry >= 0) {
      b.a = 0;
      if ((b.t = (b.t || 0) - dt) <= 0 || !w.players[b.v] || !w.players[b.v].alive) {
        b.t = 2.5; const av = w.players.filter(p => p.alive);
        b.v = av.length ? (av.find(p => p.id === m.killedBy) || av[Math.floor(w.rnd() * av.length)]).id : -1; b.ox = (w.rnd() - 0.5) * 3; b.tasa = w.rnd() < 0.35;
      }
      const v = w.players[b.v]; if (v) { tx = v.x + b.ox; ty = v.y + 0.2; const p = b.tasa && w.pieces.find(p => p && p.y > 2 && p.y < v.y - 4 && Math.abs(p.x + 1.5 - v.x) < 4); if (p) { tx = p.x + 1.5; ty = p.y - 0.5; }   // bazen kurbanın üstüne inen taşa takar
        bas = Math.hypot(tx - m.x, ty - m.y) < 1 && !!UTM.hedef(w, m); }
    } else {
      let bd = 1e9; for (const it of w.items) { const d = Math.hypot(it.x - m.x, it.y - m.y) - (TUR[it.kind] === "kalp" ? 14 : 0); if (d < bd) { bd = d; tx = it.x; ty = it.y; } }
      bas = Math.hypot(tx - m.x, ty - m.y) < 0.9;
      if (bd === 1e9) { tx = m.x < w.W / 2 ? -2 : w.W + 2; ty = w.H / 2; }
    }
    let mk = 0; const dx = tx - m.x, dy = ty - m.y;
    if (Math.abs(dx) > 0.25) mk |= dx > 0 ? K.SAG : K.SOL; if (Math.abs(dy) > 0.25) mk |= dy > 0 ? K.ASAGI : K.YUKARI;
    b.f = (b.f || 0) + 1; if (bas && b.f % 12 < 3) mk |= K.BOSLUK;
    return mk;
  }

  UTM.botTus = function (w, m, b, dt) {
    if (w.phase === "son") return 0;
    if (m.god) return w.phase === "oyun" ? godBot(w, m.id, b, dt) : 0;
    if (b.canli !== m.alive) { for (const k in b) delete b[k]; b.canli = m.alive; }
    return m.alive ? minyonBot(w, m, b, dt) : hayaletBot(w, m, b, dt);
  };
})();
