/* Kural testleri: node tools/kural-testi.js */
require("../js/config.js"); require("../js/sim.js");
const U = globalThis.UTM, C = U.CFG, K = U.TUS, dt = 1 / 60;
let ok = 0, bad = 0;
const t = (ad, v, ek) => { v ? ok++ : bad++; console.log((v ? "  tamam  " : "  HATA   ") + ad + (ek !== undefined ? "  [" + ek + "]" : "")); };
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function dunya(n, gods) {
  const w = U.yeniDunya({ players: Array.from({ length: n }, (_, i) => ({ name: "P" + i, ch: i })), gods: gods || [0], W: 10 + (n - 3) * 2, rnd });   // testlerin haritası lobi ayarından bağımsız
  w.phase = "oyun"; w.wait = w.wait.map(() => 1e9); w.itemT = 1e9; return w;
}
const blok = (w, x, y, c = 1, pid = 900) => { w.grid[y * w.W + x] = c; w.pid[y * w.W + x] = pid; };
const sutun = (w, x, h, pid) => { for (let i = 0; i < h; i++) blok(w, x, w.H - 1 - i, 1, pid); };
const koy = (w, m, x, y) => { Object.assign(m, { x, y, vx: 0, vy: 0, ground: false, prev: 0 }); };
const run = (w, masks, s) => { for (let i = 0; i < Math.round(s * 60); i++) U.step(w, typeof masks === "function" ? masks(i) : masks, dt); };
const tas = (w, type, x, y, rot = 0) => (w.pieces[0] = { god: w.gods[0], type, rot, x, y, id: 5000, soft: false, vx: 0, fx: 0, bek: 0, ara: 0 });
const uzak = (w, i) => koy(w, w.players[i], w.W - 0.5, 20);   // diğer minyonu güvenli köşeye

{ // zıplama
  for (const [h, beklenen] of [[1, 1], [3, 1], [4, 1], [5, 0]]) {
    const w = dunya(3), m = w.players[1]; koy(w, w.players[2], 0.5, 20);
    for (let x = 5; x < 10; x++) sutun(w, x, h, 900 + x); U.gridDegisti(w);
    koy(w, m, 3.5, w.H - U.HH);
    let ust = false;
    for (let i = 0; i < 400; i++) { U.step(w, [0, K.SAG | (i % 60 < 40 && i > 20 ? K.YUKARI : 0)], dt); if (m.ground && m.y < w.H - h - 0.3 && m.x > 5) ust = true; }
    t(h + " karelik duvarın üstüne " + (beklenen ? "çıkar" : "çıkamaz (walljump denese de)"), ust === !!beklenen);
  }
}
{ // tek duvarda tırmanamaz, yakın iki duvarda tırmanır
  const tirman = (gap) => {
    const w = dunya(9, [0, 8]), m = w.players[1]; for (let i = 2; i < 8; i++) koy(w, w.players[i], 0.5, 21);
    sutun(w, 8, 18, 901); sutun(w, 9 + gap, 18, 902); U.gridDegisti(w);
    koy(w, m, 9 + gap - 0.4, w.H - U.HH); let en = 99, yon = K.SAG, bas = 0;
    for (let i = 0; i < 1200; i++) {
      let mk = yon;
      if (m.ground) { if (i % 2) mk |= K.YUKARI; }
      else if (m.wall && m.wall !== m.lastWall && m.vy > -3) { mk |= i % 2 ? K.YUKARI : 0; }
      else if (m.jumping) mk |= K.YUKARI;
      const lw = m.lastWall; U.step(w, [0, mk], dt); if (m.lastWall !== lw && m.lastWall) yon = m.lastWall > 0 ? K.SOL : K.SAG;
      en = Math.min(en, m.y);
    }
    return +(w.H - en).toFixed(1);
  };
  const r = {}; for (const g of [1, 2, 3, 4, 5, 6, 7, 8]) r[g] = tirman(g);
  t("yakın iki duvar arasında sınırsız tırmanır (2-4 kare)", r[2] > 17 && r[3] > 17 && r[4] > 17, JSON.stringify(r));
  t("uzak duvarlarda tırmanamaz (8 kare)", r[8] < 8);
}
{ // ezilme ve itme
  let w = dunya(3), m = w.players[1]; uzak(w, 2); koy(w, m, 4.5, w.H - U.HH); tas(w, 2, 4, 17); run(w, [0], 3);
  t("üstüne taş düşen minyon ölür", !m.alive); t("ölüm GOD'un hanesine yazılır", w.players[0].kills === 1);
  w = dunya(3); m = w.players[1]; uzak(w, 2); koy(w, m, 4.5, 21.5); tas(w, 2, 2, 19.5); U.step(w, [K.G_SAG], dt);
  t("yandan gelen taş iter", m.alive && m.x > 5, m.x.toFixed(2));
  w = dunya(3); m = w.players[1]; uzak(w, 2); sutun(w, 5, 5); U.gridDegisti(w); koy(w, m, 4.5, 21.5); tas(w, 2, 2, 19.5); U.step(w, [K.G_SAG], dt);
  t("itecek yer yoksa ezer", !m.alive);
  w = dunya(3); uzak(w, 1); uzak(w, 2); tas(w, 2, 3, 20); U.step(w, [K.G_SAG], dt); U.step(w, [0], dt);
  t("yere değen taş artık oynatılamaz", !w.pieces[0]);
  w = dunya(3); m = w.players[1]; uzak(w, 2); tas(w, 2, 4, 8); koy(w, m, 5, 7.4); run(w, [0], 2);
  t("düşen taşın üstüne binebilir", m.alive && m.ground && Math.abs(m.y + U.HH - w.pieces[0].y) < 0.1);
  const x0 = m.x; U.step(w, [K.G_SAG], dt); t("üstündeki minyon taşla birlikte kayar", Math.abs(m.x - x0 - 1) < 0.05);
}
{ // boğulma
  const w = dunya(3), m = w.players[1]; uzak(w, 2);
  for (const [x, y] of [[3, 21], [3, 20], [4, 19], [5, 19], [6, 20], [6, 21], [3, 19], [6, 19]]) blok(w, x, y); U.gridDegisti(w);
  koy(w, m, 4.5, 21.5); run(w, [0], 4.8); const a = m.alive; run(w, [0], 0.4);
  t("4 karelik kapalı odada 5 saniyede boğulur", a && !m.alive);
}
{ // büyük oda
  const w = dunya(3), m = w.players[1]; uzak(w, 2);
  for (const [x, y] of [[3, 21], [3, 20], [3, 19], [4, 19], [5, 19], [6, 19], [7, 19], [7, 20], [7, 21], [6, 20]]) blok(w, x, y); U.gridDegisti(w);
  koy(w, m, 4.5, 21.5); run(w, [0], 8); t("5 karelik kapalı odada boğulmaz", m.alive && w.oda[21 * w.W + 4] === 5 && m.air === C.BOGULMA);
}
{ // Space: blok koyma
  let w = dunya(3), m = w.players[1]; uzak(w, 2); koy(w, m, 4.5, 21.57); run(w, [0, K.BOSLUK], 1.9); t("Space artık zıplatmaz, 2 sn dolmadan blok gelmez", Math.abs(m.y - 21.57) < 0.01 && !w.grid[21 * w.W + 4]);
  run(w, [0, K.BOSLUK], 0.2); t("2 sn basılı tutunca blok gelir, minyon üstüne çıkar", w.grid[21 * w.W + 4] === 8 && m.ground && Math.abs(m.y - (21 - U.HH)) < 0.02, m.y.toFixed(2));
  run(w, [0, K.BOSLUK], 2.05); t("basılı tutmaya devam edince üst üste koyar", w.grid[20 * w.W + 4] === 8 && Math.abs(m.y - (20 - U.HH)) < 0.02);
  w = dunya(3); m = w.players[1]; uzak(w, 2); koy(w, m, 4.5, 21.57); run(w, [0, K.BOSLUK], 1.5); run(w, [0, K.BOSLUK | K.SAG], 0.05); run(w, [0, K.BOSLUK], 1); t("kıpırdayınca baştan başlar", !w.grid.some(v => v) && m.kan < 1.2);
  w = dunya(3); m = w.players[1]; uzak(w, 2); blok(w, 3, 20); blok(w, 4, 20); blok(w, 5, 20); U.gridDegisti(w); koy(w, m, 4.5, 21.57); run(w, [0, K.BOSLUK], 2.2); t("tepesi kapalıysa blok konmaz", !w.grid[21 * w.W + 4] && m.alive);
  w = dunya(4); m = w.players[1]; uzak(w, 3); koy(w, m, 4.5, 21.57); koy(w, w.players[2], 4.3, 21.57); run(w, [0, K.BOSLUK], 2.1); t("aynı karedeki diğer minyon da üste çıkar, ezilmez", w.players[2].alive && w.players[2].y < 21 && w.grid[21 * w.W + 4] === 8);
  w = dunya(3); m = w.players[1]; koy(w, w.players[2], 0.5, 15); for (let x = 0; x < 10; x++) if (x !== 4) blok(w, x, 21); U.gridDegisti(w); koy(w, m, 4.5, 21.57); run(w, [0, K.BOSLUK], 2.05); const c = !!w.clear; run(w, [0], 1); t("minyon bloğu satırı doldurursa satır silinir", c && !w.grid.some(v => v));
}
{ // satır silme
  const w = dunya(3), m = w.players[1]; uzak(w, 2); koy(w, w.players[2], 0.5, 18);
  for (let x = 0; x < 10; x++) if (x < 4 || x > 7) blok(w, x, 21, 2, 901);
  for (let x = 0; x < 3; x++) blok(w, x, 20, 3, 902);
  w.traps.push({ id: 1, kind: "buz", cx: 0, cy: 21, dir: 0, o: 2, age: 5, cd: 0, pid: 901 }, { id: 2, kind: "buz", cx: 1, cy: 20, dir: 0, o: 2, age: 5, cd: 0, pid: 902 });
  U.gridDegisti(w); koy(w, m, 1.5, 20 - U.HH); tas(w, 1, 4, 19.5); run(w, [0], 1.6);
  t("dolu satır silinir, üstteki iner", w.grid[21 * 10] === 3 && !w.grid[21 * 10 + 5]);
  t("silinen satırdaki tuzak gider, üstteki kalır", w.traps.length === 1 && w.traps[0].cy === 21);
  t("bloğun üstündeki minyon onunla iner", m.alive && Math.abs(m.y - (21 - U.HH)) < 0.02);
}
{ // intihar
  const w = dunya(4), m = w.players[1]; run(w, [0, K.ASAGI], 1.4); const a = m.alive; run(w, [0, K.ASAGI], 0.2);
  t("S'ye 1,5 sn basınca ölür, kimse puan almaz", a && !m.alive && w.players[0].kills === 0);
}
const olur = (w, i) => { w.players[i].alive = false; w.players[i].killedBy = -1; };
{ // hayalet: tek tuş akışı
  const w = dunya(4), h = w.players[1], m = w.players[2]; olur(w, 1);
  for (let x = 3; x < 6; x++) blok(w, x, 21, 1, 901); blok(w, 7, 21, 1, 903); U.gridDegisti(w); uzak(w, 3); koy(w, m, 9.5, 21);
  w.items.push({ id: 9, kind: 0, x: -2, y: 10 }); koy(w, h, -2, 10.5);
  U.step(w, [0, K.BOSLUK], dt); t("Space tuzağı alır", h.carry === 0 && !w.items.length); U.step(w, [0, 0], dt);
  koy(w, h, 4.5, 15); U.step(w, [0, K.BOSLUK], dt); t("menzilde blok yoksa koyamaz", !h.aim && h.carry === 0); U.step(w, [0, 0], dt);
  koy(w, h, 4.5, 19.6); U.step(w, [0, K.BOSLUK], dt); t("basılı tutunca en yakın bloğu seçer", h.aim && h.aim.cx === 4 && h.aim.dir === 0);
  U.step(w, [0, K.BOSLUK | K.SAG], dt); t("basılıyken D yönü sağa çevirir, hayalet yerinde kalır", h.aim.dir === 1 && Math.abs(h.x - 4.5) < 0.05);
  U.step(w, [0, 0], dt); t("bırakınca tuzak kurulur", w.traps.length === 1 && w.traps[0].dir === 1 && h.carry < 0);
  h.carry = 1; koy(w, h, 4.5, 19.6); U.step(w, [0, K.BOSLUK], dt); t("dolu kareye değil, aynı parçanın yanındaki karesine konur", h.aim && h.aim.cx !== 4 && h.aim.cx < 6); U.step(w, [0, 0], dt); t("aynı parçada iki tuzak olur", w.traps.length === 2);
  koy(w, h, -9, 5); run(w, [0, K.SOL], 1); t("hayalet harita dışına çıkar ama ekrandan çıkamaz", h.x === -C.KENAR + 0.5);
}
{ // arbalet, puan, revenge, diriliş
  const w = dunya(5), a = w.players[1], b = w.players[2]; uzak(w, 3); uzak(w, 4); koy(w, w.players[3], 0.5, 5); w.players[3].noctl = false;
  olur(w, 1); blok(w, 2, 21, 1, 901); blok(w, 2, 20, 1, 901); U.gridDegisti(w); koy(w, a, 5, 10);
  w.traps.push({ id: 1, kind: "arbalet", cx: 2, cy: 20, dir: 1, o: 1, age: 0, cd: 0.4, pid: 901 }); blok(w, 6, 21, 1, 905); U.gridDegisti(w); koy(w, b, 6.5, 20.5);
  run(w, [0], 0.9); const y1 = b.alive; run(w, [0], 1.2);
  t("arbalet 1 sn kurulur, sonra vurup öldürür", y1 && !b.alive && a.kills === 1); t("kill 30 puan", a.score === 30, a.score); t("kill alan hayalet dirilme hakkı kazanır", a.canRevive);
  w.traps = []; koy(w, a, 2.5, 20.5); U.step(w, [0, K.BOSLUK], dt); t("blok içinde dirilemez", !a.alive); U.step(w, [0, 0], dt);
  koy(w, a, 4.5, 14); U.step(w, [0, K.BOSLUK], dt); t("Space ile dirilir", a.alive); run(w, [0, K.SAG], 0.2); t("havadayken kontrol yok", Math.abs(a.x - 4.5) < 0.01); run(w, [0], 0.6); t("yere inince kısa stun", a.ground && a.stun > 0 || a.stun <= 0 && !a.noctl);
  w.traps.push({ id: 3, kind: "sicak", cx: 2, cy: 20, dir: 0, o: 2, age: 0, cd: 0, pid: 901 }); run(w, [0], 1); koy(w, a, 2.5, 19.5); run(w, [0], 0.9); const y2 = a.alive; run(w, [0], 0.4);
  t("sıcak zemin 1 sn uyarır, sonra yakar", y2 && !a.alive); t("revenge: 30 + 60", Math.round(b.score) >= 90, b.score.toFixed(1)); run(w, [0], 5); t("sıcak zemin söner ve kaybolur", !w.traps.length);
}
{ // asistler
  const w = dunya(5), h = w.players[1]; olur(w, 1); for (const i of [2, 3, 4]) uzak(w, i);
  for (let k = 0; k < 2; k++) { const m = w.players[2]; m.alive = true; m.eff = { 1: w.time + 1 }; U.kill(w, m, "ezilme", -1, 0); }
  const h2 = h.canRevive, s = h.score; const m = w.players[3]; m.eff = { 1: w.time + 1 }; U.kill(w, m, "ezilme", -1, 0);
  t("GOD'un öldürdüğünden de asist gelir, 3 asist diriltir", !h2 && h.canRevive, "puan " + h.score);
}
{ // yumruk
  const w = dunya(4), m = w.players[2]; olur(w, 1); uzak(w, 3); blok(w, 0, 21, 1, 901); U.gridDegisti(w); koy(w, m, 2, 21.5);
  w.traps.push({ id: 1, kind: "yumruk", cx: 0, cy: 21, dir: 1, o: 1, age: 2, cd: 0, pid: 901 }); run(w, [0], 0.05); t("yumruk iter", m.vx > 10); let st = 0; for (let i = 0; i < 90; i++) { U.step(w, [0], dt); if (m.stun > 0) st++; }
  t("yumruktan sonra yere düşünce 0,2 sn stun", st >= 11 && st <= 13, st + " kare"); U.kill(w, m, "ezilme", -1, 0); t("yumruktan sonraki ölüm asist sayılır", w.players[1].score === 10);
}
{ // buz
  const w = dunya(4), m = w.players[2]; uzak(w, 3); uzak(w, 1); for (let i = 0; i < 6; i++) blok(w, 4, 21 - i, 1, 901 + i); U.gridDegisti(w);
  for (let i = 0; i < 6; i++) w.traps.push({ id: i, kind: "buz", cx: 4, cy: 21 - i, dir: 0, o: 1, age: 2, cd: 0, pid: 901 + i });
  koy(w, m, 5.36, 21.5); let en = 99; for (let i = 0; i < 200; i++) { U.step(w, [0, 0, K.SOL | (i % 20 < 14 ? K.YUKARI : 0)], dt); en = Math.min(en, m.y); }
  t("buzda walljump yok", m.lastWall === 0 && 21.57 - en < 4.4, (21.57 - en).toFixed(2));
}
{ // mayın
  const w = dunya(4), m = w.players[2]; olur(w, 1); uzak(w, 3); for (let x = 4; x < 6; x++) blok(w, x, 21, 1, 901); U.gridDegisti(w); koy(w, m, 6.5, 21.5);
  const h = w.players[1]; h.alive = false; h.carry = U.TUR.indexOf("mayin"); koy(w, h, 4.5, 20.2); U.step(w, [0, K.BOSLUK], dt); U.step(w, [0, 0], dt);
  t("mayın duran bloğa konduğu an çalışır", w.zones.length === 1 && !w.traps.length && h.carry < 0); const x0 = m.x; run(w, [0, 0, K.SOL], 0); const z = w.zones[0];
  run(w, i => [0, 0, i % 2 ? 0 : 0], 0.2); koy(w, m, 6.4, 21.57); m.ground = true; run(w, [0, 0, K.SAG], 0.1); t("alanda minyon yavaşlar", m.x - 6.4 < 0.35, (m.x - 6.4).toFixed(2)); run(w, [0], 5); t("alan 5 sn sonra kapanır", !w.zones.length);
}
{ // bitiş
  let w = dunya(3); U.kill(w, w.players[1], "ezilme", -1, 0); U.step(w, [0], dt); const a = w.phase; U.kill(w, w.players[2], "ezilme", -1, 0); U.step(w, [0], dt);
  t("son minyon ölünce GOD kazanır", a === "oyun" && w.phase === "son" && w.sonuc.kim === "god");
  w = dunya(4); for (let y = 2; y < 22; y++) for (let x = 3; x < 7; x++) blok(w, x, y, 1, y); for (const i of [1, 2, 3]) koy(w, w.players[i], 0.5 + i * 0.1, 21); U.gridDegisti(w); w.players[3].score = 50; olur(w, 3); w.wait = [0]; run(w, [0], 20);
  t("alan dolunca hayattaki varsa minyonlar kazanır, sıralama puana göre", w.phase === "son" && w.sonuc.kim === "minyon" && w.sonuc.sira.length === 3, w.phase + " " + JSON.stringify(w.sonuc && w.sonuc.sira));
  t("8+ kişide 2 GOD", C.godSayisi(8) === 2); t("açılış ayarları 10 × 20, dakikada 23 eşya", C.genislik(6) === 10 && C.genislik(12) === 10 && C.YUKSEKLIK === 20 && C.esyaDakika(6) === 23);
}
{ // hiç minyon kalmayınca 5 sn
  const kur = () => { const w = dunya(3), h = w.players[1]; olur(w, 1); koy(w, h, 4.5, 15); return [w, h, w.players[2]]; };
  let [w, h, m] = kur(); U.kill(w, m, "ok", 1, -1); U.step(w, [0], dt); const a = w.phase === "oyun" && w.sonSans === 5; run(w, [0], 4.5); U.step(w, [0, K.BOSLUK], dt); U.step(w, [0], dt);
  t("hiç minyon kalmayınca hakkı olan 5 sn içinde dirilip oyunu sürdürür", a && h.alive && w.phase === "oyun" && w.sonSans === 0);
  [w, h, m] = kur(); h.canRevive = true; U.kill(w, m, "ezilme", -1, 0); run(w, [0], 4.8); const b = w.phase; run(w, [0], 0.4); t("son minyonu GOD öldürse de süre tanınır, dolunca GOD kazanır", b === "oyun" && w.phase === "son" && w.sonuc.kim === "god");
  [w, h, m] = kur(); U.kill(w, m, "ezilme", -1, 0); U.step(w, [0], dt); t("dirilme hakkı olan kimse yoksa beklemeden biter", w.phase === "son");
}
{ // GOD ivme ve fren
  const w = dunya(9, [0, 8]); for (let i = 1; i < 8; i++) koy(w, w.players[i], 0.5 + i * 0.01, 21);
  const p = tas(w, 2, 2, 1); U.step(w, [K.G_SAG], dt); for (let i = 0; i < 20; i++) U.step(w, [0], dt); t("tek basış tam 1 kare kaydırır", p.x === 3 && p.vx === 0);
  const z = []; p.y = 1; for (let i = 0; i < 150; i++) { const x = p.x; U.step(w, [K.SAG | (i ? 0 : K.G_SAG)], dt); if (p.x !== x) z.push(i); }
  t("basılı tutunca giderek hızlanır", z[1] - z[0] > z[2] - z[1] && z[2] - z[1] > z[6] - z[5] && z[6] - z[5] >= 12, "kareler arası adım: " + z.slice(1).map((v, i) => v - z[i]).join(","));
  p.x = 8; p.vx = C.YAN_TAVAN; p.fx = 0; p.ara = 0; p.y = 1; let d = 0, en = 8; while (p.vx > 0 && d < 200) { U.step(w, [K.SOL | (d ? 0 : K.G_SOL)], dt); d++; en = Math.max(en, p.x); }
  { const p2 = tas(w, 2, 2, 1); for (let i = 0; i < 60; i++) U.step(w, [i % 4 ? 0 : K.G_SAG], dt); t("tuşa çok hızlı basmak hız kazandırmaz (1 sn'de en çok 4 kare)", p2.x - 2 <= 4, p2.x - 2 + " kare"); }
  t("tam hızdan ters yöne dönmeden önce fren yapar", d / 60 > 0.25 && d / 60 < 0.4 && p.vx < 0, (d / 60).toFixed(2) + " sn, " + (en - 8) + " kare kaydı");
}
{ // bombacı
  const w = dunya(5), m = w.players[2]; olur(w, 1); uzak(w, 3); uzak(w, 4); blok(w, 0, 21, 1, 901); U.gridDegisti(w); koy(w, m, 3.2, 21.5);
  w.traps.push({ id: 1, kind: "bomba", cx: 0, cy: 21, dir: 1, o: 1, age: 0.99, cd: 0.1, pid: 901 }); run(w, [0], 0.3); const at = w.bombs.length === 1; run(w, [0], 1.5); const y = m.alive; run(w, [0], 0.8);
  t("bombacı bomba atar, fitil bitince çevresini patlatır", at && y && !m.alive && !w.bombs.length); t("uzaktaki ölmez, kill tuzak sahibine yazılır", w.players[3].alive && w.players[1].kills === 1 && w.players[1].canRevive);
  let n = 0, son = 0; for (let i = 0; i < 60 * 12; i++) { U.step(w, [0], dt); for (const e of w.ev) if (e.i > son) { son = e.i; if (e.k === "at") n++; } } t("bombaları sürekli atar (12 sn'de 3)", n >= 3 && n <= 4, n);
}
{ // lobiden seçilen genişlik ve GOD sayısı
  const w = U.yeniDunya({ players: Array.from({ length: 6 }, (_, i) => ({ name: "P" + i, ch: i })), gods: [1, 3, 5], W: 15, H: 28, rnd }); w.phase = "oyun"; w.wait = [0, 0, 0]; run(w, [], 0.1);
  t("genişlik, yükseklik ve GOD sayısı lobiden gelir, her GOD kendi şeridinde başlar", w.W === 15 && w.H === 30 && w.pieces.every(Boolean) && w.pieces.map(p => p.god).join() === "1,3,5", w.pieces.map(p => p.x).join(","));
}
{ // kalp
  const KALP = U.TUR.indexOf("kalp"), w = dunya(4), h = w.players[1]; olur(w, 1); uzak(w, 2); uzak(w, 3); w.items.push({ id: 1, kind: KALP, x: -2, y: 10 }); koy(w, h, -2, 10.4);
  U.step(w, [0, K.BOSLUK], dt); t("kalbi alan hayalet dirilme hakkı kazanır", h.canRevive && h.carry < 0 && !w.items.length); U.step(w, [0, 0], dt);
  U.step(w, [0, K.BOSLUK], dt); t("harita dışında dirilemez", !h.alive && h.canRevive); U.step(w, [0, 0], dt); koy(w, h, 4.5, 12); U.step(w, [0, K.BOSLUK], dt); t("haritada Space ile doğar", h.alive && !h.canRevive);
  let en = 0; for (let i = 0; i < 400; i++) { w.itemT = 0; U.step(w, [0], dt); en = Math.max(en, w.items.filter(x => x.kind === KALP).length); } t("aynı anda en çok 1 kalp durur", en === 1);
  const v = dunya(3), g = v.players[1]; olur(v, 1); koy(v, g, -2, 10); v.items.push({ id: 1, kind: KALP, x: -2, y: 10 }); U.kill(v, v.players[2], "ezilme", -1, 0); run(v, [0], 1); const a = v.phase; U.step(v, [0, K.BOSLUK], dt); U.step(v, [0], dt); koy(v, g, 4.5, 12); U.step(v, [0, K.BOSLUK], dt); U.step(v, [0], dt);
  t("hiç minyon kalmasa da kenardaki kalp 5 sn içinde alınıp dirilinebilir", a === "oyun" && g.alive && v.phase === "oyun");
}
{ // eşya çıkış hızı
  const say = E => { const w = U.yeniDunya({ players: Array.from({ length: 6 }, (_, i) => ({ name: "P" + i, ch: i })), gods: [0], E, rnd }); w.phase = "oyun"; w.wait = [1e9]; w.items = []; run(w, [0], 60); return w.items.length; };
  const a = say(0), b = say(30), c = say(3); t("eşya çıkışı lobiden gelir (açılışta 23, sonra 30 ve 3)", Math.abs(a - 23) <= 2 && Math.abs(b - 30) <= 2 && Math.abs(c - 3) <= 1, [a, b, c].join(", "));
}
{ // hayalet, GOD'un indirdiği taşa tuzak takar
  const kur = (type, kind, x = 4, y = 6, rot = 0) => { const w = dunya(4), h = w.players[1]; uzak(w, 2); koy(w, w.players[3], 0.5, 21.5); h.alive = false; h.carry = U.TUR.indexOf(kind); const p = tas(w, type, x, y, rot); return { w, h, p }; };
  { const { w, h, p } = kur(2, "arbalet"); koy(w, h, 6.8, 6.6); U.step(w, [0, K.BOSLUK], dt); t("inen taş hedeflenir", h.aim && h.aim.tp === p.id);
    const y0 = h.y, p0 = p.y; run(w, [0, K.BOSLUK], 0.5); t("yer seçerken hayalet taşla birlikte iner", p.y > p0 + 0.2 && Math.abs(h.y - y0 - (p.y - p0)) < 0.05, (h.y - y0).toFixed(2));
    U.step(w, [0, K.BOSLUK | K.SAG], dt); U.step(w, [0, 0], dt); const tr = w.traps[0], q = U.tuzakYeri(w, tr); t("bırakınca taşa takılır", w.traps.length === 1 && tr.tp === p.id && h.carry < 0 && q.dir === 1);
    const d0 = q.dir; U.step(w, [K.G_DON], dt); t("taş dönünce tuzak da döner", U.tuzakYeri(w, tr).dir === (d0 + 1) % 4); U.step(w, [K.G_TERS], dt);
    let ok1 = false; for (let i = 0; i < 90 && !ok1; i++) { U.step(w, [0], dt); ok1 = w.arrows.length > 0; } t("taş inerken arbalet ok atar", ok1 && !!w.pieces[0]);
    const h1 = tr.h; run(w, [K.ASAGI], 8); const c = U.HUCRE[2][0][h1]; t("taş oturunca tuzak bloğun üstünde kalır", !tr.tp && w.grid[tr.cy * w.W + tr.cx] === 2 && tr.cy === w.H - 2 + c[1] && tr.dir === 1); }
  { const { w, p } = kur(1, "sicak", 4, 6), m = w.players[2]; w.traps.push({ id: 7, kind: "sicak", cx: -1, cy: -1, dir: 0, o: 1, age: 2.1, cd: 0, pid: 0, tp: p.id, h: 1 }); koy(w, m, 5.5, 7 - U.HH); run(w, [0], 0.1); t("inen taştaki sıcak zemin yakar, kill hayalete yazılır", !m.alive && w.players[1].kills === 1 && w.players[1].canRevive && !w.players[0].kills); }
  { const { w, h, p } = kur(3, "mayin", 4, 6); koy(w, h, 5.5, 8.4); U.step(w, [0, K.BOSLUK], dt); U.step(w, [0, 0], dt); const z = w.zones[0]; t("mayın inen taşta da konduğu an çalışır", !!z && z.tp === p.id && !w.traps.length && z.t > C.MAYIN_SURE - 0.1);
    const y0 = z.y, p0 = p.y; run(w, [0], 0.5); t("zaman alanı taşla birlikte iner", p.y > p0 + 0.3 && Math.abs(z.y - y0 - (p.y - p0)) < 0.01, (z.y - y0).toFixed(2)); const hx = h.x; run(w, [0, K.SAG], 0.2); t("hayaleti kendi mayını yavaşlatmaz", h.x - hx > 1.2, (h.x - hx).toFixed(2));
    const s = JSON.parse(JSON.stringify(U.pack(w, true, true))), v = U.yeniDunya({ auth: false, players: w.players.map(q => ({ name: q.name, ch: q.ch })), gods: [0], W: w.W }); U.unpack(v, s, 1, null); t("alan ağdan aynı gider", v.zones[0].tp === p.id && Math.abs(v.zones[0].y - z.y) < 0.02);
    p.y = 19.5; run(w, [0], 1.2); t("taş oturunca alan olduğu yerde kalır", !z.tp && z.y > 20 && w.zones.length === 1, z.y); }
  { const { w, p } = kur(1, "buz", 4, 6), m = w.players[2]; for (let i = 0; i < 4; i++) w.traps.push({ id: 20 + i, kind: "buz", cx: -1, cy: -1, dir: 0, o: 1, age: 2, cd: 0, pid: 0, tp: p.id, h: i }); koy(w, m, 5.5, 7 - U.HH); run(w, [0], 0.1); t("inen taştaki buz kaydırır", m.ground && m.ice); }
  { const { w, p } = kur(2, "bomba", 4, 6); w.traps.push({ id: 7, kind: "bomba", cx: -1, cy: -1, dir: 3, o: 1, age: 2, cd: 0, pid: 0, tp: p.id, h: 0 }, { id: 8, kind: "yumruk", cx: 2, cy: 3, dir: 0, o: 1, age: 2, cd: 0, pid: 0, tp: 0, h: 0 });
    run(w, [0], 0.05); t("inen taştaki bombacı bomba atar", w.bombs.length === 1);
    const s = JSON.parse(JSON.stringify(U.pack(w, true, true))), v = U.yeniDunya({ auth: false, players: w.players.map(q => ({ name: q.name, ch: q.ch })), gods: [0], W: w.W }); U.unpack(v, s, 1, null); const A = U.tuzakYeri(w, w.traps[0]), B = U.tuzakYeri(v, v.traps[0]);
    t("ağdan giden tuzak aynı yerde", B && A.x === B.x && Math.abs(A.y - B.y) < 0.01 && A.dir === B.dir && v.traps[1].cx === 2 && !v.traps[1].tp); }
}
{ // GOD Space ile taşı kilitleyip çakar
  const w = dunya(3), m = w.players[1]; uzak(w, 2); koy(w, m, 0.5, 21.5); const p = tas(w, 3, 4, 3); U.step(w, [K.G_CAK], dt); const y0 = p.y;
  run(w, i => [K.SAG | (i % 9 ? 0 : K.G_SAG | K.G_DON) | K.ASAGI], C.CAKMA_BEKLEME - 0.05); t("çakmadan önce taş havada durur", p.y === y0 && !!p.cak, p.y); t("kilitli taş kaymaz, dönmez", p.x === 4 && p.rot === 0);
  let s = 0, en = 0, o = p.y; while (w.pieces[0] === p && s < 300) { U.step(w, [K.G_SOL], dt); s++; en = Math.max(en, p.y - o); o = p.y; } t("sonra hızla iner ve oturur", s / 60 < 1.2 && p.x === 4 && w.grid[21 * w.W + 4] === 3, (s / 60).toFixed(2) + " sn"); t("inişte hızlanır", en > 0.45, (en * 60).toFixed(0) + " kare/sn");
  { const v = dunya(3), a = v.players[1]; uzak(v, 2); koy(v, a, 5.5, 21.57); tas(v, 2, 5, 6); U.step(v, [K.G_CAK], dt); run(v, [0], 0.55); const once = a.alive; run(v, [0], 1.2); t("altında kalan ezilir, kill GOD'a yazılır", once && !a.alive && v.players[0].kills === 1); }
  { const v = dunya(3), a = v.players[1]; uzak(v, 2); koy(v, a, 5.5, 21.57); tas(v, 2, 5, 6); U.step(v, [K.G_CAK], dt); run(v, [0, K.SOL], 1.8); t("bekleme süresinde kaçan kurtulur", a.alive); }
  { const v = dunya(3), q = tas(v, 1, 3, 4); uzak(v, 1); uzak(v, 2); U.step(v, [K.G_CAK], dt); run(v, [0], 0.7); const z = U.yeniDunya({ auth: false, players: v.players.map(k => ({ name: k.name, ch: k.ch })), gods: [0], W: v.W }); U.unpack(z, JSON.parse(JSON.stringify(U.pack(v, true, true))), 1, null); for (let i = 0; i < 6; i++) { U.step(v, [0], dt); U.clientStep(z, 1, 0, dt); } t("çakılma ağda aynı ilerler", z.pieces[0].cak && Math.abs(z.pieces[0].y - q.y) < 0.02, (z.pieces[0].y - q.y).toFixed(3)); }
}
console.log("\n" + ok + " tamam, " + bad + " hata"); process.exit(bad ? 1 : 0);
