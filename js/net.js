/* Online bağlantı: WebRTC (PeerJS). Oyuncular odayı kuranın tarayıcısına doğrudan bağlanır.
   Oyunun kendi sunucusu yoktur; PeerJS'in ücretsiz sunucusu yalnızca tarafları tanıştırır.
   Kendi tanıştırma sunucunuz için adrese ?sunucu=adres:port ekleyin (npx peer --port 9000). */
(function () {
  "use strict";
  const ON = "utm-mayhem-v1-", HARF = "ABCDEFGHJKLMNPRSTUVYZ";
  const secenek = () => {
    const s = new URLSearchParams(location.search).get("sunucu"); if (!s) return { debug: 0 };
    const [host, port] = s.split(":"); return { debug: 0, host, port: +port || 443, path: "/", secure: !port || +port === 443 };
  };
  // Deneme için yapay gecikme: adrese ?gecikme=100 eklenirse her iki yöne toplam ~100 ms eklenir
  const GEC = Math.min(1000, +new URLSearchParams(location.search).get("gecikme") || 0);
  const gonder = (c, s) => { const g = () => { if (c.open) try { c.send(s); } catch (e) {} }; if (GEC) setTimeout(g, GEC * (.45 + Math.random() * .15)); else g(); };
  const HATA = {
    "peer-unavailable": "Bu kodla açık bir oda yok. Kodu kontrol edin.", "browser-incompatible": "Bu tarayıcı WebRTC desteklemiyor.",
    network: "Tanıştırma sunucusuna ulaşılamadı. İnternet bağlantınızı kontrol edin.", "server-error": "Tanıştırma sunucusu yanıt vermiyor. Biraz sonra yeniden deneyin.",
    "socket-error": "Tanıştırma sunucusuyla bağlantı koptu.", webrtc: "Doğrudan bağlantı kurulamadı. Farklı bir ağ (ör. telefon interneti) deneyin."
  };
  const mesaj = e => HATA[e && e.type] || "Bağlantı kurulamadı (" + ((e && e.type) || "bilinmiyor") + ").";
  const coz = d => { try { return typeof d === "string" && d.length < 60000 ? JSON.parse(d) : null; } catch (e) { return null; } };

  // olay: {hazir(kod), hata(metin), gel(id), git(id), veri(id, obj)}
  function kur(olay, deneme = 0) {
    let kod = ""; for (let i = 0; i < 4; i++) kod += HARF[Math.floor(Math.random() * HARF.length)];
    const peer = new Peer(ON + kod, secenek()), hat = new Map(); let acildi = false, kapandi = false;
    const oda = {
      kod, yolla: (id, s) => { const h = hat.get(id); if (h) gonder(h.c, s); },
      dolu: id => { const h = hat.get(id), d = h && h.c.dataChannel; return d ? d.bufferedAmount : 0; },
      at: id => { const h = hat.get(id); if (h) setTimeout(() => h.c.close(), 300); }, kapat: () => { kapandi = true; clearInterval(sayac); peer.destroy(); }
    };
    const git = id => { if (hat.delete(id) && !kapandi) olay.git(id); };
    peer.on("open", () => { if (!acildi) { acildi = true; olay.hazir(oda); } });
    peer.on("connection", c => {
      c.on("open", () => { hat.set(c.peer, { c, t: performance.now() }); olay.gel(c.peer); });
      c.on("data", d => { const h = hat.get(c.peer), o = coz(d); if (h && o) { h.t = performance.now(); olay.veri(c.peer, o); } });
      c.on("close", () => git(c.peer)); c.on("error", () => git(c.peer));
    });
    peer.on("disconnected", () => { if (!kapandi && acildi) setTimeout(() => { if (!kapandi && !peer.destroyed) peer.reconnect(); }, 1500); });
    peer.on("error", e => {
      if (e.type === "unavailable-id" && deneme < 5) { peer.destroy(); kur(olay, deneme + 1); }
      else if (!acildi) olay.hata(mesaj(e));
    });
    const sayac = setInterval(() => { for (const [id, h] of hat) if (performance.now() - h.t > 8000) { h.c.close(); git(id); } }, 1000);
    return oda;
  }
  // olay: {hazir(hat), hata(metin), koptu(), veri(obj)}
  function katil(kod, olay) {
    const peer = new Peer(secenek()); let c = null, bitti = false, son = performance.now();
    const kapat = () => { bitti = true; clearInterval(sayac); clearTimeout(zaman); peer.destroy(); };
    const hata = m => { if (!bitti) { kapat(); olay.hata(m); } }, koptu = () => { if (!bitti) { kapat(); olay.koptu(); } };
    const zaman = setTimeout(() => hata("Odaya 15 saniyede bağlanılamadı. Kod doğruysa ağlardan biri doğrudan bağlantıyı engelliyor olabilir."), 15000);
    const sayac = setInterval(() => { if (c && c.open && performance.now() - son > 8000) koptu(); }, 1000);
    peer.on("open", id => {
      c = peer.connect(ON + kod.toUpperCase(), { reliable: false, serialization: "raw" });
      c.on("open", () => { clearTimeout(zaman); son = performance.now(); olay.hazir({ id, yolla: s => gonder(c, s), kapat }); });
      c.on("data", d => { son = performance.now(); const o = coz(d); if (o) olay.veri(o); });
      c.on("close", koptu); c.on("error", () => koptu());
    });
    peer.on("error", e => { if (!c || !c.open) hata(mesaj(e)); });
    return { kapat };
  }
  UTM.Ag = { kur, katil, var: () => typeof Peer !== "undefined" && typeof RTCPeerConnection !== "undefined" && !UTM.ARTIFACT };
})();
