// Tambah menu di sidebar Admin GenieACS, dikelompokkan dengan ikon:
//   BOT       "Voice AI"     -> /voice.html  tanya asisten AI dengan suara/ketikan (jawaban oleh layanan bot WA lewat Config voice.q/voice.a)
//   BOT       "Bot WA"        -> /wa.html   status & QR bot WhatsApp lewat Config (port GenieACS, tanpa port 3010)
//             "Bot"           -> /bot.html  pengaturan bot Telegram/AI/WA di Admin -> Config (tanpa port lain)
//             "Bot" (iframe)  -> halaman bot WA di port lain (opsi lama, default port 3010)
//   PELANGGAN "Peta", "ODP"   -> /peta.html di GenieACS sendiri (port yang sama, tanpa service lain; lihat docs/MAP.md)
//   TAMPILAN  "Tema"          -> pemilih tema (9 tema, terang & gelap); tombol melayang di pojok kanan bawah juga ada
//   JARINGAN  "Bridge"        -> /bridge.html: buat WAN bridge + LAN-bind pada ZTE F679D/F670L lewat TR-069 (docs/BRIDGE-ZTE.md)
//             "Port Uplink"   -> /uplink.html: ubah X_HW_UpPortMode ONT Huawei secara massal + reboot manual (docs/UPLINK-HUAWEI.md)
//             "URL ACS"       -> /acsurl.html: ganti ManagementServer.URL banyak ONT sekaligus (docs/ACS-URL-MASSAL.md)
//   SISTEM    "Status"        -> /status.html: status layanan UI/CWMP/NBI/FS + pendukung (data dari layanan updater)
//   SISTEM    "Update"        -> /update.html: periksa & pasang pembaruan dari GitHub lewat layanan updater (docs/UPDATE.md)
// Pakai: node ui-admin-menu.js <file app-*.js asli> <file keluaran> <portBot|0> [peta|0] [botpage|0] [tema|0] [wapage|0] [update|0] [status|0] [bridge|0] [voice|0] [portal|0] [nbi|0] [uplink|0] [acsurl|0]
// portBot 0 = tanpa menu Bot (iframe port); argumen ke-4..8 selain 0/kosong = pasang Peta&ODP / halaman Bot / tema / Bot WA / Update.
// Kode tema ada di theme-runtime.js (dijalankan di browser, disisipkan apa adanya ke bundle).
// Diuji pada GenieACS 1.2.13 (app-FOJWPRV7.js). Setiap titik sisip harus ditemukan TEPAT SEKALI,
// kalau tidak (versi GenieACS lain) script berhenti tanpa menulis apa pun.
"use strict";
const fs = require("fs");
const path = require("path");
const [src, out, portArg, mapArg, botPageArg, themeArg, waPageArg, updArg, statArg, bridgeArg, voiceArg, portalArg, nbiArg, uplinkArg, acsUrlArg] = process.argv.slice(2);
const withAcsUrl = !!(parseInt(acsUrlArg, 10) || 0);
const withUplink = !!(parseInt(uplinkArg, 10) || 0);
const withNbi = !!(parseInt(nbiArg, 10) || 0);
const withPortal = !!(parseInt(portalArg, 10) || 0);
const withVoice = !!(parseInt(voiceArg, 10) || 0);
const withBridge = !!(parseInt(bridgeArg, 10) || 0);
const withStatus = !!(parseInt(statArg, 10) || 0);
const withUpdate = !!(parseInt(updArg, 10) || 0);
const withWaPage = !!(parseInt(waPageArg, 10) || 0);
const withBotPage = !!(parseInt(botPageArg, 10) || 0);
const withTheme = !!(parseInt(themeArg, 10) || 0);
const port = portArg === undefined ? 3010 : parseInt(portArg, 10) || 0;
const withMap = !!(parseInt(mapArg, 10) || 0);
if (!port && !withMap && !withBotPage && !withTheme && !withWaPage && !withUpdate && !withStatus && !withVoice && !withPortal && !withNbi && !withUplink && !withAcsUrl) { console.error("tidak ada menu yang diminta"); process.exit(1); }

const pages = [];     // key halaman (dianggap bagian Admin)
const items = [];     // potongan JS yang mendorong <li> ke sidebar
const routes = [];    // rute #!/admin/<key>
const frame = (src) => '(0,jt.default)("iframe",{src:' + src + ',allow:"geolocation; microphone",' +
  'style:"width:100%;height:calc(100vh - 170px);min-height:480px;border:0;background:transparent",' +
  // halaman kita memuat <meta name=acs-page>; kalau tidak ada (file belum disalin ke public/ -> 404, atau versi lama) tampilkan pesan, bukan layar kosong
  'onload:function(e){try{var d=e.target.contentDocument;if(d&&d.body&&!d.querySelector("meta[name=acs-page]")){' +
  'd.documentElement.style.cssText="background:#fff;color-scheme:light";' +
  'd.body.style.cssText="margin:0;padding:16px;font:13px/1.5 sans-serif;color:#c62828";' +
  'd.body.textContent="Halaman "+e.target.getAttribute("src")+" tidak ditemukan di server, atau versi lama (file belum disalin ke folder public GenieACS). Jalankan ulang di server: bash scripts/ui-admin-menu.sh --all"}}catch(x){}}})';
const hostPort = (p) => 'location.protocol+"//"+location.hostname+":' + p + '/"';
const guard = 'window.authorizer.hasAccess("config",2)&&n.push(';   // hanya user yang boleh mengubah Config
const sep = (label) => items.push(guard + '(0,je.default)("li.acs-sep","' + label + '")),');
// halaman (iframe): label tanpa emoji; ikon dari CSS (theme-runtime.js, class acs-x-<key>)
function menu(key, label, title, srcExpr) {
  pages.push(key);
  items.push(guard + '(0,je.default)("li",{class:t.' + key + '},(0,je.default)("a",{class:"acs-x acs-x-' + key + '",href:"#!/admin/' + key + '"},"' + label + '"))),');
  routes.push('"/admin/' + key + '":nt("' + key + '",{component:()=>({view:()=>(document.title="' + title + ' - GenieACS",' + frame(srcExpr) + ')})}),');
}
if (port || withWaPage || withBotPage || withVoice) sep("Bot");
if (withVoice) menu("voice", "Voice AI", "Voice AI", '"/voice.html"');
if (port) menu("bot", "Bot (port " + port + ")", "Bot", hostPort(port));
if (withWaPage) menu("wa", "Bot WA", "Bot WA", '"/wa.html"');
if (withBotPage) menu("botcfg", "Pengaturan Bot", "Pengaturan Bot", '"/bot.html"');
if (withMap) {
  sep("Pelanggan");
  menu("peta", "Peta", "Peta", '"/peta.html"');
  menu("odp", "ODP", "ODP", '"/peta.html#odp"');
}
if (withPortal) {
  if (!withMap) sep("Pelanggan");
  menu("portal", "Portal WiFi", "Portal WiFi", '"/portal.html"');
}
if (withBridge || withNbi || withUplink || withAcsUrl) sep("Jaringan");
if (withNbi) menu("nbi", "Akses NBI", "Akses NBI", '"/nbi.html"');
if (withBridge) menu("bridge", "Bridge", "Bridge ONT", '"/bridge.html"');
if (withUplink) menu("uplink", "Port Uplink", "Port Uplink Huawei", '"/uplink.html"');
if (withAcsUrl) menu("acsurl", "URL ACS", "URL ACS Massal", '"/acsurl.html"');
if (withUpdate || withStatus) sep("Sistem");
if (withStatus) menu("status", "Status", "Status", '"/status.html"');
if (withUpdate) menu("update", "Update", "Update", '"/update.html"');
if (withTheme) {
  // bukan halaman: membuka pemilih tema. Nama tema aktif ditampilkan di kanan (digambar ulang saat tema berganti)
  sep("Tampilan");
  items.push(guard + '(0,je.default)("li",(0,je.default)("a",{class:"acs-x acs-x-theme",href:"#",onclick:function(e){e.preventDefault();window.acsToggleTheme&&window.acsToggleTheme()}},"Tema",(0,je.default)("span.acs-v",window.acsThemeName?window.acsThemeName():"")))),');
}
const MARK = "/*GENIEACS-MULTITAB-BOT-MENU*/";

let s = fs.readFileSync(src, "utf8");
if (s.indexOf(MARK) >= 0) { console.error("file sumber sudah berisi patch -- pakai salinan asli"); process.exit(2); }

const patches = [
  // 1. halaman baru dianggap halaman Admin (tab Admin aktif + sidebar tampil)
  ['var Xl=["presets","provisions","virtualParameters","files","config","users","permissions"]',
   'var Xl=["presets","provisions","virtualParameters","files","config","users","permissions"' + pages.map((k) => "," + JSON.stringify(k)).join("") + "]"],
  // 2. item menu di sidebar
  ['(0,je.default)("nav#side-menu",(0,je.default)("ul",n))',
   'window.acsK=n.length,' + items.join("") + '(window.acsOrder&&(n=window.acsOrder(n,window.acsK,je.default))),(0,je.default)("nav#side-menu",(0,je.default)("ul",n))'],
  // 3. rute #!/admin/<key>
  ['"/admin/permissions":nt("permissions",ri)', routes.join("") + '"/admin/permissions":nt("permissions",ri)']
];

if (withTheme) {
  patches.push(
    // window.acsRedraw: dipakai tema untuk menggambar ulang grafik/sidebar setelah ganti tema
    ['var Xl=[', 'window.acsRedraw=function(){try{jt.default.redraw()}catch(e){}};var Xl=['],
    // legend & irisan pie: warna lewat window.acsChartColor(warna asli, urutan irisan)
    ['{style:`background-color: ${G(g.color,null)} !important;`}',
     '{style:`background-color: ${window.acsChartColor?window.acsChartColor(G(g.color,null),Object.values(t).indexOf(g)):G(g.color,null)} !important;`}'],
    ['p("path",{d:m,fill:G(g.color,null)})',
     'p("path",{d:m,fill:window.acsChartColor?window.acsChartColor(G(g.color,null),Object.values(t).indexOf(g)):G(g.color,null)})'],
    // --- tampilan modern (modern-ui.js): struktur legend pie diberi elemen .lbl/.pct + variabel --p/--c, total di atribut data-total
    ['p(".legend-line",[p("span.color"',
     'p(".legend-line",{style:"--p:"+(u*100).toFixed(2)+"%;--c:"+(window.acsChartColor?window.acsChartColor(G(g.color,null),Object.values(t).indexOf(g)):G(g.color,null))},[p("span.color"'],
    ['`${G(g.label,null)}: `,p("a"', 'p("span.lbl",{title:G(g.label,null)},G(g.label,null)),p("a"'],
    ['` (${(u*100).toFixed(2)}%)`])', 'p("span.pct",(u*100).toFixed(1)+"%")])'],
    ['p("div",{class:"pie-chart"},[', 'p("div",{class:"pie-chart","data-total":n},['],
    // bar judul + pemilih gaya grafik di Overview, kartu statistik di daftar perangkat
    ['document.title="Overview - GenieACS";let t=[];', 'document.title="Overview - GenieACS";let t=[];window.acsOvBar&&t.push(window.acsOvBar(p,Re));'],
    ['p("h1","Listing devices"),p(Qe,c)', 'p("h1","Listing devices"),window.acsDevKpi?window.acsDevKpi(p,Re):null,p(Qe,c)'],
    // sidebar (menu Administrasi + menu tambahan) juga di halaman Overview/Devices/Faults pada tata letak modern
    ['if(Xl.includes(e.attrs.page)){n="admin";let s={};s.page=e.attrs.page,t=(0,lt.default)(jo,s)}',
     'if(Xl.includes(e.attrs.page)){n="admin";let s={};s.page=e.attrs.page,t=(0,lt.default)(jo,s)}else if(window.acsAllMenu&&window.acsAllMenu()){let s={};s.page=e.attrs.page,t=(0,lt.default)(jo,s)}']
  );
}
for (const [a, b] of patches) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error("titik sisip ditemukan " + n + "x (harus 1): " + a.slice(0, 70) + "... -- versi GenieACS tidak didukung"); process.exit(3); }
  s = s.replace(a, () => b);
}
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\r/g, "") + "\n";
// theme-runtime.js (tema + token warna) lalu modern-ui.js (tata letak sidebar, dashboard, kartu) -- keduanya berjalan di browser
const THEME = withTheme ? rd("theme-runtime.js") + rd("modern-ui.js") : "";
fs.writeFileSync(out, MARK + "\n" + THEME + s);
console.log("patch OK (bot:" + (port || "-") + " peta:" + (withMap ? "ya" : "-") + " botpage:" + (withBotPage ? "ya" : "-") + " tema:" + (withTheme ? "ya" : "-") + " wa:" + (withWaPage ? "ya" : "-") + " bridge:" + (withBridge ? "ya" : "-") + " update:" + (withUpdate ? "ya" : "-") + " status:" + (withStatus ? "ya" : "-") + " voice:" + (withVoice ? "ya" : "-") + " portal:" + (withPortal ? "ya" : "-") + " nbi:" + (withNbi ? "ya" : "-") + " uplink:" + (withUplink ? "ya" : "-") + " acsurl:" + (withAcsUrl ? "ya" : "-") + ")");
