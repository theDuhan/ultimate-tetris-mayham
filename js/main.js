/* Akış: menü, lobi, oyun döngüsü, klavye, ağ mesajları ve oyun içi göstergeler. */
{
  "use strict";
  const C = UTM.CFG, K = UTM.TUS, R = UTM.Cizim, Ses = UTM.Ses, $ = i => document.getElementById(i), DT = 1 / 60,
    SAYFA = +(((document.querySelector('script[src*="main.js"]') || {}).src || "").split("?v=")[1]) || 0, SURUM = "5." + SAYFA;   // aynı odadakiler aynı sürümde olmalı
  const el = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const temizAd = s => String(s || "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 12);
  const BOTAD = ["Lokum", "Simit", "Poğaça", "Ayran", "Mantı", "Pide", "Kumpir", "Boza", "Turşu", "Helva", "Çiğdem", "Leblebi"];
  const avatar = (ch, hay, n = 96) => { const c = el("canvas", "av"); c.width = c.height = n; UTM.karakterCiz(c, ch, hay); return c; };
  let bildT = 0; const bildir = s => { $("bildirim").textContent = s; $("bildirim").className = "var"; clearTimeout(bildT); bildT = setTimeout(() => $("bildirim").className = "", 2600); };

  // ---------- Karakter seçimi ----------
  let benKar = -1; try { benKar = parseInt(localStorage.getItem("utm-ch"), 10); } catch (e) {} if (!(benKar >= 0 && benKar < 12)) benKar = Math.floor(Math.random() * 12);
  function secici(id, onSec) { // düğmeler bir kez kurulur, sonra yalnızca durumları değişir
    const kutu = $(id); UTM.KARAKTER.forEach((k, c) => { const b = el("button"); b.type = "button"; b.title = k.ad; b.setAttribute("aria-label", k.ad); b.append(avatar(c, false, 80)); b.onclick = () => { onSec(c); b.blur(); }; kutu.append(b); });
    return (secili, dolu) => [...kutu.children].forEach((b, c) => { b.setAttribute("aria-pressed", c === secili); b.disabled = c !== secili && dolu.includes(c); });
  }
  const kaydetKar = c => { benKar = c; try { localStorage.setItem("utm-ch", c); } catch (e) {} };
  const menuKar = secici("menuKar", c => { kaydetKar(c); menuKar(c, []); kahraman(c); });
  let kahSon = -1; function kahraman(c) { // menüde seçilen minyonun iri çizimi
    if (c === kahSon) return; kahSon = c; const k = UTM.KARAKTER[c], d = $("kahraman"), [ad, huy] = $("kahAd").children; UTM.karakterCiz($("kahCiz"), c, false, "imza"); ad.textContent = k.ad; huy.textContent = k.huy; d.style.setProperty("--kah", c === 3 ? "#1c4fe0" : UTM.Cizgi.mix(k.r, "#1c4fe0", .55)); d.classList.remove("gir"); void d.offsetWidth; d.classList.add("gir");
  }
  const lobiKar = secici("lobiKar", c => {
    if (S.koltuk.some(k => k.ch === c)) return; kaydetKar(c);
    if (S.rol === "misafir") S.hat.yolla(JSON.stringify({ t: "kar", c })); else { S.koltuk.find(k => k.k === S.benK).ch = c; lobiCiz(); yayinla(); }
  });

  // ---------- Durum ----------
  // S.rol: "" menü, "tek" botlarla, "ev" odayı kuran, "misafir" odaya katılan
  const S = { rol: "", oda: null, hat: null, benK: "ben", koltuk: [], ayar: { n: 6, godN: 0, gen: 0, yuk: 0, esya: 0, kim: [] }, faz: "lobi", kod: "", macBilgi: null, macNo: 0, sonGod: [] };
  let mac = null;      // {id, w, me, ag, bots, giris, ...}
  let vitrin = false;  // menünün arkasındaki botlu maç

  function dunyaAc(bilgi, me, ag) {
    const w = UTM.yeniDunya({ players: bilgi.p.map(a => ({ name: a[0], ch: a[1], bot: a[2] })), gods: bilgi.g, W: bilgi.W, H: bilgi.H, E: bilgi.E, auth: !ag });
    mac = { id: bilgi.id, w, me, ag, k: bilgi.k, bots: w.players.map(() => ({})), giris: w.players.map(() => ({ q: [], son: 0, mask: 0 })), sonEv: 0, bekleyen: [], seq: 0, sonK: -1, sayac: 0, bitti: false, ack: 0, gvSon: 0, gvK: 0 };
    R.sifirla(); R.w = w; R.me = me; R.ist = ag; R.vitrin = vitrin; tusTemizle();
  }
  let vitrinBilgi = null, vitrinImza = "", vitrinT = 0;
  function vitrinAc() { // lobide seçilen kadro ve genişlikle, menüde örnek kadroyla oynanan botlu maç
    vitrin = true; let v = vitrinBilgi;
    if (!v) { const p = []; for (let i = 0; i < 7; i++) p.push([BOTAD[i], (i * 5 + 1) % 12, 1]); v = { id: -1, p, g: [0], k: [] }; }
    dunyaAc(v, -1, false); mac.w.geri = .01;
  }

  // ---------- Kadro: lobideki seçimlerden oyuncular, GOD'lar ve genişlik ----------
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  function kadro() {
    const n = sinir(S.ayar.n, Math.max(C.EN_AZ_OYUNCU, S.koltuk.length), C.EN_COK_OYUNCU), l = S.koltuk.map(k => ({ k: k.k, ad: k.ad, ch: k.ch, bot: 0 }));
    for (let c = 0; c < 12 && l.length < n; c++) if (!S.koltuk.some(k => k.ch === c)) l.push({ k: "b" + c, ad: BOTAD[c], ch: c, bot: 1 });
    const enCok = Math.min(C.EN_COK_GOD, n - 1), kim = S.ayar.kim.filter(k => l.some(o => o.k === k)).slice(0, enCok), gs = sinir(Math.max(S.ayar.godN || C.godSayisi(n), kim.length), 1, enCok);
    const enAz = Math.max(C.EN_AZ_GENISLIK, gs * C.GOD_SERIT); return { n, l, kim, gs, enCok, enAz, W: sinir(S.ayar.gen || C.genislik(n), enAz, C.EN_COK_GENISLIK), H: sinir(S.ayar.yuk || C.YUKSEKLIK, C.EN_AZ_YUKSEKLIK, C.EN_COK_YUKSEKLIK), E: sinir(S.ayar.esya || C.esyaDakika(n), C.EN_AZ_ESYA, C.EN_COK_ESYA) };
  }

  // ---------- Ekranlar ----------
  function ekran(e) { // menu, lobi, oyun
    document.body.className = e === "oyun" ? "oyunda" : e === "lobi" ? "menude lobide" : "menude";
    $("giris").hidden = e !== "menu"; $("lobi").hidden = e !== "lobi"; $("sonuc").hidden = true;
    if (e === "menu" && vitrinBilgi) { vitrinBilgi = null; vitrinImza = ""; vitrin = false; } if (e === "lobi") vitrinImza = "";
    if (e !== "oyun" && !vitrin) vitrinAc();
    if (e === "lobi") lobiCiz(); if (e === "menu") { menuKar(benKar, []); kahraman(benKar); } yerlestir();
  }
  function yerlestir() {
    const b = document.body.classList.contains("oyunda"), w = mac && mac.w;
    if (b && w) { // dar harita geniş ekranda: göstergeleri yanlara al, kareler büyüsün
      const Y = 250, dik = w.H + R.UST + R.ALT, en = w.W + 2 * C.KENAR, yanS = Math.min((innerHeight - 10) / dik, (innerWidth - 2 * Y) / en), ustS = Math.min((innerWidth - 8) / en, (innerHeight - 180) / dik), yan = yanS > ustS && innerHeight > 560;
      document.body.classList.toggle("yanli", yan); if (yan) { const y = Math.floor((innerWidth - en * yanS) / 2); document.body.classList.toggle("dar", y < 330); document.documentElement.style.setProperty("--yan", y + "px"); document.documentElement.style.setProperty("--alt", "20px"); R.alan = { x: y, y: 5, w: innerWidth - 2 * y, h: innerHeight - 10 }; R.boyut(); return; }
    } else document.body.classList.remove("yanli", "dar");
    if (b) { const u = $("ust").offsetHeight, a = $("alt").offsetHeight, d = $("dokun").offsetHeight; document.documentElement.style.setProperty("--alt", a + "px"); R.alan = { x: 4, y: u + 4, w: innerWidth - 8, h: Math.max(80, innerHeight - u - a - (d ? d + 12 : 0) - 8) }; }
    else { const r = $("yer").getBoundingClientRect(); R.alan = { x: r.left + 8, y: r.top + 8, w: Math.max(40, r.width - 16), h: Math.max(40, r.height - 16) }; }
    R.boyut();
  }
  function lobiCiz() {
    const ev = S.rol !== "misafir", ul = $("koltuklar"); ul.textContent = "";
    $("kodKutu").hidden = S.rol === "tek"; $("odaKodu").textContent = S.kod;
    const d = kadro(), kullanilan = S.koltuk.map(k => k.ch), oto = !S.ayar.godN && !S.ayar.gen && !S.ayar.yuk && !S.ayar.esya && !d.kim.length;
    for (const o of d.l) {
      const li = el("li", (o.bot ? "bot" : "") + (o.k === S.benK ? " ben" : "")), ad = el("div"), secili = d.kim.includes(o.k); ad.append(el("span", "", o.ad)); if (o.bot || o.k === S.benK) ad.append(el("small", "", o.bot ? "bot" : "sen")); li.append(avatar(o.ch), ad);
      if (ev) { const b = el("button", "godDug", "GOD"); b.type = "button"; b.setAttribute("aria-pressed", secili); b.title = secili ? "GOD işaretini kaldır" : "GOD yap"; b.onclick = () => isaretle(o.k); li.append(b); } else if (secili) li.append(el("b", "godDug", "GOD"));
      ul.append(li);
    }
    const benim = S.koltuk.find(k => k.k === S.benK); lobiKar(benim ? benim.ch : -1, kullanilan);
    $("nSayi").textContent = d.n; $("nEksi").disabled = !ev || d.n <= Math.max(C.EN_AZ_OYUNCU, S.koltuk.length); $("nArti").disabled = !ev || d.n >= C.EN_COK_OYUNCU;
    $("gSayi").textContent = d.gs; $("gEksi").disabled = !ev || d.gs <= 1; $("gArti").disabled = !ev || d.gs >= d.enCok;
    const gen = $("gen"); gen.min = d.enAz; gen.max = C.EN_COK_GENISLIK; gen.value = d.W; gen.disabled = !ev; $("genSayi").textContent = d.W;
    const yuk = $("yuk"); yuk.min = C.EN_AZ_YUKSEKLIK; yuk.max = C.EN_COK_YUKSEKLIK; yuk.value = d.H; yuk.disabled = !ev; $("yukSayi").textContent = d.H;
    const es = $("esya"); es.min = C.EN_AZ_ESYA; es.max = C.EN_COK_ESYA; es.value = d.E; es.disabled = !ev; $("esyaSayi").textContent = "dakikada " + d.E;
    $("oneri").hidden = !ev || oto;
    const ras = d.gs - d.kim.length; $("lobiNot").textContent = `${d.n - d.gs} minyon, ${d.gs} Tetris GOD. ` + (ras ? (d.kim.length ? ras + " GOD daha" : ras > 1 ? "GOD'lar" : "GOD") + " rastgele seçilecek." : d.gs > 1 ? "GOD'lar belli." : "GOD belli.") + (ev ? "" : " Oyunu odayı kuran başlatır.");
    const imza = JSON.stringify([d.l, d.kim, d.gs, d.W, d.H, d.E]);
    if (imza !== vitrinImza) { // arkadaki maç seçilen haritayı ve kadroyu göstersin
      const ilk = !vitrinImza; vitrinImza = imza; clearTimeout(vitrinT);
      const g = d.kim.map(k => d.l.findIndex(o => o.k === k)); for (let i = d.l.length - 1; g.length < d.gs; i--) if (!g.includes(i)) g.push(i);
      vitrinBilgi = { id: -1, p: d.l.map(o => [o.ad, o.ch, 1]), g, k: [], W: d.W, H: d.H, E: d.E }; vitrinT = setTimeout(() => { if (vitrin && vitrinBilgi) vitrinAc(); }, ilk ? 0 : 220);
    }
    $("basla").hidden = !ev;
  }

  // Lobi ayarları (yalnızca odayı kuran)
  let yayT = 0; const ayarDegis = f => { f(S.ayar, kadro()); lobiCiz(); clearTimeout(yayT); yayT = setTimeout(yayinla, 120); };
  const isaretle = k => ayarDegis((a, d) => { if (d.kim.includes(k)) a.kim = d.kim.filter(x => x !== k); else { a.kim = d.kim.concat(k).slice(-d.enCok); if (a.kim.length > d.gs) a.godN = a.kim.length; } });

  // ---------- Odayı kuran / tek kişi ----------
  const karBos = c => Number.isInteger(c) && c >= 0 && c < 12 && !S.koltuk.some(k => k.ch === c);
  function bosKarakter(istek) { if (karBos(istek)) return istek; for (let c = 0; c < 12; c++) if (karBos(c)) return c; return 0; }
  function odaMesaj() { return JSON.stringify({ t: "oda", v: ++S.v, kod: S.kod, koltuk: S.koltuk, ayar: S.ayar, faz: S.faz, mac: S.macBilgi }); }
  function yayinla() { if (S.rol === "ev" && S.oda) { const s = odaMesaj(); for (const k of S.koltuk) if (k.k !== "ben") S.oda.yolla(k.k, s); } }
  function baslat() {
    const d = kadro(), p = d.l.map(o => [o.ad, o.ch, o.bot]), k = d.l.map(o => o.bot ? "bot" : o.k);
    const g = d.kim.map(x => d.l.findIndex(o => o.k === x)), hepsi = p.map((_, i) => i), sec = a => a[Math.floor(Math.random() * a.length)];
    while (g.length < d.gs) { const a = hepsi.filter(i => !g.includes(i)), b = a.filter(i => !S.sonGod.includes(p[i][0])); g.push(sec(b.length ? b : a)); }   // aynı kişi üst üste rastgele GOD olmasın
    S.sonGod = g.map(i => p[i][0]);
    S.macBilgi = { id: ++S.macNo, p, g, k, W: d.W, H: d.H, E: d.E }; S.faz = "oyun"; vitrin = false;
    dunyaAc(S.macBilgi, k.indexOf("ben"), false); hudKur(); ekran("oyun"); yayinla();
  }
  function odaKur() {
    $("durum").textContent = "Oda açılıyor…"; dugmeler(true);
    S.v = 0;
    UTM.Ag.kur({
      hazir(oda) { dugmeler(false); $("durum").textContent = ""; S.oda = oda; S.kod = oda.kod; S.rol = "ev"; S.faz = "lobi"; S.benK = "ben"; S.koltuk = [{ k: "ben", ad: adim(), ch: benKar }]; ekran("lobi"); },
      hata(m) { dugmeler(false); $("durum").textContent = m; },
      gel() {}, 
      git(id) {
        const i = S.koltuk.findIndex(k => k.k === id); if (i < 0) return; const ad = S.koltuk[i].ad; S.koltuk.splice(i, 1);
        if (S.faz === "oyun" && mac) { const j = mac.k.indexOf(id); if (j >= 0) { mac.k[j] = "bot"; mac.w.players[j].bot = true; mac.bots[j] = {}; bildir(ad + " ayrıldı, yerine bot geçti"); } } else bildir(ad + " ayrıldı");
        if (!$("lobi").hidden) lobiCiz(); yayinla();
      },
      veri(id, o) {
        if (o.t === "selam") {
          if (S.koltuk.some(k => k.k === id)) return;
          if (o.s !== SURUM) { S.oda.yolla(id, JSON.stringify({ t: "ret", m: "Oyun sürümünüz farklı. Sayfayı yenileyin." })); S.oda.at(id); return; }
          if (S.koltuk.length >= C.EN_COK_OYUNCU) { S.oda.yolla(id, JSON.stringify({ t: "ret", m: "Oda dolu (12 kişi)." })); S.oda.at(id); return; }
          const ad = temizAd(o.ad) || "Misafir"; S.koltuk.push({ k: id, ad, ch: bosKarakter(o.ch) }); bildir(ad + " katıldı");
          if (!$("lobi").hidden) lobiCiz(); yayinla();
        } else if (o.t === "kar") {
          const k = S.koltuk.find(k => k.k === id); if (k && karBos(o.c)) { k.ch = o.c; if (!$("lobi").hidden) lobiCiz(); yayinla(); }
        } else if (o.t === "i" && mac && !vitrin && o.m === mac.id && Array.isArray(o.a) && Number.isInteger(o.q)) {
          const j = mac.k.indexOf(id); if (j < 0) return; const g = mac.giris[j]; g.z = +o.z || 0;
          for (let i = 0; i < o.a.length && i < 40; i++) { const q = o.q - o.a.length + 1 + i; if (q > (g.q.length ? g.q[g.q.length - 1][0] : g.son)) g.q.push([q, o.a[i] & UTM.TUM_TUS]); }
          if (g.q.length > 40) g.q.splice(0, g.q.length - 40);
        }
      }
    });
  }
  function uzakTus(g, god) { // ağdan gelen girdiyi adım adım uygula; birikirse yetiş
    if (god) { // GOD'un yatay hareketi ivmeli: her girdi tam bir kez işlensin ki iki tarafta aynı sonuç çıksın
      const ms = []; for (let n = g.q.length > 6 ? 3 : g.q.length > 2 ? 2 : 1; n > 0 && g.q.length; n--) { [g.son, g.mask] = g.q.shift(); ms.push(g.mask); } return ms;
    }
    if (!g.q.length) return g.mask & ~UTM.ANLIK;
    let [q, m] = g.q.shift();
    if (g.q.length > 5) { const [q2, m2] = g.q.shift(); m = m2 | (m & UTM.ANLIK) | (m & ~g.mask & (K.YUKARI | K.BOSLUK)); q = q2; }
    g.son = q; g.mask = m; return m;
  }
  function yayinKare() {
    const w = mac.w; mac.sayac++; if (mac.sayac % 3) return;
    const kare = mac.sayac / 3;
    if (w.gv !== mac.gvSon) { mac.gvSon = w.gv; mac.gvK = 3; }
    const izgara = mac.gvK > 0 || kare % 40 === 0; if (mac.gvK > 0) mac.gvK--;
    const imza = w.traps.length + "," + w.traps.concat(w.zones).filter(t => t.tp).length + "," + w.items.length + "," + w.zones.length + "," + w.phase, yavas = imza !== mac.imza || kare % 4 === 0; mac.imza = imza;
    const ortak = JSON.stringify(UTM.pack(w, yavas, izgara)), ev = JSON.stringify(w.ev.filter(e => e.t > w.tick - 30));
    mac.k.forEach((id, i) => {
      if (id === "ben" || id === "bot") return; if (S.oda.dolu(id) > 200000) return;
      const m = w.players[i], g = mac.giris[i]; S.oda.yolla(id, `{"t":"s","m":${mac.id},"a":${g.son},"z":${g.z || 0},"e":${ev},"w":${ortak},"b":${m.god ? 0 : JSON.stringify(UTM.packMe(m))}}`);
    });
    for (const k of S.koltuk) if (k.k !== "ben" && !mac.k.includes(k.k)) S.oda.yolla(k.k, `{"t":"s","m":${mac.id},"a":0,"z":0,"e":${ev},"w":${ortak},"b":0}`);   // sonradan gelen izler
  }

  // ---------- Odaya katılan ----------
  function katil(kod) {
    kod = kod.toUpperCase().replace(/[^A-Z]/g, ""); if (kod.length !== 4) { $("durum").textContent = "Oda kodu 4 harftir."; return; }
    $("durum").textContent = "Odaya bağlanılıyor…"; dugmeler(true);
    UTM.Ag.katil(kod, {
      hazir(h) { S.hat = h; S.benK = h.id; S.sonV = 0; S.sonKar = undefined; S.imza = ""; S.macNo = 0; h.yolla(JSON.stringify({ t: "selam", ad: adim(), s: SURUM, ch: benKar })); },
      hata(m) { dugmeler(false); $("durum").textContent = m; if (S.rol === "misafir") menuye(); $("durum").textContent = m; },
      koptu() { dugmeler(false); menuye(); $("durum").textContent = "Odayı kuranla bağlantı koptu."; },
      veri(o) {
        if (o.t === "ret") { S.hat.kapat(); dugmeler(false); menuye(); $("durum").textContent = String(o.m).slice(0, 120); }
        else if (o.t === "oda" && o.v > S.sonV) {
          S.sonV = o.v; dugmeler(false); $("durum").textContent = ""; S.rol = "misafir"; S.kod = o.kod; S.koltuk = o.koltuk; S.ayar = o.ayar;
          const ben = o.koltuk.find(k => k.k === S.benK); if (ben && ben.ch !== S.sonKar) { if (S.sonKar === undefined && ben.ch !== benKar) bildir(UTM.KARAKTER[benKar].ad + " alınmıştı, " + UTM.KARAKTER[ben.ch].ad + " oldun"); S.sonKar = ben.ch; }
          const yeniFaz = o.faz !== S.faz, imza = JSON.stringify([o.koltuk, o.ayar]), ayni = imza === S.imza; S.imza = imza; S.faz = o.faz;
          if (o.faz === "oyun") { if (o.mac.id !== S.macNo) { S.macNo = o.mac.id; S.macBilgi = o.mac; vitrin = false; const me = o.mac.k.indexOf(S.benK); dunyaAc(o.mac, me, true); hudKur(); ekran("oyun"); if (me < 0) bildir("Oyun sürüyor. Sıradaki elde katılacaksın."); } }
          else { if (yeniFaz || $("lobi").hidden) { mac = null; vitrin = false; S.macNo = 0; ekran("lobi"); } else if (!ayni) lobiCiz(); }
        } else if (o.t === "s" && mac && mac.ag && o.m === mac.id && o.w && o.w.k > mac.sonK) agKare(o);
      }
    });
  }
  function agKare(o) {
    const w = mac.w, me = mac.me, m = w.players[me]; mac.sonK = o.w.k; mac.sonZ = performance.now();
    if (o.z) mac.gec = mac.gec === undefined ? performance.now() - o.z : mac.gec * .9 + (performance.now() - o.z) * .1;
    const ox = m && m.x, oy = m && m.y, canli = m && m.alive;
    UTM.unpack(w, o.w, me, o.b || null); for (const p of w.players) p.yas = 0;
    mac.bekleyen = mac.bekleyen.filter(b => b[0] > o.a); const evN = w.ev.length;
    for (const b of mac.bekleyen) UTM.clientStep(w, me, b[1], DT);
    w.ev.length = Math.min(w.ev.length, evN);
    if (m && mac.olcum) mac.olcum.push(m.god ? 0 : Math.hypot(ox - m.x, oy - m.y));
    if (m && !m.god) { const d = R.d[me]; if (d && canli === m.alive && Math.hypot(ox - m.x, oy - m.y) < 2.5) { d.cx += ox - m.x; d.cy += oy - m.y; if (m.px !== undefined) { m.px += m.x - ox; m.py += m.y - oy; } } else { m.px = m.x; m.py = m.y; } }
    for (const p of w.pieces) if (p) p.py = p.y;
    for (const e of o.e || []) if (e.i > mac.sonEv) { mac.sonEv = e.i; if (!(e.yerel && e.p === me)) olay(e); }
  }

  // ---------- Olaylar ----------
  function olay(e) {
    R.olay(e); if (vitrin) return;
    const w = mac.w, ben = w.players[mac.me];
    if (["puan", "bitti"].includes(e.k)) { if (e.k === "bitti") Ses.cal("bitti"); return; }
    if (["kay", "don"].includes(e.k)) { if (e.g === mac.me) Ses.cal(e.k); return; }
    if (["al", "koy", "olmaz", "hak", "asist"].includes(e.k) && e.p !== mac.me) return;
    if (["zip", "duvar", "kon"].includes(e.k) && e.p !== mac.me) return;
    Ses.cal(e.k === "otur" && e.h ? "gum" : e.k); void ben;
  }

  // ---------- Klavye ----------
  const TUSLAR = { KeyW: 1, ArrowUp: 1, KeyA: 2, ArrowLeft: 2, KeyS: 4, ArrowDown: 4, KeyD: 8, ArrowRight: 8, Space: 16 };
  const basili = new Set(); let yeni = 0, anlik = 0, sonYon = 0;
  function tusTemizle() { basili.clear(); yeni = anlik = 0; sonYon = 0; }
  function bas(code) {
    if (basili.has(code)) return; basili.add(code); yeni |= TUSLAR[code] || 0;
    if (code === "KeyZ" || code === "KeyQ") anlik |= K.G_TERS; const b = TUSLAR[code];
    if (b === 1) anlik |= K.G_DON; if (b === 2 || b === 8) { anlik |= b === 2 ? K.G_SOL : K.G_SAG; sonYon = b; } if (b === 16) anlik |= K.G_CAK;
  }
  const birak = code => { basili.delete(code); };
  addEventListener("keydown", e => {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || !document.body.classList.contains("oyunda") || !$("sonuc").hidden) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code in TUSLAR || e.code === "KeyZ" || e.code === "KeyQ") { e.preventDefault(); bas(e.code); }
    if (e.code === "KeyM" && !e.repeat) sesDegis();
  });
  addEventListener("keyup", e => birak(e.code)); addEventListener("blur", tusTemizle);
  for (const b of document.querySelectorAll("#dokun button")) { const c = b.dataset.t; b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture(e.pointerId); bas(c); }); for (const x of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(x, () => birak(c)); b.addEventListener("contextmenu", e => e.preventDefault()); }
  function tusOku(god) {
    let m = yeni; for (const c of basili) m |= TUSLAR[c] || 0; yeni = 0;
    if (!god) { anlik = 0; return m; }
    let a = anlik; anlik = 0;
    const L = basili.has("ArrowLeft") || basili.has("KeyA"), Rr = basili.has("ArrowRight") || basili.has("KeyD");
    return (m & K.ASAGI) | a | (L && Rr ? sonYon : L ? K.SOL : Rr ? K.SAG : 0);   // hızlanma ve fren sim.js içinde
  }

  // ---------- Döngü ----------
  function adim60() {
    if (!mac) return; const w = mac.w;
    for (const m of w.players) { m.px = m.x; m.py = m.y; } for (const p of w.pieces) if (p) p.py = p.y;
    const ben = w.players[mac.me], mask = ben && !vitrin ? tusOku(ben.god) : 0;
    if (!mac.ag) {
      const masks = w.players.map((m, i) => i === mac.me ? mask : m.bot ? UTM.botTus(w, m, mac.bots[i], DT) : uzakTus(mac.giris[i], m.god));
      UTM.step(w, masks, DT);
      for (const e of w.ev) if (e.i > mac.sonEv) { mac.sonEv = e.i; olay(e); }
      if (S.rol === "ev" && !vitrin) yayinKare();
    } else {
      if (performance.now() - (mac.sonZ || 0) < 1500) UTM.clientStep(w, mac.me, mask, DT);
      for (const t of w.traps) t.age += DT;
      for (const a of w.arrows) { a.x += UTM.DX[a.dir] * C.OK_HIZ * DT; a.y += UTM.DY[a.dir] * C.OK_HIZ * DT; }
      for (const e of w.ev) olay(e); w.ev.length = 0;
      if (ben) { mac.seq++; mac.bekleyen.push([mac.seq, mask]); if (mac.bekleyen.length > 90) mac.bekleyen.shift(); if (mac.seq % 2 === 0) { const a = mac.bekleyen.slice(-30); S.hat.yolla(JSON.stringify({ t: "i", m: mac.id, q: mac.seq, a: a.map(b => b[1]), z: Math.round(performance.now()) })); } }
      else if (++mac.seq % 60 === 0) S.hat.yolla('{"t":"p"}');
    }
    // yatay sıçramaları (itilme, taşla kayma) yumuşat
    for (const m of w.players) { const d = R.d[m.id], j = m.x - m.px; if (d && Math.abs(j) > .4 && Math.abs(j) < 2.5) { d.cx -= j; m.px = m.x; } }
    if (w.phase === "son" && !mac.bitti) { mac.bitti = true; if (vitrin) setTimeout(() => { if (vitrin) vitrinAc(); }, 2500); else { const id = mac.id; setTimeout(() => { if (mac && mac.id === id && !vitrin) sonucAc(); }, 1400); } }
  }
  let son = performance.now(), birik = 0;
  function ilerle() { const n = performance.now(); birik = Math.min(birik + (n - son) / 1000, .25); son = n; while (birik >= DT) { birik -= DT; adim60(); } }
  let sonCiz = 0, hudT = 0, sonKare = 0;
  function kare(ts) {
    requestAnimationFrame(kare); sonKare = performance.now(); ilerle(); const dt = Math.min(.1, (ts - sonCiz) / 1000); sonCiz = ts;
    if (!mac) return;
    if (document.body.classList.contains("menude")) yerlestir(); document.body.classList.toggle("kartta", !vitrin && mac.w.phase === "geri" && mac.w.geri > 2.4);
    R.ciz(birik / DT, dt, ts / 1000); if ((hudT -= dt) <= 0) { hudT = .15; if (!vitrin) hudYenile(); }
  }
  // Çizim durunca (sekme arkada, pencere örtülü) odayı kuranın oyunu durmasın.
  // document.hidden her durumda doğru bilgi vermediği için son çizimin üstünden geçen süreye bakılır.
  // Botlarla tek başına oynarken tersine: pencere arkadayken oyun durup bekler.
  const arkada = () => { if (performance.now() - sonKare > 60) { if (S.rol === "ev" || S.rol === "misafir") ilerle(); else son = performance.now(); } };
  try { const k = new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),16)"], { type: "text/javascript" }))); k.onmessage = arkada; } catch (e) { setInterval(arkada, 16); }
  setInterval(() => { if (S.rol === "misafir" && S.hat) S.hat.yolla('{"t":"p"}'); if (S.rol === "ev") yayinla(); }, 1500);

  // ---------- Göstergeler ----------
  let hud = [];
  function hudKur() {
    const w = mac.w; $("godlar").textContent = ""; $("oyuncular").textContent = "";
    hud = { god: w.gods.map(g => { const d = el("div", "god"), y = el("div"), s = el("canvas", "sira"); s.width = 144; s.height = 76; y.append(el("small", "", "Tetris GOD"), el("b", "", w.players[g].name + (g === mac.me ? " (sen)" : ""))); d.append(avatar(w.players[g].ch), y, s); s.title = "Sıradaki taş"; $("godlar").append(d); return { s, n: 0 }; }), p: [] };
    $("godlar").className = w.gods.length > 2 ? "cok" : "";
    for (const m of w.players) if (!m.god) { const li = el("li", m.id === mac.me ? "ben" : ""), d = el("div"), sp = el("span"); d.append(el("b", "", m.name), sp); const a = avatar(m.ch); li.append(a, d); $("oyuncular").append(li); hud.p.push({ m: m.id, li, a, sp, hay: null, t: "" }); }
  }
  function hudYenile() {
    const w = mac.w; hud.god.forEach((h, g) => { if (h.n !== w.next[g]) { h.n = w.next[g]; UTM.tasCiz(h.s, h.n); } });
    const s = Math.floor(w.time); $("sure").textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); $("hiz").textContent = "Hız " + (1 + Math.floor(w.time / C.HIZLANMA_ARALIK));
    $("gecikme").textContent = mac.ag && mac.gec ? Math.round(mac.gec) + " ms" : S.rol === "ev" ? "Oda " + S.kod : "";
    for (const h of hud.p) {
      const m = w.players[h.m], t = Math.floor(m.score) + " puan" + (m.alive ? "" : m.canRevive ? ", dirilebilir" : ", asist " + m.assists + "/" + C.DIRILME_ASIST); if (h.t !== t) { h.t = t; h.sp.textContent = t; }
      if (h.hay !== !m.alive) { h.hay = !m.alive; UTM.karakterCiz(h.a, m.ch, h.hay); } h.li.className = (m.id === mac.me ? "ben " : "") + (m.alive ? "" : m.canRevive ? "hak" : "hay");
    }
    const [i, acil] = ipucu(w); if ($("ipucu").textContent !== i) { $("ipucu").textContent = i; yerlestir(); } $("ipucu").className = acil ? "acil" : "";
  }
  function ipucu(w) {
    const m = w.players[mac.me]; if (!m) return ["İzliyorsun", 0]; if (w.phase === "son") return ["", 0];
    if (m.god) { const p = w.pieces[w.gods.indexOf(m.id)]; return p && p.cak ? ["Taş kilitlendi, çakılıyor!", 1] : ["← → kaydır, ↑ çevir, Z ters çevir, ↓ hızlandır, Space: kilitle ve çak. Taş yere değdiği an oturur.", 0]; }
    if (m.alive) {
      if (m.noctl) return ["Yere düşene kadar kontrol yok", 1]; if (m.kan > 0) return ["Blok kuruluyor… kıpırdarsan iptal olur", 1]; if (m.air < C.BOGULMA - .1) return ["Kapalı kaldın! Yol açılmazsa boğulacaksın", 1];
      return ["A D koş, W zıpla, duvarda yine W walljump. Space'i 2 sn basılı tut: altına blok koy. S basılı: patla", 0];
    }
    if (m.canRevive) return [UTM.dirilebilir(w, m) ? "Space: burada diril" : "Dirilme hakkın var: haritada boş bir yere uç", 1];
    if (m.carry >= 0) {
      const t = UTM.TUZAK[UTM.TUR[m.carry]]; if (m.aim) return [t.yonlu ? "WASD ile yönünü seç, Space'i bırakınca kurulur" : UTM.TUR[m.carry] === "mayin" ? "Space'i bırakınca zaman yavaşlar" : "Space'i bırakınca kurulur", 1];
      return [m.tgt ? "Space'i basılı tut: " + t.ad + " koy" : t.ad + " elinde (" + t.bilgi + "). Duran ya da inen bir bloğa yaklaş", !!m.tgt];
    }
    const it = w.items.find(i => Math.hypot(i.x - m.x, i.y - m.y) < C.ALMA_MENZIL); if (it) return UTM.TUR[it.kind] === "kalp" ? ["Space: kalbi al, dirilme hakkı kazan", 1] : ["Space: " + UTM.TUZAK[UTM.TUR[it.kind]].ad + " al", 1];
    return [w.items.some(i => UTM.TUR[i.kind] === "kalp") ? "Kenarda kalp var! Onu alan dirilir" : "Hayaletsin. Kenardaki tuzaklardan birine uç", 0];
  }
  function sonucAc() {
    const w = mac.w, r = w.sonuc; if (!r) return; const god = r.kim === "god";
    $("sonBaslik").textContent = god ? (w.gods.length > 1 ? "TETRIS GOD'lar kazandı" : "TETRIS GOD kazandı") : "Minyonlar kazandı";
    const g = w.gods.map(i => w.players[i].name).join(" ve "); $("sonAlt").textContent = god ? `${g} bütün minyonları ${Math.round(r.sure)} saniyede öldürdü.` : `Alan ${Math.round(r.sure)} saniyede doldu, hayatta kalan vardı. ${g} kaybetti.`;
    const ks = $("kursu"); ks.textContent = ""; const kisi = god ? w.gods : [r.sira[1], r.sira[0], r.sira[2]].filter(i => i !== undefined);
    for (const i of kisi) { const m = w.players[i], li = el("li"), d = el("div", "", god ? "GOD" : r.sira.indexOf(i) + 1 + "."); d.append(el("small", "", god ? m.kills + " kill, " + m.lines + " satır" : Math.floor(m.score) + " puan")); const cz = el("canvas"); cz.width = 400; cz.height = 340; UTM.karakterCiz(cz, m.ch, false, god ? "imza" : !m.alive ? "hay" : r.sira.indexOf(i) ? "sevin" : "imza"); li.append(cz, el("span", "", m.name), d); if (god) d.style.paddingBottom = "20px"; ks.append(li); } $("sonuc").className = god ? "kirmizi" : "";
    const tb = $("tablo"); tb.textContent = ""; const bas = el("li"); bas.append(el("span"), el("span", "", "Minyon"), el("span", "", "Puan"), el("span", "", "Kill"), el("span", "", "Asist")); tb.append(bas);
    for (const i of r.sira) { const m = w.players[i], li = el("li", i === mac.me ? "ben" : ""); li.append(avatar(m.ch, !m.alive), el("span", "", m.name), el("span", "", Math.floor(m.score)), el("span", "", m.kills), el("span", "", m.assistTop)); tb.append(li); }
    const ev = S.rol !== "misafir"; $("sonDug").hidden = !ev; $("sonBekle").hidden = ev; $("sonuc").hidden = false; if (ev) $("tekrar").focus();
  }

  // ---------- Düğmeler ----------
  function adim() { const a = temizAd($("ad").value) || "Oyuncu"; try { localStorage.setItem("utm-ad", a); } catch (e) {} return a; }
  function dugmeler(k) { for (const i of ["odaKur", "katil", "tek"]) $(i).disabled = k; }
  function menuye() { if (S.oda) S.oda.kapat(); if (S.hat) S.hat.kapat(); S.oda = S.hat = null; S.rol = ""; S.faz = "lobi"; S.macBilgi = null; mac = null; vitrin = false; ekran("menu"); }
  function sesDegis() { $("sesDug").textContent = Ses.degis() ? "Ses kapalı" : "Ses açık"; }
  const tusAc = a => { $("tuslar").hidden = !a; if (a) { const [m, h, g] = $("tuslar").querySelectorAll("canvas"); UTM.karakterCiz(m, benKar, false, "kos"); UTM.karakterCiz(h, benKar, true, "tasi"); UTM.kalemCiz(g, "#ffd02e", "kizgin"); $("tusKapa").focus(); } else $("nasil").focus(); };
  $("nasil").onclick = () => tusAc(true); $("tusKapa").onclick = () => tusAc(false); $("tuslar").onclick = e => { if (e.target.id === "tuslar") tusAc(false); }; addEventListener("keydown", e => { if (e.key === "Escape" && !$("tuslar").hidden) tusAc(false); });
  $("sesDug").textContent = Ses.kapali ? "Ses kapalı" : "Ses açık"; $("sesDug").onclick = e => { sesDegis(); e.target.blur(); };
  addEventListener("pointerdown", () => Ses.ac()); addEventListener("keydown", () => Ses.ac());
  $("odaKur").onclick = odaKur; $("katil").onclick = () => katil($("kod").value); $("kod").onkeydown = e => { if (e.key === "Enter") katil($("kod").value); };
  $("tek").onclick = () => { S.rol = "tek"; S.benK = "ben"; S.koltuk = [{ k: "ben", ad: adim(), ch: benKar }]; ekran("lobi"); };
  $("basla").onclick = () => { document.activeElement.blur(); baslat(); }; $("tekrar").onclick = () => { document.activeElement.blur(); baslat(); };
  $("lobiCik").onclick = menuye; $("lobiye").onclick = () => { S.faz = "lobi"; S.macBilgi = null; mac = null; vitrin = false; ekran("lobi"); yayinla(); };
  $("cik").onclick = () => { if (S.rol === "misafir") menuye(); else $("lobiye").onclick(); };
  const sayi = y => ayarDegis((a, d) => { a.n = d.n + y; }), godSayi = y => ayarDegis((a, d) => { a.godN = d.gs + y; a.kim = d.kim.slice(0, a.godN); });
  $("nEksi").onclick = () => sayi(-1); $("nArti").onclick = () => sayi(1); $("gEksi").onclick = () => godSayi(-1); $("gArti").onclick = () => godSayi(1);
  $("gen").oninput = e => ayarDegis(a => { a.gen = +e.target.value; }); $("yuk").oninput = e => ayarDegis(a => { a.yuk = +e.target.value; }); $("esya").oninput = e => ayarDegis(a => { a.esya = +e.target.value; }); $("oneri").onclick = () => ayarDegis(a => { a.godN = a.gen = a.yuk = a.esya = 0; a.kim = []; });
  $("kopya").onclick = async () => { const u = location.origin === "null" || location.protocol === "file:" ? S.kod : location.href.split("#")[0] + "#" + S.kod; try { await navigator.clipboard.writeText(u); bildir("Kopyalandı"); } catch (e) { bildir("Kodu paylaşın: " + S.kod); } };
  addEventListener("resize", yerlestir); addEventListener("pagehide", () => { if (S.oda) S.oda.kapat(); if (S.hat) S.hat.kapat(); });

  // ---------- Kendini güncelleme: menüdeyken yeni sürüm çıktıysa sayfa kendiliğinden yenilenir ----------
  async function guncelle() {
    if (!SAYFA || !/^http/.test(location.protocol) || S.rol || document.hidden || /INPUT|SELECT/.test(document.activeElement.tagName)) return;
    try {
      const t = await (await fetch(location.pathname + "?t=" + Date.now(), { cache: "no-store" })).text(), y = +(t.match(/main\.js\?v=(\d+)/) || [])[1] || 0;
      if (y <= SAYFA || S.rol) return;
      if (sessionStorage.getItem("utm-yeni") === String(y)) { $("surum").textContent = "Yeni sürüm (" + y + ") hazır. Ctrl+F5 ile yenile."; return; }
      sessionStorage.setItem("utm-yeni", y); location.reload();
    } catch (e) {}
  }
  $("surum").textContent = SAYFA ? "Sürüm " + SAYFA : ""; setTimeout(guncelle, 1500); setInterval(guncelle, 45000);
  $("ad").addEventListener("change", adim);

  // ---------- Açılış ----------
  try { $("ad").value = localStorage.getItem("utm-ad") || ""; } catch (e) {} if (!$("ad").value) $("ad").value = "Oyuncu" + (10 + Math.floor(Math.random() * 90));
  R.kur($("sahne"));
  if (!UTM.Ag.var()) { $("cevrimici").hidden = true; $("tek").className = "ana"; $("durum").textContent = UTM.ARTIFACT ? "Bu sayfada botlarla oynanır. Online oda, oyunun GitHub'daki sürümünde açılır." : "Bu tarayıcıda online oda açılamıyor."; }
  else if (/^#[a-z]{4}$/i.test(location.hash)) { $("kod").value = location.hash.slice(1).toUpperCase(); $("durum").textContent = "Davet kodu hazır. Adını yazıp Katıl'a bas."; $("katil").className = "ana"; $("odaKur").className = ""; }
  UTM._test = { S, get mac() { return mac; }, bas, birak };
  ekran("menu"); requestAnimationFrame(kare);
}
