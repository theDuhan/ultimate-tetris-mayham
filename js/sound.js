/* Küçük sentez sesler: dosya yok, hepsi tarayıcıda üretilir. */
(function () {
  let ac = null, ana = null, kapali = false; try { kapali = localStorage.getItem("utm-ses") === "0"; } catch (e) {}
  const S = UTM.Ses = {
    get kapali() { return kapali; },
    ac() { if (!ac) try { ac = new (self.AudioContext || self.webkitAudioContext)(); ana = ac.createGain(); ana.gain.value = .22; ana.connect(ac.destination); } catch (e) {} if (ac && ac.state === "suspended") ac.resume().catch(() => {}); },
    degis() { kapali = !kapali; try { localStorage.setItem("utm-ses", kapali ? "0" : "1"); } catch (e) {} return kapali; }
  };
  const ton = (f, g, s, tip = "square", v = .5, d = 0) => { const t = ac.currentTime + d, o = ac.createOscillator(), a = ac.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, g), t + s); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + s); o.connect(a).connect(ana); o.start(t); o.stop(t + s); };
  let gur = null;
  const hisir = (s, f, v = .6) => { if (!gur) { gur = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const t = ac.currentTime, b = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); b.buffer = gur; q.type = "lowpass"; q.frequency.value = f; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + s); b.connect(q).connect(a).connect(ana); b.start(t); b.stop(t + s); };
  const L = {
    zip: () => ton(260, 520, .12, "square", .22), duvar: () => ton(360, 720, .12, "square", .25), kon: () => hisir(.06, 500, .3),
    otur: () => { hisir(.14, 260, 1); ton(110, 55, .14, "triangle", .9); }, kay: () => ton(190, 170, .03, "triangle", .3), don: () => ton(300, 380, .05, "triangle", .3),
    cak: () => { ton(150, 620, .55, "sawtooth", .26); ton(75, 310, .55, "square", .16); }, gum: () => { hisir(.4, 340, 1); ton(150, 32, .42, "triangle", 1); ton(70, 28, .5, "sine", .9); },
    satir: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, f, .16, "square", .3, i * .06)),
    olum: () => { hisir(.3, 900, .9); ton(420, 60, .4, "sawtooth", .4); }, ok: () => hisir(.08, 3000, .35), carp: () => hisir(.05, 1800, .25),
    yumruk: () => { hisir(.12, 700, .9); ton(160, 480, .2, "sine", .7); }, mayin: () => ton(900, 90, .7, "sine", .6),
    at: () => ton(180, 90, .16, "sine", .6), patla: () => { hisir(.45, 500, 1); ton(120, 35, .45, "triangle", .9); },
    blok: () => { hisir(.08, 700, .6); ton(240, 330, .12, "triangle", .7); },
    al: () => ton(500, 800, .08, "triangle", .5), koy: () => ton(700, 300, .1, "triangle", .5), olmaz: () => ton(140, 120, .12, "square", .2),
    hak: () => [660, 880, 1320].forEach((f, i) => ton(f, f, .18, "triangle", .5, i * .08)), diril: () => ton(200, 1200, .35, "triangle", .5),
    revenge: () => [392, 392, 784].forEach((f, i) => ton(f, f, .14, "sawtooth", .35, i * .1)), asist: () => ton(620, 700, .1, "triangle", .4),
    sonsans: () => [880, 660, 880, 660].forEach((f, i) => ton(f, f, .12, "square", .35, i * .13)),
    basla: () => ton(440, 880, .4, "square", .35), bitti: () => [784, 659, 523, 784].forEach((f, i) => ton(f, f, .28, "square", .3, i * .16))
  };
  const son = {};
  S.cal = k => { if (kapali || !ac || ac.state !== "running" || !L[k]) return; const n = performance.now(); if (n - (son[k] || 0) < 45) return; son[k] = n; try { L[k](); } catch (e) {} };
})();
