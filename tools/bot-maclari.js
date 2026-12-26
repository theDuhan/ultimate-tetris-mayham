/* Botlarla hızlı denge ölçümü: node tools/bot-maclari.js [maç sayısı] */
require("../js/config.js"); require("../js/sim.js"); require("../js/bots.js");
const U = globalThis.UTM, C = U.CFG, N = +process.argv[2] || 60, dt = 1 / 60;
for (const n of [3, 4, 5, 6, 7, 8, 10, 12]) {
  let god = 0, sure = 0, neden = {}, diril = 0, rev = 0, asist = 0, tuzak = 0, satir = 0, max = 0, zaman = 0;
  for (let k = 0; k < N; k++) {
    const gc = C.godSayisi(n), gods = Array.from({ length: gc }, (_, i) => i);
    const w = U.yeniDunya({ players: Array.from({ length: n }, (_, i) => ({ name: "B" + i, ch: i, bot: true })), gods });
    const b = w.players.map(() => ({})); let sonEv = 0;
    for (let i = 0; i < 60 * 60 * 12 && w.phase !== "son"; i++) {
      U.step(w, w.players.map((m, j) => U.botTus(w, m, b[j], dt)), dt);
      for (const e of w.ev) if (e.i > sonEv) { sonEv = e.i; if (e.k === "olum") neden[e.c] = (neden[e.c] || 0) + 1; if (e.k === "diril") diril++; if (e.k === "revenge") rev++; if (e.k === "asist") asist++; if (e.k === "koy") tuzak++; if (e.k === "satir") satir += e.r.length; }
    }
    if (w.phase !== "son") zaman++; else if (w.sonuc.kim === "god") god++;
    sure += w.time; max = Math.max(max, w.time);
  }
  const f = v => (v / N).toFixed(1);
  console.log(`${String(n).padStart(2)} kişi | GOD kazanma %${String(Math.round(god / N * 100)).padStart(3)} | süre ort ${Math.round(sure / N)} sn, en uzun ${Math.round(max)} | satır ${f(satir)} tuzak ${f(tuzak)} diriliş ${f(diril)} revenge ${f(rev)} asist ${f(asist)}${zaman ? " | bitmeyen " + zaman : ""} | ölümler ${Object.entries(neden).map(([a, b]) => a + " " + f(b)).join(", ")}`);
}
