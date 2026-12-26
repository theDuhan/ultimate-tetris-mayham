/* Her şeyi tek HTML dosyasında toplar (online oda hariç): node tools/tek-dosya.js cikti.html */
const fs = require("fs"), path = require("path"), kok = path.join(__dirname, ".."), oku = f => fs.readFileSync(path.join(kok, f), "utf8");
let h = oku("index.html").replace(/\?v=\d+"/g, '"');
const css = oku("css/style.css").replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(kok, f)).toString("base64")})`);
h = h.replace('<link rel="stylesheet" href="css/style.css">', () => "<style>\n" + css + "</style>").replace(/<script src="lib\/[^>]+><\/script>\n/, "").replace("botlara karşı ya da oda koduyla oynanır", "botlara karşı oynanır");
h = h.replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => "<script>\n" + oku(f) + (f === "js/config.js" ? "UTM.ARTIFACT = true;\n" : "") + "</script>");
fs.writeFileSync(process.argv[2] || "tek-dosya.html", h); console.log((h.length / 1024).toFixed(0) + " KB");
