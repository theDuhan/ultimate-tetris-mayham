/* Oyunun kuralları. Ekran, ses ve ağ bilgisi içermez; tarayıcıda da Node'da da çalışır.
   Odayı kuranın bilgisayarı step() ile gerçek oyunu yürütür. Diğer oyuncular aynı fonksiyonlarla
   yalnızca kendi karakterlerini önden tahmin eder (clientStep). */
(function () {
  "use strict";
  const C = UTM.CFG, TUR = UTM.TUR;
  const T = UTM.TUS = { YUKARI: 1, SOL: 2, ASAGI: 4, SAG: 8, BOSLUK: 16, G_SOL: 64, G_SAG: 128, G_DON: 256, G_TERS: 512, G_CAK: 1024 };
  UTM.TUM_TUS = Object.values(T).reduce((a, b) => a | b, 0);   // ağdan yalnızca bu tuşlar kabul edilir
  UTM.ANLIK = T.G_SOL | T.G_SAG | T.G_DON | T.G_TERS | T.G_CAK;   // tek seferlik GOD komutları
  const KUTU = 8;                                       // minyonun koyduğu 1 karelik blok
  const KALP = TUR.indexOf("kalp");
  const HW = C.GEN / 2, HH = C.BOY / 2, EPS = 1e-4;
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];         // yön: 0 yukarı, 1 sağ, 2 aşağı, 3 sol

  // ---------- Taşlar ----------
  const SEKIL = {
    1: [4, [[0, 1], [1, 1], [2, 1], [3, 1]]],   // I
    2: [2, [[0, 0], [1, 0], [0, 1], [1, 1]]],   // O
    3: [3, [[1, 0], [0, 1], [1, 1], [2, 1]]],   // T
    4: [3, [[1, 0], [2, 0], [0, 1], [1, 1]]],   // S
    5: [3, [[0, 0], [1, 0], [1, 1], [2, 1]]],   // Z
    6: [3, [[0, 0], [0, 1], [1, 1], [2, 1]]],   // J
    7: [3, [[2, 0], [0, 1], [1, 1], [2, 1]]]    // L
  };
  const HUCRE = {};
  for (const t in SEKIL) {
    const [n, c] = SEKIL[t]; HUCRE[t] = [c];
    for (let r = 1; r < 4; r++) HUCRE[t][r] = HUCRE[t][r - 1].map(([x, y]) => [n - 1 - y, x]);
  }
  UTM.HUCRE = HUCRE; UTM.KUTU = t => SEKIL[t][0];
  const cells = p => HUCRE[p.type][p.rot];

  // ---------- Dünya ----------
  function yeniDunya(opt) {
    // opt: {players:[{name, ch, bot}], gods:[i], W, H, E, rnd}; H oyun alanının yüksekliği, E dakikada çıkan eşya
    const n = opt.players.length, W = opt.W || C.genislik(n), H = (opt.H || C.YUKSEKLIK) + 2;
    const w = {
      auth: opt.auth !== false, rnd: opt.rnd || Math.random, W, H, n,
      gods: opt.gods, phase: "geri", geri: C.GERI_SAYIM, time: 0, tick: 0,
      grid: new Uint8Array(W * H), pid: new Int32Array(W * H), off: new Float32Array(H), gv: 1, falling: false,
      sky: new Uint8Array(W * H).fill(1), oda: new Uint16Array(W * H), pidc: 0,
      pieces: opt.gods.map(() => null), next: opt.gods.map(() => 0), bag: opt.gods.map(() => []), wait: opt.gods.map(() => 0.3),
      traps: [], items: [], arrows: [], bombs: [], zones: [], idc: 1, itemT: 3, itemAra: 60 / (opt.E || C.esyaDakika(n)), clear: null, lastGod: opt.gods[0],
      ev: [], evi: 0, sonuc: null, sonSans: 0
    };
    const minyon = opt.players.map((_, i) => i).filter(i => !opt.gods.includes(i));
    w.players = opt.players.map((p, i) => {
      const god = opt.gods.includes(i), k = minyon.indexOf(i);
      return {
        id: i, name: p.name, ch: p.ch, bot: !!p.bot, god, alive: !god,
        x: god ? W / 2 : (k + 1) * W / (minyon.length + 1), y: H - HH, vx: 0, vy: 0, ground: true, face: 1,
        lastWall: 0, coyote: 0, jbuf: 0, lock: 0, stun: 0, launch: 0, noctl: false, jumping: false, prev: 0,
        air: C.BOGULMA, sui: 0, score: 0, kills: 0, lines: 0, assistTop: 0, assists: 0, killedBy: -1, canRevive: false,
        carry: -1, aim: null, tgt: null, eff: {}, ice: false, wall: 0, kan: 0, kanOk: false, blokT: 0
      };
    });
    if (w.auth) {
      w.next = w.gods.map((_, g) => cek(w, g));
      for (let i = 0; i < C.baslangicTuzak(n); i++) esyaDogur(w);
    }
    return w;
  }
  function ev(w, k, d) { if (w.auth || d.yerel) w.ev.push(Object.assign({ i: ++w.evi, k, t: w.tick }, d)); }
  function cek(w, g) {
    if (!w.bag[g].length) {
      const b = [1, 2, 3, 4, 5, 6, 7];
      for (let i = 6; i > 0; i--) { const j = Math.floor(w.rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
      w.bag[g] = b;
    }
    return w.bag[g].pop();
  }
  const trapAt = (w, cx, cy) => { for (const t of w.traps) if (t.cx === cx && t.cy === cy) return t; return null; };
  // Tuzağın o anki yeri. t.tp doluysa inen taşın t.h numaralı karesine takılıdır; yönü taşa göre tutulur ki taş dönünce tuzak da dönsün.
  function tuzakYeri(w, t) {
    if (!t.tp) return { x: t.cx, y: t.cy - w.off[t.cy], dir: t.dir, p: null };
    const p = w.pieces.find(q => q && q.id === t.tp); if (!p) return null;
    const c = cells(p)[t.h]; return { x: p.x + c[0], y: p.y + c[1], dir: (t.dir + p.rot) & 3, p };
  }
  const tasTuzagi = (w, p, h) => w.traps.find(t => t.tp === p.id && t.h === h) || null;
  function temasTuzagi(w, x, y, j, p) { // eachSolid'in bulduğu karedeki tuzak: duran blokta (j) ya da inen taşta (p)
    if (!p) return j >= 0 ? trapAt(w, x, j) : null;
    return w.traps.find(t => t.tp === p.id && p.x + cells(p)[t.h][0] === x && Math.abs(p.y + cells(p)[t.h][1] - y) < EPS) || null;
  }
  const inZone = (w, x, y, haric) => { for (const z of w.zones) if (z.o !== haric && Math.abs(x - z.x) <= C.MAYIN_YARICAP && Math.abs(y - z.y) <= C.MAYIN_YARICAP) return z; return null; };

  function alanlar(w) { // inen taşa takılan zaman alanı taşı izler, taş oturunca olduğu yerde kalır
    for (const z of w.zones) if (z.tp) { const q = tuzakYeri(w, z); if (q) { z.x = q.x + 0.5; z.y = q.y + 0.5; } else z.tp = 0; }
  }

  // ---------- Çarpışma ----------
  function eachSolid(w, l, t, r, b, cb) {
    const x0 = Math.max(0, Math.floor(l)), x1 = Math.min(w.W - 1, Math.floor(r - 1e-9));
    const j0 = Math.max(0, Math.floor(t)), j1 = Math.min(w.H - 1, Math.floor(b) + (w.falling ? 5 : 0));
    for (let j = j0; j <= j1; j++) {
      const y = j - w.off[j];
      if (y + 1 <= t || y >= b) continue;
      for (let x = x0; x <= x1; x++) if (w.grid[j * w.W + x] && cb(x, y, j, null)) return true;
    }
    for (const p of w.pieces) if (p) for (const c of cells(p)) {
      const x = p.x + c[0], y = p.y + c[1];
      if (x + 1 <= l || x >= r || y + 1 <= t || y >= b) continue;
      if (cb(x, y, -1, p)) return true;
    }
    return false;
  }
  const yes = () => true;
  function free(w, x, y) {
    if (x - HW < -EPS || x + HW > w.W + EPS || y - HH < -EPS || y + HH > w.H + EPS) return false;
    return !eachSolid(w, x - HW + EPS, y - HH + EPS, x + HW - EPS, y + HH - EPS, yes);
  }
  function hitsPiece(p, m) {
    for (const c of cells(p)) {
      const x = p.x + c[0], y = p.y + c[1];
      if (x + 1 > m.x - HW + EPS && x < m.x + HW - EPS && y + 1 > m.y - HH + EPS && y < m.y + HH - EPS) return true;
    }
    return false;
  }
  // m'yi verilen yönde, p taşından tamamen çıkana kadar kaydırınca gereken mesafe
  function clearDist(p, m, dx, dy) {
    let x = m.x, y = m.y;
    for (let k = 0; k < 5; k++) {
      let moved = false;
      for (const c of cells(p)) {
        const cx = p.x + c[0], cy = p.y + c[1];
        if (cx + 1 > x - HW + EPS && cx < x + HW - EPS && cy + 1 > y - HH + EPS && cy < y + HH - EPS) {
          if (dx > 0) x = cx + 1 + HW; else if (dx < 0) x = cx - HW; else if (dy > 0) y = cy + 1 + HH; else y = cy - HH;
          moved = true;
        }
      }
      if (!moved) break;
    }
    return Math.abs(x - m.x) + Math.abs(y - m.y);
  }
  function escape(w, p, m, opts) { // opts: [[dx,dy,max]...]; en kısa boş kaçışı uygular
    let best = null;
    for (const [dx, dy, max] of opts) {
      const d = clearDist(p, m, dx, dy);
      if (d <= max && (!best || d < best[2]) && free(w, m.x + dx * d, m.y + dy * d)) best = [dx, dy, d];
    }
    if (!best) return false;
    m.x += best[0] * best[2]; m.y += best[1] * best[2];
    return true;
  }
  const canli = w => w.players.filter(m => m.alive);
  function support(w, m) { // bastığı şey: {p} taş, {j} satır ya da null
    if (!m.ground) return null;
    let s = null;
    eachSolid(w, m.x - HW + EPS, m.y + HH - 0.02, m.x + HW - EPS, m.y + HH + 0.07, (x, y, j, p) => { s = p ? { p } : { j }; return !!p; });
    return s;
  }

  // ---------- Taş hareketi ----------
  function fits(w, p, x, y, rot, grid) {
    const y0 = Math.floor(y + EPS), y1 = Math.ceil(y - EPS);
    for (const c of HUCRE[p.type][rot]) {
      const cx = x + c[0];
      if (cx < 0 || cx >= w.W || y0 + c[1] < 0 || y1 + c[1] >= w.H) return false;
      if (w.grid[(y0 + c[1]) * w.W + cx] || w.grid[(y1 + c[1]) * w.W + cx]) return false;
    }
    if (!grid) for (const q of w.pieces) if (q && q !== p)
      for (const c of HUCRE[p.type][rot]) for (const d of cells(q))
        if (x + c[0] === q.x + d[0] && Math.abs(y + c[1] - q.y - d[1]) < 1 - EPS) return false;
    return true;
  }
  UTM.fits = fits;
  function godShift(w, p, dx) {
    const ys = [p.y, Math.ceil(p.y - EPS), Math.floor(p.y + EPS)];
    for (let k = 0; k < 3; k++) {
      const y = ys[k];
      if (k === 2 && p.y - y > 0.35) continue;
      if (!fits(w, p, p.x + dx, y, p.rot)) continue;
      const ride = canli(w).filter(m => { const s = support(w, m); return s && s.p === p; });
      p.x += dx; p.y = y;
      for (const m of ride) if (free(w, m.x + dx, m.y)) m.x += dx;
      for (const m of canli(w)) if (hitsPiece(p, m))
        if (!escape(w, p, m, [[dx, 0, 1.3], [0, -1, 0.4], [0, 1, 0.4], [-dx, 0, 0.45]])) kill(w, m, "ezilme", -1, p.god);
      ev(w, "kay", { g: p.god });
      return true;
    }
    return false;
  }
  function godRotate(w, p, dir) {
    const r = (p.rot + dir + 4) % 4;
    for (const y of [p.y, Math.ceil(p.y - EPS), Math.floor(p.y + EPS)]) for (const k of p.type === 1 ? [0, -1, 1, -2, 2] : [0, -1, 1]) {
      if (p.y - y > 0.35 || !fits(w, p, p.x + k, y, r)) continue;
      p.x += k; p.y = y; p.rot = r;
      sikisan(w, p);
      ev(w, "don", { g: p.god });
      return true;
    }
    return false;
  }
  function sikisan(w, p) { // dönme ya da doğma sonrası taşın içinde kalan minyonlar
    for (const m of canli(w)) if (hitsPiece(p, m))
      if (!escape(w, p, m, [[1, 0, 1.6], [-1, 0, 1.6], [0, 1, 1.6], [0, -1, 1.6]])) kill(w, m, "ezilme", -1, p.god);
  }
  // Yatay hareket: ilk basış 1 kare kaydırır, basılı tutunca hızlanır, bırakınca ya da ters yöne basınca önce yavaşlar.
  function godYatay(w, p, mk, dt) {
    const tut = (mk & T.SAG ? 1 : 0) - (mk & T.SOL ? 1 : 0), bas = (mk & T.G_SAG ? 1 : 0) - (mk & T.G_SOL ? 1 : 0);
    const adim = d => { p.fx = 0; p.bek = 0; p.ara = C.YAN_ARALIK; p.vx = godShift(w, p, d) ? d * Math.max(Math.abs(p.vx), C.YAN_ILK) : 0; };
    p.ara = Math.max(0, p.ara - dt);
    if (bas) p.bek = bas;                                               // basış sırada bekler: ters yönde önce fren, art arda basışta en az YAN_ARALIK
    if (tut && p.vx * tut >= 0) p.vx = tut * Math.min(C.YAN_TAVAN, Math.abs(p.vx) + C.YAN_IVME * dt);
    else p.vx = Math.sign(p.vx) * Math.max(0, Math.abs(p.vx) - C.YAN_FREN * dt);
    if (p.bek && p.vx * p.bek >= 0 && !p.ara) adim(p.bek);
    p.fx += p.vx * dt;
    if (Math.abs(p.fx) >= 1) { const d = Math.sign(p.fx); if (godShift(w, p, d)) p.fx -= d; else p.vx = p.fx = 0; }
    if (!p.vx) p.fx = 0;
  }
  function godKomut(w, p, mk, dt) { // GOD'un tuşları; taş çakılmaya bırakıldıysa hiçbiri işlemez
    if (p.cak) return;
    if (mk & T.G_CAK) { p.cak = 1; p.cb = C.CAKMA_BEKLEME; p.cv = 0; p.vx = p.fx = p.bek = 0; ev(w, "cak", { g: p.god }); return; }
    godYatay(w, p, mk, dt);
    if (mk & T.G_DON) godRotate(w, p, 1);
    if (mk & T.G_TERS) godRotate(w, p, -1);
  }
  const godHiz = w => 1 / (C.TAS_SANIYE * Math.pow(C.HIZLANMA_ORAN, Math.floor(w.time / C.HIZLANMA_ARALIK)) *
    Math.pow(10 / (w.W / w.gods.length), C.GENISLIK_DENGE));
  UTM.godHiz = godHiz;

  function pieceFall(w, p, dt, soft) { // true: yere değdi
    let v = godHiz(w);
    if (p.cak) { // önce havada bekler, sonra hızlanarak iner
      soft = false; if (p.cb > 0) { p.cb = Math.max(0, p.cb - dt); p.soft = false; return false; }
      p.cv = Math.min(C.CAKMA_TAVAN, p.cv + C.CAKMA_IVME * dt); v = Math.max(v, p.cv);
    } else if (soft) v = Math.max(v, Math.min(v * C.ASAGI_KAT, C.ASAGI_TAVAN));
    p.soft = soft; let left = v * dt;
    while (left > 1e-7) {
      const yi = Math.floor(p.y + EPS), at = p.y - yi < EPS;
      if (at) {
        p.y = yi;
        if (!fits(w, p, p.x, yi + 1, p.rot, true)) return true;
      }
      const d = Math.min(left, yi + 1 - p.y);
      if (!fits(w, p, p.x, p.y + d, p.rot)) return false;      // altında diğer GOD'un taşı var, bekle
      const ride = canli(w).filter(m => { const s = support(w, m); return s && s.p === p; });
      p.y += d; left -= d;
      for (const m of ride) if (free(w, m.x, m.y + d)) m.y += d;
      for (const m of canli(w)) if (hitsPiece(p, m)) {
        if (escape(w, p, m, [[0, 1, 0.6]])) { m.vy = Math.max(m.vy, v); m.jumping = false; }
        else if (!escape(w, p, m, [[1, 0, 0.3], [-1, 0, 0.3], [0, -1, 0.15]])) kill(w, m, "ezilme", -1, p.god);
      }
    }
    return false;
  }
  function lock(w, g) {
    const p = w.pieces[g], id = ++w.pidc;
    for (const c of cells(p)) { const i = (p.y + c[1]) * w.W + p.x + c[0]; w.grid[i] = p.type; w.pid[i] = id; }
    const otur = t => { const c = cells(p)[t.h]; t.cx = p.x + c[0]; t.cy = p.y + c[1]; t.dir = (t.dir + p.rot) & 3; t.pid = id; t.tp = 0; };   // taştaki tuzaklar artık bloğun tuzağı
    alanlar(w); for (const t of w.traps) if (t.tp === p.id) otur(t);
    for (const m of w.players) { if (m.aim && m.aim.tp === p.id) otur(m.aim); if (m.tgt && m.tgt.tp === p.id) m.tgt = null; }
    w.pieces[g] = null; w.wait[g] = C.YENI_TAS_BEKLEME; w.lastGod = p.god;
    grid(w);
    ev(w, "otur", { x: p.x, y: p.y, c: p.type, r: p.rot, h: p.cak ? 1 : 0 });
    satirBak(w, p.god);
  }
  function satirBak(w, god) { // dolan satırları silinmeye ayır; god -1 ise satırı minyon bloğu doldurmuştur
    const rows = [];
    for (let j = 0; j < w.H; j++) {
      let dolu = true; for (let x = 0; x < w.W; x++) if (!w.grid[j * w.W + x]) { dolu = false; break; }
      if (dolu && !(w.clear && w.clear.rows.includes(j))) rows.push(j);
    }
    if (rows.length) {
      if (god >= 0) w.players[god].lines += rows.length;
      w.clear = { rows: (w.clear ? w.clear.rows : []).concat(rows).sort((a, b) => a - b), t: C.SATIR_SILME };
      ev(w, "satir", { r: rows, g: god });
    }
  }
  function blokKoy(w, m) { // minyonun bulunduğu kareye 1 karelik blok; minyon üstüne çıkar
    const cx = Math.min(w.W - 1, Math.floor(m.x)), cy = Math.floor(m.y + HH - 0.05), ust = cy - HH, s = support(w, m);
    const tasta = w.pieces.some(p => p && cells(p).some(c => Math.abs(p.x + c[0] - cx) < 1 && Math.abs(p.y + c[1] - cy) < 1));
    const nx = [m.x, cx + 0.5].find(x => free(w, x, ust));
    if (cy < 2 + C.BLOK_TAVAN || w.grid[cy * w.W + cx] || tasta || (s && s.p) || nx === undefined) return false;   // GOD'un doğma satırlarına konmaz
    const yer = [];
    for (const o of canli(w)) if (o !== m && o.x + HW > cx + EPS && o.x - HW < cx + 1 - EPS && o.y + HH > cy + EPS && o.y - HH < cy + 1 - EPS) {
      const q = [[o.x, ust], [cx + 0.5, ust], [cx - HW, o.y], [cx + 1 + HW, o.y]].find(([x, y]) => free(w, x, y));
      if (!q) return false;                                          // başka bir minyonu ezecekse konmaz
      yer.push([o, q]);
    }
    for (const [o, q] of yer) { o.x = q[0]; o.y = q[1]; }
    m.x = nx; m.y = ust; m.vy = 0;
    w.grid[cy * w.W + cx] = KUTU; w.pid[cy * w.W + cx] = ++w.pidc; grid(w);
    ev(w, "blok", { p: m.id, x: cx, y: cy }); satirBak(w, -1);
    return true;
  }
  function removeRows(w) {
    const rows = w.clear.rows; w.clear = null;
    const W = w.W, H = w.H, ng = new Uint8Array(W * H), np = new Int32Array(W * H), no = new Float32Array(H), map = {};
    let d = H - 1;
    for (let j = H - 1; j >= 0; j--) {
      if (rows.includes(j)) continue;
      map[j] = d; no[d] = w.off[j] + d - j;
      for (let x = 0; x < W; x++) { ng[d * W + x] = w.grid[j * W + x]; np[d * W + x] = w.pid[j * W + x]; }
      d--;
    }
    w.grid = ng; w.pid = np; w.off = no; w.falling = true;
    w.traps = w.traps.filter(t => { if (t.tp) return true; if (map[t.cy] === undefined) return false; t.cy = map[t.cy]; return true; });
    for (const m of w.players) if (m.aim && !m.aim.tp) { if (map[m.aim.cy] === undefined) m.aim = null; else m.aim.cy = map[m.aim.cy]; }
    grid(w);
    for (const p of w.pieces) if (p) for (let k = 0; k < rows.length && !fits(w, p, p.x, p.y, p.rot, true); k++) p.y += 1;
  }
  function rowsFall(w, dt) { // satır silindikten sonra üstteki blokların inişi
    if (!w.falling) return;
    const ride = [];
    for (const m of canli(w)) { const s = support(w, m); if (s && s.j !== undefined) ride.push([m, s.j]); }
    const step = C.COKME_HIZI * dt, dd = new Float32Array(w.H); let any = false;
    for (let j = 0; j < w.H; j++) if (w.off[j] > 0) {
      dd[j] = Math.min(step, w.off[j]); w.off[j] -= dd[j]; if (w.off[j] < 1e-6) w.off[j] = 0; else any = true;
    }
    w.falling = any;
    for (const [m, j] of ride) if (dd[j]) m.y += dd[j];
    for (const m of canli(w)) if (!free(w, m.x, m.y)) {
      let ok = false;
      for (const [dx, dy, max] of [[0, 1, 0.9], [0, -1, 0.5], [1, 0, 0.35], [-1, 0, 0.35]]) {
        for (let s = 0.02; s <= max && !ok; s += 0.04) if (free(w, m.x + dx * s, m.y + dy * s)) { m.x += dx * s; m.y += dy * s; ok = true; }
        if (ok) break;
      }
      if (!ok) kill(w, m, "ezilme", -1, w.lastGod);
    }
  }
  function grid(w) { // ızgara değişti: açık havaya bağlı boşlukları ve kapalı odaların büyüklüğünü yeniden bul
    w.gv++;
    const W = w.W, H = w.H, sky = w.sky = new Uint8Array(W * H), oda = w.oda = new Uint16Array(W * H), gor = new Uint8Array(W * H);
    const yay = q => { // q'dan ulaşılan bütün boş kareler
      for (const i of q) gor[i] = 1;
      for (let h = 0; h < q.length; h++) {
        const x = q[h] % W, y = (q[h] / W) | 0;
        for (let d = 0; d < 4; d++) {
          const a = x + DX[d], b = y + DY[d], k = b * W + a;
          if (a >= 0 && a < W && b >= 0 && b < H && !w.grid[k] && !gor[k]) { gor[k] = 1; q.push(k); }
        }
      }
      return q;
    };
    const ust = []; for (let x = 0; x < W; x++) if (!w.grid[x]) ust.push(x);
    for (const i of yay(ust)) sky[i] = 1;
    for (let i = 0; i < W * H; i++) if (!w.grid[i] && !gor[i]) { const o = yay([i]); for (const k of o) oda[k] = o.length; }
  }
  UTM.gridDegisti = grid;

  // ---------- Minyon ----------
  const g2v = h => Math.sqrt(2 * C.YERCEKIMI * h);
  const VZ = g2v(C.ZIPLAMA), VD = g2v(C.DUVAR_ZIPLAMA);
  function moveX(w, m, dx) {
    let nx = Math.min(w.W - HW, Math.max(HW, m.x + dx));
    if (nx !== m.x + dx) m.vx = 0;
    eachSolid(w, nx - HW, m.y - HH + 0.02, nx + HW, m.y + HH - 0.02, x => {
      if (dx > 0 && m.x + HW <= x + 0.3) { nx = Math.min(nx, x - HW); m.vx = 0; }
      else if (dx < 0 && m.x - HW >= x + 0.7) { nx = Math.max(nx, x + 1 + HW); m.vx = 0; }
    });
    m.x = nx;
  }
  function moveY(w, m, dy) {
    let ny = m.y + dy, g = false, ice = false, best = 0;
    if (ny - HH < 0) { ny = HH; m.vy = Math.max(0, m.vy); }
    if (ny + HH >= w.H) { ny = w.H - HH; g = true; }
    eachSolid(w, m.x - HW + 0.01, ny - HH, m.x + HW - 0.01, ny + HH, (x, y, j, p) => {
      if (dy > 0 && m.y + HH <= y + 0.35) {
        const t = y - HH, ov = Math.min(m.x + HW, x + 1) - Math.max(m.x - HW, x);
        if (t < ny - EPS || (!g && t <= ny + EPS)) { ny = Math.min(ny, t); g = true; best = 0; }
        if (Math.abs(ny - t) < EPS && ov > best) { best = ov; const tr = temasTuzagi(w, x, y, j, p); ice = !!tr && tr.kind === "buz" && tr.age >= C.KURULMA; if (ice) m.iceBy = tr.o; }
      } else if (dy < 0 && m.y - HH >= y + 0.65) { ny = Math.max(ny, y + 1 + HH); m.vy = Math.max(0, m.vy); }
    });
    m.y = ny;
    if (g) { m.vy = 0; m.ice = ice; }
    m.ground = g;
  }
  function wallSide(w, m) { // -1 sol, 1 sağ, 0 yok; buz tutunmayı engeller
    let L = m.x - HW < 0.06 ? 1 : 0, R = m.x + HW > w.W - 0.06 ? 1 : 0;
    eachSolid(w, m.x - HW - 0.07, m.y - HH + 0.12, m.x + HW + 0.07, m.y + HH - 0.12, (x, y, j, p) => {
      const tr = temasTuzagi(w, x, y, j, p), buz = tr && tr.kind === "buz" && tr.age >= C.KURULMA;
      if (buz) effect(w, m, tr.o);
      const v = buz ? 2 : 1;
      if (x + 0.5 < m.x) L = Math.max(L, v); else R = Math.max(R, v);
    });
    return [L, R];
  }
  function effect(w, m, o) { if (w.auth && o !== m.id) m.eff[o] = w.time + C.ASIST_PENCERE; }
  const yakl = (a, b, d) => (a < b ? Math.min(b, a + d) : Math.max(b, a - d));

  function minionStep(w, m, mask, dt) {
    const z = inZone(w, m.x, m.y);
    if (z) { dt *= C.MAYIN_HIZ; effect(w, m, z.o); }
    const press = mask & ~m.prev; m.prev = mask;
    if (press & T.YUKARI) m.jbuf = 0.11;
    const ctl = m.stun <= 0 && !m.noctl && m.launch <= 0;
    if (m.stun > 0) m.stun -= dt;
    // İntihar: S basılı
    if ((mask & T.ASAGI) && ctl) {
      m.sui += dt;
      if (m.sui >= C.INTIHAR) { kill(w, m, "intihar", -1, -1); if (!m.alive) return; }
    } else m.sui = 0;
    // Blok kurma: Space basılı, yerde ve kıpırdamadan
    if (press & T.BOSLUK) m.kanOk = true; else if (!(mask & T.BOSLUK)) m.kanOk = false;
    if (m.blokT > 0) m.blokT -= dt;
    if (m.kanOk && ctl && m.blokT <= 0 && m.ground && !m.sui && w.phase === "oyun" && !(mask & (T.SOL | T.SAG | T.YUKARI | T.ASAGI))) {
      if (!w.clear && !w.falling) m.kan = Math.min(C.BLOK_SURE, m.kan + dt);
      if (m.kan >= C.BLOK_SURE && w.auth) { m.kan = 0; if (blokKoy(w, m)) m.blokT = C.BLOK_BEKLEME; else ev(w, "olmaz", { p: m.id }); }
    } else m.kan = 0;
    const dir = ctl && !m.sui ? ((mask & T.SAG ? 1 : 0) - (mask & T.SOL ? 1 : 0)) : 0;
    if (dir) m.face = dir;
    // Yatay
    if (m.lock > 0) m.lock -= dt;
    if (m.ground) {
      if (m.ice) { m.vx = yakl(m.vx, dir * C.KOSMA * 1.15, (dir ? 9 : 2.5) * dt); effect(w, m, m.iceBy); }
      else m.vx = yakl(m.vx, dir * C.KOSMA, C.YER_IVME * dt);
    } else if (m.launch <= 0 && m.lock <= 0 && !m.noctl) m.vx = yakl(m.vx, dir * C.KOSMA, (dir ? C.HAVA_IVME : 22) * dt);
    // Zıplama
    if (m.ground) { m.coyote = 0.08; m.lastWall = 0; } else if (m.coyote > 0) m.coyote -= dt;
    const [L, R] = m.ground ? [0, 0] : wallSide(w, m);
    m.wall = L === 1 ? -1 : R === 1 ? 1 : 0;
    if (m.jbuf > 0) {
      m.jbuf -= dt;
      if (ctl && !m.sui) {
        if (m.coyote > 0) { m.vy = -VZ; m.coyote = 0; m.jbuf = 0; m.ground = false; m.jumping = true; ev(w, "zip", { p: m.id, yerel: 1 }); }
        else {
          const s = L === 1 && m.lastWall !== -1 ? -1 : R === 1 && m.lastWall !== 1 ? 1 : 0;
          if (s) { m.vy = -VD; m.vx = -s * C.DUVAR_ITME; m.lock = C.DUVAR_KILIT; m.lastWall = s; m.face = -s; m.jbuf = 0; m.jumping = false; ev(w, "duvar", { p: m.id, s, yerel: 1 }); }
        }
      }
    }
    // Dikey
    if (m.jumping && m.vy < 0 && !(mask & T.YUKARI)) m.vy += C.YERCEKIMI * 1.4 * dt;
    m.vy += C.YERCEKIMI * dt;
    if (!m.ground && ctl && m.vy > C.DUVAR_KAYMA && ((dir < 0 && L === 1) || (dir > 0 && R === 1))) m.vy = C.DUVAR_KAYMA;
    if (m.vy > C.DUSME_TAVAN) m.vy = C.DUSME_TAVAN;
    if (m.launch > 0) m.launch = Math.max(0.01, m.launch - dt);
    moveX(w, m, m.vx * dt);
    const vyy = m.vy; moveY(w, m, m.vy * dt);
    if (m.ground) {
      m.jumping = false;
      if (m.launch > 0 && m.launch <= 0.02) { m.launch = 0; m.stun = C.YUMRUK_STUN; }
      if (m.noctl) { m.noctl = false; m.stun = C.DIRILME_STUN; }
      if (vyy > 9) ev(w, "kon", { p: m.id, yerel: 1 });
    }
  }
  function nefes(w, m, dt) {
    if (inZone(w, m.x, m.y)) dt *= C.MAYIN_HIZ;
    const cx = Math.floor(m.x), cy = Math.floor(m.y), i = cy * w.W + cx;
    if (w.falling || w.grid[i]) return;
    if (w.sky[i] || w.oda[i] > C.BOGULMA_ALAN) m.air = Math.min(C.BOGULMA, m.air + dt * C.NEFES_DOLMA);
    else { m.air -= dt; if (m.air <= 0) kill(w, m, "bogulma", -1, w.lastGod); }
  }

  function kill(w, m, neden, owner, god) {
    if (!w.auth || !m.alive || w.phase !== "oyun") return;
    const etki = Object.keys(m.eff).map(Number).filter(o => m.eff[o] >= w.time && o !== owner && o !== m.id);
    m.alive = false; m.canRevive = false; m.assists = 0; m.carry = -1; m.aim = null; m.eff = {};
    m.vx = m.vy = 0; m.stun = m.launch = m.sui = m.kan = 0; m.kanOk = false; m.noctl = false; m.killedBy = -1; m.air = C.BOGULMA;
    ev(w, "olum", { p: m.id, c: neden, o: owner, g: god, x: +m.x.toFixed(2), y: +m.y.toFixed(2) });
    if (god >= 0) w.players[god].kills++;
    if (owner >= 0 && owner !== m.id) {
      const k = w.players[owner]; let puan = C.PUAN_KILL;
      m.killedBy = owner; k.kills++;
      if (k.killedBy === m.id) { puan += C.PUAN_REVENGE; k.killedBy = -1; ev(w, "revenge", { p: k.id, v: m.id }); }
      k.score += puan; ev(w, "puan", { p: k.id, n: puan });
      if (!k.alive) hakVer(w, k);
    }
    if (neden !== "intihar") for (const o of etki) {
      const k = w.players[o]; k.score += C.PUAN_ASIST; k.assistTop++;
      ev(w, "asist", { p: o, v: m.id, n: C.PUAN_ASIST });
      if (!k.alive && !k.canRevive && ++k.assists >= C.DIRILME_ASIST) { k.assists = 0; hakVer(w, k); }
    }
  }
  function hakVer(w, k) { if (!k.canRevive) { k.canRevive = true; ev(w, "hak", { p: k.id }); } }

  // ---------- Hayalet ----------
  function acik(w, cx, cy, d) { const a = cx + DX[d], b = cy + DY[d]; return a >= 0 && a < w.W && b >= 0 && b < w.H && !w.grid[b * w.W + a]; }
  function onuAcik(w, q, d) { // tuzağın (q: tuzakYeri) d yönündeki komşu karesi boş mu
    if (!q.p) return acik(w, q.x, Math.round(q.y), d);
    const a = q.x + DX[d], b = q.y + DY[d];
    if (a < 0 || a >= w.W || b < 0 || b + 1 > w.H + EPS || cells(q.p).some(c => q.p.x + c[0] === a && Math.abs(q.p.y + c[1] - b) < EPS)) return false;
    return !w.grid[Math.floor(b + EPS) * w.W + a] && !w.grid[Math.ceil(b - EPS) * w.W + a];
  }
  function hedef(w, m) { // elindeki tuzak için menzildeki en yakın uygun kare: duran bir blok ya da inen taş
    const tur = TUR[m.carry], r = C.KOYMA_MENZIL; let best = null, bd = r;
    if (!w.falling) for (let cy = Math.max(0, Math.floor(m.y - r)); cy <= Math.min(w.H - 1, Math.floor(m.y + r)); cy++)
      for (let cx = Math.max(0, Math.floor(m.x - r)); cx <= Math.min(w.W - 1, Math.floor(m.x + r)); cx++) {
        const i = cy * w.W + cx; if (!w.grid[i]) continue;
        const d = Math.hypot(cx + 0.5 - m.x, cy + 0.5 - m.y); if (d >= bd) continue;
        if (w.clear && w.clear.rows.includes(cy)) continue;
        if (trapAt(w, cx, cy)) continue;                           // her karede en çok 1 tuzak
        best = { cx, cy, dir: 0, tp: 0 }; bd = d;
      }
    for (const p of w.pieces) if (p) cells(p).forEach((c, h) => {
      const d = Math.hypot(p.x + c[0] + 0.5 - m.x, p.y + c[1] + 0.5 - m.y); if (d >= bd || tasTuzagi(w, p, h)) return;
      best = { cx: -1, cy: -1, dir: 0, tp: p.id, h }; bd = d;
    });
    if (best) {
      const q = tuzakYeri(w, best); let s = -9, yon = 0;
      if (tur !== "mayin") for (let d = 0; d < 4; d++) if (onuAcik(w, q, d)) {
        const v = (m.x - q.x - 0.5) * DX[d] + (m.y - q.y - 0.5) * DY[d]; if (v > s) { s = v; yon = d; }
      }
      best.dir = q.p ? (yon - q.p.rot) & 3 : yon;
    }
    return best;
  }
  UTM.hedef = hedef;
  const dirilebilir = (w, m) => m.x > HW && m.x < w.W - HW && free(w, m.x, m.y);
  UTM.dirilebilir = dirilebilir;

  function ghostStep(w, m, mask, dt) {
    if (inZone(w, m.x, m.y, m.id)) dt *= C.MAYIN_HIZ;                // hayaleti kendi mayını yavaşlatmaz
    const press = mask & ~m.prev; m.prev = mask;
    if (w.auth && w.phase === "oyun") {
      if (press & T.BOSLUK) {
        if (m.canRevive) {
          if (dirilebilir(w, m)) { dirilt(w, m); return; }
          ev(w, "olmaz", { p: m.id });
        } else if (m.carry < 0) {
          let b = null, bd = C.ALMA_MENZIL;
          for (const it of w.items) { const d = Math.hypot(it.x - m.x, it.y - m.y); if (d < bd) { bd = d; b = it; } }
          if (b) { w.items.splice(w.items.indexOf(b), 1); ev(w, "al", { p: m.id }); if (b.kind === KALP) hakVer(w, m); else m.carry = b.kind; }
        } else { m.aim = hedef(w, m); if (!m.aim) ev(w, "olmaz", { p: m.id }); }
      }
      if (m.aim) {
        const a = m.aim, i = a.cy * w.W + a.cx, q = tuzakYeri(w, a);
        if (a.tp ? !q || tasTuzagi(w, q.p, a.h) : !w.grid[i] || trapAt(w, a.cx, a.cy) || (w.clear && w.clear.rows.includes(a.cy))) m.aim = null;
        else {
          const d = mask & T.YUKARI ? 0 : mask & T.SAG ? 1 : mask & T.ASAGI ? 2 : mask & T.SOL ? 3 : -1;
          if (d >= 0 && UTM.TUZAK[TUR[m.carry]].yonlu) a.dir = a.tp ? (d - q.p.rot) & 3 : d;
          if (!(mask & T.BOSLUK)) {
            const yer = { p: m.id, x: +q.x.toFixed(2), y: +q.y.toFixed(2), g: q.p ? q.p.god : -1 };   // g: bu GOD'un inen taşına takıldı
            if (TUR[m.carry] === "mayin") { // mayın beklemez: konduğu an çevresinde zaman yavaşlar
              w.zones.push({ id: w.idc++, x: q.x + 0.5, y: q.y + 0.5, t: C.MAYIN_SURE, o: m.id, tp: a.tp || 0, h: a.h || 0 });
              ev(w, "mayin", Object.assign(yer, { x: yer.x + 0.5, y: yer.y + 0.5 }));
            } else {
              w.traps.push({ id: w.idc++, kind: TUR[m.carry], cx: a.cx, cy: a.cy, dir: a.dir, o: m.id, age: 0, cd: 0.4, pid: a.tp ? 0 : w.pid[i], tp: a.tp || 0, h: a.h || 0 });
              ev(w, "koy", yer);
            }
            m.carry = -1; m.aim = null;
          }
        }
      }
      m.tgt = m.carry >= 0 && !m.aim ? hedef(w, m) : null;
    }
    const dx = m.aim ? 0 : (mask & T.SAG ? 1 : 0) - (mask & T.SOL ? 1 : 0), dy = m.aim ? 0 : (mask & T.ASAGI ? 1 : 0) - (mask & T.YUKARI ? 1 : 0);
    const n = dx && dy ? Math.SQRT1_2 : 1;
    if (m.aim && m.aim.tp) { const q = tuzakYeri(w, m.aim); if (q) { if (m.aim.lx !== undefined) { m.x += q.x - m.aim.lx; m.y += q.y - m.aim.ly; } m.aim.lx = q.x; m.aim.ly = q.y; } }   // yer seçerken taşla birlikte iner
    m.vx = yakl(m.vx, dx * n * C.HAYALET_HIZ, 60 * dt); m.vy = yakl(m.vy, dy * n * C.HAYALET_HIZ, 60 * dt);
    if (dx) m.face = dx;
    m.x = Math.min(w.W + C.KENAR - 0.5, Math.max(-C.KENAR + 0.5, m.x + m.vx * dt));
    m.y = Math.min(w.H - 0.5, Math.max(0.5, m.y + m.vy * dt));
  }
  function dirilt(w, m) {
    if (m.carry >= 0) { w.items.push({ id: w.idc++, kind: m.carry, x: m.x, y: m.y }); m.carry = -1; }
    Object.assign(m, { alive: true, canRevive: false, assists: 0, noctl: true, vx: 0, vy: 0, air: C.BOGULMA, aim: null, tgt: null, ground: false, lastWall: 0, coyote: 0, jbuf: 0, lock: 0, eff: {}, ice: false });
    ev(w, "diril", { p: m.id, x: +m.x.toFixed(2), y: +m.y.toFixed(2) });
  }

  // ---------- Tuzaklar ----------
  function esyaDogur(w) {
    const kalpDolu = w.items.filter(i => i.kind === KALP).length >= C.EN_COK_KALP, agr = i => (i === KALP && kalpDolu ? 0 : C.TUZAK_SANS[TUR[i]] || 0);
    let s = 0, r, kind = 0; for (let i = 0; i < TUR.length; i++) s += agr(i);
    r = w.rnd() * s; for (let i = 0; i < TUR.length; i++) { r -= agr(i); if (agr(i) && r <= 0) { kind = i; break; } }
    let x, y;
    for (let k = 0; k < 12; k++) {
      x = 0.9 + w.rnd() * (C.KENAR - 1.8); x = w.rnd() < 0.5 ? -x : w.W + x; y = 2.5 + w.rnd() * (w.H - 3.5);
      if (!w.items.some(i => Math.hypot(i.x - x, i.y - y) < 1.2)) break;
    }
    w.items.push({ id: w.idc++, kind, x: +x.toFixed(2), y: +y.toFixed(2) });
  }
  const kutuda = (m, l, t, r, b) => m.x + HW > l && m.x - HW < r && m.y + HH > t && m.y - HH < b;
  function trapsStep(w, dt0) {
    for (const t of w.traps.slice()) {
      const q = tuzakYeri(w, t); if (!q) continue;
      const x = q.x, y = +q.y.toFixed(3), dt = inZone(w, x + 0.5, y + 0.5) ? dt0 * C.MAYIN_HIZ : dt0;
      t.age += dt; if (t.age < C.KURULMA) continue;
      if (t.kind === "arbalet") {
        if ((t.cd -= dt) > 0) continue;
        t.cd = C.ARBALET_ARALIK;
        if (!onuAcik(w, q, q.dir)) continue;
        w.arrows.push({ id: w.idc++, x: x + 0.5 + DX[q.dir] * 0.6, y: y + 0.5 + DY[q.dir] * 0.6, dir: q.dir, o: t.o });
        ev(w, "ok", { x, y });
      } else if (t.kind === "bomba") {
        if ((t.cd -= dt) > 0) continue;
        t.cd = C.BOMBA_ARALIK;
        if (!onuAcik(w, q, q.dir)) continue;
        const d = q.dir, v = C.BOMBA_HIZ; t.yan = -(t.yan || 1);      // yukarı bakan bir sağa bir sola atar
        w.bombs.push({ id: w.idc++, x: x + 0.5 + DX[d] * 0.8, y: y + 0.5 + DY[d] * 0.8, vx: d & 1 ? DX[d] * v : t.yan * v * 0.5, vy: d === 2 ? 0 : d === 0 ? -v * 1.7 : -v * 0.6, f: C.BOMBA_FITIL, o: t.o });
        ev(w, "at", { x, y });
      } else if (t.kind === "yumruk") {
        if (t.cd > 0) { t.cd -= dt; continue; }
        if (!onuAcik(w, q, q.dir)) continue;
        const d = q.dir, r = C.YUMRUK_MENZIL, l = x + (d === 1 ? 1 : d === 3 ? -r : 0.1), tt = y + (d === 2 ? 1 : d === 0 ? -r : 0.1);
        const hit = canli(w).filter(m => kutuda(m, l, tt, l + (d & 1 ? r : 0.8), tt + (d & 1 ? 0.8 : r)));
        if (!hit.length) continue;
        t.cd = C.YUMRUK_ARALIK; ev(w, "yumruk", { t: t.id, x, y, d });
        for (const m of hit) {
          m.vx = d & 1 ? DX[d] * C.YUMRUK_YATAY : m.vx * 0.3; m.vy = d === 0 ? -C.YUMRUK_DIKEY : d === 2 ? C.DUSME_TAVAN : -7;
          m.launch = 0.12; m.ground = false; m.jumping = false; m.coyote = 0; m.sui = 0; effect(w, m, t.o);
        }
      } else if (t.kind === "sicak") {
        if (t.age > C.KURULMA + C.SICAK_UYARI + C.SICAK_SURE) { w.traps.splice(w.traps.indexOf(t), 1); ev(w, "sondu", { x, y }); continue; }
        if (t.age > C.KURULMA + C.SICAK_UYARI) for (const m of canli(w)) if (kutuda(m, x - 0.05, y - 0.05, x + 1.05, y + 1.05)) kill(w, m, "sicak", t.o, -1);
      }
    }
    w.zones = w.zones.filter(z => (z.t -= dt0) > 0);
    w.arrows = w.arrows.filter(a => {
      const dt = inZone(w, a.x, a.y) ? dt0 * C.MAYIN_HIZ : dt0;
      a.x += DX[a.dir] * C.OK_HIZ * dt; a.y += DY[a.dir] * C.OK_HIZ * dt;
      for (const m of canli(w)) if (kutuda(m, a.x - 0.08, a.y - 0.08, a.x + 0.08, a.y + 0.08)) { kill(w, m, "ok", a.o, -1); ev(w, "carp", { x: +a.x.toFixed(2), y: +a.y.toFixed(2) }); return false; }
      if (a.x < 0 || a.x > w.W || a.y < 0 || a.y > w.H || eachSolid(w, a.x - 0.05, a.y - 0.05, a.x + 0.05, a.y + 0.05, yes)) { ev(w, "carp", { x: +a.x.toFixed(2), y: +a.y.toFixed(2) }); return false; }
      return true;
    });
  }

  const BR = 0.24; // bombanın yarıçapı
  function bombStep(w, dt0) {
    const dolu = (x, y) => x < BR || x > w.W - BR || y > w.H - BR || eachSolid(w, x - BR, y - BR, x + BR, y + BR, yes);
    w.bombs = w.bombs.filter(b => {
      const dt = inZone(w, b.x, b.y) ? dt0 * C.MAYIN_HIZ : dt0;
      b.f -= dt;
      if (b.f <= 0 || dolu(b.x, b.y)) { patlat(w, b); return false; }   // fitil bitti ya da taşın altında kaldı
      b.vy = Math.min(12, b.vy + C.BOMBA_YERCEKIMI * dt);
      if (dolu(b.x + b.vx * dt, b.y)) b.vx *= -0.5; else b.x += b.vx * dt;
      if (dolu(b.x, b.y + b.vy * dt)) { b.vy = b.vy > 1.5 ? -b.vy * 0.4 : 0; b.vx *= 0.82; } else b.y += b.vy * dt;
      return true;
    });
  }
  function patlat(w, b) {
    ev(w, "patla", { x: +b.x.toFixed(2), y: +b.y.toFixed(2) });
    for (const m of canli(w)) {
      const dx = Math.max(0, Math.abs(m.x - b.x) - HW), dy = Math.max(0, Math.abs(m.y - b.y) - HH);
      if (dx * dx + dy * dy < C.BOMBA_ALAN * C.BOMBA_ALAN) kill(w, m, "bomba", b.o, -1);
    }
  }

  // ---------- Ana adım (yalnızca odayı kuran) ----------
  function step(w, masks, dt) {
    w.tick++;
    while (w.ev.length && w.ev[0].t < w.tick - 60) w.ev.shift();
    if (w.phase === "son") return;
    if (w.phase === "geri") {
      w.geri -= dt;
      for (const m of w.players) if (!m.god) minionStep(w, m, masks[m.id] & ~T.ASAGI, dt);
      if (w.geri <= 0) { w.phase = "oyun"; ev(w, "basla", {}); }
      return;
    }
    w.time += dt;
    // GOD'lar
    for (let g = 0; g < w.gods.length; g++) {
      const god = w.gods[g], mks = Array.isArray(masks[god]) ? masks[god] : [masks[god] | 0];   // ağdan 0, 1 ya da 2+ girdi gelebilir
      let p = w.pieces[g];
      if (!p) {
        if ((w.wait[g] -= dt) > 0 || w.clear || w.falling) continue;
        const type = w.next[g], n = SEKIL[type][0];
        p = { god, type, rot: 0, x: Math.round(w.W * (g + 0.5) / w.gods.length - n / 2), y: 0, id: w.idc++, soft: false, vx: 0, fx: 0, bek: 0, ara: 0, cak: 0, cb: 0, cv: 0 };
        if (!fits(w, p, p.x, 0, 0, true)) { ev(w, "doldu", {}); bitir(w, "minyon"); return; }
        if (!fits(w, p, p.x, 0, 0)) continue;                 // doğma yerinde diğer GOD'un taşı var
        w.pieces[g] = p; w.next[g] = cek(w, g); sikisan(w, p);
        continue;
      }
      for (const mk of mks) godKomut(w, p, mk, dt);
      if (pieceFall(w, p, dt, mks.length ? !!(mks[mks.length - 1] & T.ASAGI) : p.soft)) lock(w, g);
    }
    alanlar(w);
    if (w.clear && (w.clear.t -= dt) <= 0) removeRows(w);
    rowsFall(w, dt);
    for (const m of w.players) if (!m.god) {
      if (m.alive) { minionStep(w, m, masks[m.id] | 0, dt); if (m.alive) { nefes(w, m, dt); if (m.alive) m.score += C.PUAN_SANIYE * dt; } }
      else ghostStep(w, m, masks[m.id] | 0, dt);
    }
    trapsStep(w, dt); bombStep(w, dt);
    if ((w.itemT -= dt) <= 0) { w.itemT = w.itemAra; esyaDogur(w); }
    // Bitiş: yaşayan minyon kalmadı. Dirilme hakkı olan hayalet ya da kenarda alınabilecek kalp varsa kısa bir süre tanınır.
    if (w.players.some(m => m.alive)) w.sonSans = 0;
    else if (w.sonSans > 0) { if ((w.sonSans -= dt) <= 0) bitir(w, "god"); }
    else if (C.SON_SANS > 0 && (w.players.some(m => m.canRevive) || w.items.some(i => i.kind === KALP))) { w.sonSans = C.SON_SANS; ev(w, "sonsans", {}); }
    else bitir(w, "god");
  }
  function bitir(w, kim) {
    w.phase = "son";
    const s = w.players.filter(m => !m.god).sort((a, b) => b.score - a.score || b.kills - a.kills).map(m => m.id);
    w.sonuc = { kim, sira: s, sure: w.time };
    ev(w, "bitti", { kim });
  }
  // ---------- Tahmin adımı (odaya katılanlar): yalnızca taşlar, inen satırlar ve kendi karakteri ----------
  function clientStep(w, me, mask, dt) {
    w.tick++;
    const m = w.players[me];
    if (w.phase === "oyun") {
      for (let g = 0; g < w.gods.length; g++) {
        const p = w.pieces[g]; if (!p) continue;
        const mine = w.gods[g] === me;
        if (mine) godKomut(w, p, mask, dt);
        pieceFall(w, p, dt, mine ? !!(mask & T.ASAGI) : p.soft);
      }
      alanlar(w); rowsFall(w, dt);
      w.time += dt;
    }
    if (!m || m.god || w.phase === "son") return;
    if (m.alive) minionStep(w, m, w.phase === "geri" ? mask & ~T.ASAGI : mask, dt); else ghostStep(w, m, mask, dt);
  }

  // ---------- Ağ paketi ----------
  const r2 = v => Math.round(v * 100), r3 = v => Math.round(v * 1000);
  const yerPaket = t => (t.tp ? [t.cx, t.cy, t.dir, t.tp, t.h] : [t.cx, t.cy, t.dir]), yerAc = a => ({ cx: a[0], cy: a[1], dir: a[2], tp: a[3] || 0, h: a[4] || 0 });
  function pack(w, yavas, izgara) {
    const s = {
      k: w.tick, h: w.phase === "geri" ? 0 : w.phase === "oyun" ? 1 : 2, z: w.phase === "geri" ? r2(w.geri) : r2(w.time),
      p: w.players.map(m => m.god ? 0 : [(m.alive ? 1 : 0) | (m.ground ? 2 : 0) | (m.canRevive ? 4 : 0) | (m.face > 0 ? 8 : 0) | (m.stun > 0 ? 16 : 0) | (m.sui > 0 ? 32 : 0) | (m.launch > 0 || m.noctl ? 64 : 0) | (m.wall ? 128 : 0),
        r2(m.x), r2(m.y), Math.round(m.vx * 10), Math.round(m.vy * 10), m.carry, Math.round(m.air * 10), Math.round(m.kan * 20)].concat(m.aim ? yerPaket(m.aim) : [])),
      t: w.pieces.map(p => p ? [p.id, p.type, p.rot, p.x, r3(p.y), p.soft ? 1 : 0, r3(p.vx), r3(p.fx), p.bek, r3(p.ara)].concat(p.cak ? [1, r3(p.cb), r3(p.cv)] : []) : 0),
      o: w.arrows.map(a => [a.id, r2(a.x), r2(a.y), a.dir, a.o])
    };
    if (w.bombs.length) s.u = w.bombs.map(b => [b.id, r2(b.x), r2(b.y), r2(b.f), b.o]);
    if (w.sonSans > 0) s.l = r2(w.sonSans);
    if (w.clear) s.c = [w.clear.rows, r2(w.clear.t)];
    if (w.falling) s.f = Array.from(w.off, r2);
    if (yavas) {
      s.y = {
        s: w.players.map(m => [Math.floor(m.score), m.kills, m.assists, m.killedBy, m.lines, m.assistTop, m.bot ? 1 : 0]), n: w.next,
        i: w.items.map(i => [i.id, i.kind, r2(i.x), r2(i.y)]),
        t: w.traps.map(t => [t.id, TUR.indexOf(t.kind), t.o, r2(t.age)].concat(yerPaket(t))),
        b: w.zones.map(z => [z.id, r2(z.x), r2(z.y), r2(z.t), z.o].concat(z.tp ? [z.tp, z.h] : []))
      };
      if (w.sonuc) s.y.r = w.sonuc;
    }
    if (izgara) { s.g = Array.from(w.grid).join(""); s.q = Array.from(w.pid, i => (i % 36).toString(36)).join(""); }   // q: hangi kare hangi taşın (çizim için)
    return s;
  }
  function packMe(m) { // kendi karakterinin tahmin için gereken tam durumu
    return [r3(m.x), r3(m.y), r3(m.vx), r3(m.vy), m.lastWall, r3(m.coyote), r3(m.jbuf), r3(m.lock), r3(m.stun), r3(m.launch), m.noctl ? 1 : 0, m.jumping ? 1 : 0, m.prev, r3(m.sui), m.ice ? 1 : 0, r3(m.kan), m.kanOk ? 1 : 0, r3(Math.max(0, m.blokT)), m.tgt ? yerPaket(m.tgt) : 0];
  }
  function unpack(w, s, me, mine) {
    w.tick = s.k; w.phase = ["geri", "oyun", "son"][s.h]; if (s.h) w.time = s.z / 100; else w.geri = s.z / 100;
    if (s.g) { for (let i = 0; i < w.grid.length; i++) { w.grid[i] = +s.g[i]; if (s.q) w.pid[i] = parseInt(s.q[i], 36); } grid(w); }
    w.sonSans = s.l ? s.l / 100 : 0;
    w.bombs = (s.u || []).map(a => ({ id: a[0], x: a[1] / 100, y: a[2] / 100, f: a[3] / 100, o: a[4] }));
    w.clear = s.c ? { rows: s.c[0], t: s.c[1] / 100 } : null;
    w.falling = !!s.f; for (let j = 0; j < w.H; j++) w.off[j] = s.f ? s.f[j] / 100 : 0;
    s.p.forEach((a, i) => {
      if (!a) return;
      const m = w.players[i], f = a[0];
      m.alive = !!(f & 1); m.ground = !!(f & 2); m.canRevive = !!(f & 4); m.face = f & 8 ? 1 : -1; m.stunned = !!(f & 16); m.suiing = !!(f & 32); m.flying = !!(f & 64); m.wall = f & 128 ? 1 : 0;
      m.x = a[1] / 100; m.y = a[2] / 100; m.vx = a[3] / 10; m.vy = a[4] / 10; m.carry = a[5]; m.air = a[6] / 10;
      m.aim = a.length > 8 ? yerAc(a.slice(8)) : null; if (i !== me) m.kan = a[7] / 20;
      if (i !== me) { m.stun = f & 16 ? 1 : 0; m.sui = f & 32 ? Math.min(C.INTIHAR, (m.sui || 0) + 0.05) : 0; m.launch = 0; m.noctl = !!(f & 64); }
    });
    if (mine) {
      const m = w.players[me], a = mine;
      Object.assign(m, { x: a[0] / 1000, y: a[1] / 1000, vx: a[2] / 1000, vy: a[3] / 1000, lastWall: a[4], coyote: a[5] / 1000, jbuf: a[6] / 1000, lock: a[7] / 1000, stun: a[8] / 1000, launch: a[9] / 1000, noctl: !!a[10], jumping: !!a[11], prev: a[12], sui: a[13] / 1000, ice: !!a[14], kan: a[15] / 1000, kanOk: !!a[16], blokT: a[17] / 1000, tgt: a[18] ? yerAc(a[18]) : null });
    }
    w.pieces = s.t.map((a, g) => a ? { id: a[0], type: a[1], rot: a[2], x: a[3], y: a[4] / 1000, soft: !!a[5], vx: a[6] / 1000, fx: a[7] / 1000, bek: a[8], ara: a[9] / 1000, cak: a[10] || 0, cb: (a[11] || 0) / 1000, cv: (a[12] || 0) / 1000, god: w.gods[g] } : null);
    w.arrows = s.o.map(a => ({ id: a[0], x: a[1] / 100, y: a[2] / 100, dir: a[3], o: a[4] }));
    if (s.y) {
      s.y.s.forEach((a, i) => { const m = w.players[i]; m.score = a[0]; m.kills = a[1]; m.assists = a[2]; m.killedBy = a[3]; m.lines = a[4]; m.assistTop = a[5]; m.bot = !!a[6]; });
      w.next = s.y.n;
      w.items = s.y.i.map(a => ({ id: a[0], kind: a[1], x: a[2] / 100, y: a[3] / 100 }));
      w.traps = s.y.t.map(a => ({ id: a[0], kind: TUR[a[1]], o: a[2], age: a[3] / 100, pid: 0, ...yerAc(a.slice(4)) }));
      w.zones = s.y.b.map(a => ({ id: a[0], x: a[1] / 100, y: a[2] / 100, t: a[3] / 100, o: a[4], tp: a[5] || 0, h: a[6] || 0 }));
      if (s.y.r) w.sonuc = s.y.r;
    }
  }

  Object.assign(UTM, { yeniDunya, step, clientStep, pack, packMe, unpack, inZone, trapAt, tuzakYeri, minyonBos: free, DX, DY, kill, HW, HH });
})();
