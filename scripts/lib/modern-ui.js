// Tampilan modern untuk UI GenieACS: sidebar kiri bergrup, kartu & tabel, dashboard (donat / progress bar / kartu KPI).
// Dijalankan di BROWSER: ui-admin-menu.js menyisipkan file ini apa adanya ke awal bundle app-*.js, tepat setelah theme-runtime.js.
// Harus berdiri sendiri (tidak memakai variabel lain di bundle). Semua warna memakai token --acs-* dari theme-runtime.js,
// jadi 11 tema (terang & gelap) otomatis ikut. Tata letak bisa dikembalikan ke klasik dari panel tema ("Tata letak").
//
// Cara kerja tata letak: DOM GenieACS = body > [#header(.logo, nav, .user-menu), #content-wrapper(#side-menu, #content)].
// #header dan #content-wrapper dijadikan `display: contents`, sehingga semua anaknya menjadi item grid milik <body>:
// kolom 1 = sidebar (logo / menu Monitoring / menu Administrasi / pengguna), kolom 2 = #content. Tanpa mengubah DOM Mithril.
;(function () {
  "use strict";
  var d = document, h = d.documentElement, LK = "acs_layout", OK = "acs_ov";

  function lay() { try { return localStorage.getItem(LK) === "klasik" ? "klasik" : "modern"; } catch (e) { return "modern"; } }
  function ovMode() { try { var v = localStorage.getItem(OK); return v === "bar" || v === "kpi" ? v : "donat"; } catch (e) { return "donat"; } }
  function apply() {
    var on = lay() === "modern", vp = d.getElementById("acs-vp");
    h.classList.toggle("acs-modern", on);
    h.setAttribute("data-acs-ov", ovMode());
    // index.html GenieACS tidak punya meta viewport -> ponsel merender halaman selebar 980 px dan tata letak mobile tidak pernah aktif
    if (on && !vp && !d.querySelector("meta[name=viewport]")) {
      var mv = d.createElement("meta");
      mv.id = "acs-vp"; mv.name = "viewport"; mv.content = "width=device-width,initial-scale=1,viewport-fit=cover";
      (d.head || h).appendChild(mv);
    } else if (!on && vp) vp.parentNode.removeChild(vp);
  }

  // ---------- ikon (mask SVG, warna mengikuti teks) ----------
  function ico(inner) {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + inner + "</svg>";
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }
  var I = {
    overview: ico("<rect x='3' y='3' width='7' height='9' rx='1.5'/><rect x='14' y='3' width='7' height='5' rx='1.5'/><rect x='14' y='12' width='7' height='9' rx='1.5'/><rect x='3' y='16' width='7' height='5' rx='1.5'/>"),
    devices: ico("<rect x='3' y='13' width='18' height='7' rx='2'/><path d='M7 17h.01M11 17h.01M8 13V9M16 13V9M12 9a5 5 0 0 0-4-4M12 9a5 5 0 0 1 4-4'/>"),
    faults: ico("<path d='M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'/><path d='M12 9v4M12 17h.01'/>"),
    admin: ico("<circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z'/>"),
    presets: ico("<path d='M13 2 3 14h9l-1 8 10-12h-9z'/>"),
    provisions: ico("<path d='M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z'/><path d='M14 3v5h5M9 13h6M9 17h6'/>"),
    virtualParameters: ico("<path d='m16 18 6-6-6-6M8 6l-6 6 6 6'/>"),
    files: ico("<path d='M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'/>"),
    config: ico("<path d='M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6'/>"),
    users: ico("<path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2'/><circle cx='9' cy='7' r='4'/><path d='M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8'/>"),
    permissions: ico("<rect x='3' y='11' width='18' height='11' rx='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/>")
  };

  // ---------- CSS ----------
  var M = "html.acs-modern ";
  var css = [];
  function r(sel, body) { css.push(M + sel.split(",").join("," + M) + "{" + body + "}"); }
  function raw(s) { css.push(s); }

  // variabel tata letak
  raw("html.acs-modern{--sb-w:236px;--r:12px;--shadow:0 1px 2px rgba(0,0,0,.12),0 10px 28px -14px rgba(0,0,0,.45)}");
  raw("html.acs-modern,html.acs-modern body{background:var(--acs-bg)}");
  r("body", "display:grid;grid-template-columns:var(--sb-w) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) auto;height:100vh;margin:0;overflow:hidden;" +
    "color:var(--acs-text);font:13.5px/1.45 Inter,'Segoe UI',system-ui,-apple-system,Roboto,'Helvetica Neue',sans-serif;-webkit-font-smoothing:antialiased");
  r("body,body input,body button,body select,body textarea,body option", "font-family:Inter,'Segoe UI',system-ui,-apple-system,Roboto,'Helvetica Neue',sans-serif");
  raw("@supports (height:100dvh){html.acs-modern body,html.acs-modern #content{height:100dvh}}");
  // latar sidebar = item grid semu di kolom 1 yang membentang semua baris
  r("body::before", "content:'';grid-column:1;grid-row:1/-1;background:var(--acs-header);border-right:1px solid var(--acs-border)");
  r("#header,#content-wrapper", "display:contents");

  // --- logo
  r("#header>.logo", "grid-column:1;grid-row:1;position:relative;display:flex;align-items:center;gap:10px;padding:20px 18px 12px;min-width:0");
  r("#header>.logo>img", "height:30px;width:auto;max-width:150px;margin:0;display:block");
  r("#header>.logo>.version", "position:static;margin-left:auto;max-width:62px;overflow:hidden;white-space:nowrap;padding:2px 7px;border-radius:999px;background:var(--acs-soft);color:var(--acs-muted);font:600 10px/1.5 ui-monospace,Menlo,Consolas,monospace");

  // --- menu Monitoring (nav atas bawaan)
  r("#header>nav", "grid-column:1;grid-row:2;position:static;display:block;overflow:visible;padding:6px 12px 0;bottom:auto");
  var label = "display:block;padding:10px 8px 6px;font:700 10px/1.2 Inter,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--acs-muted)";
  r("#header>nav::before", "content:'Monitoring';" + label);
  r("#header>nav>ul", "display:block;margin:0;padding:0;list-style:none;font-weight:600");
  r("#header>nav>ul>li", "display:block;margin:2px 0;padding:0;background:none!important;border:0!important;border-radius:10px");
  var item = "display:flex;align-items:center;gap:11px;min-width:0;margin:0;padding:9px 11px;border:0;border-radius:10px;background:transparent;color:var(--acs-text);text-decoration:none;font-weight:600;font-size:13.5px";
  r("#header>nav>ul>li>a,#header>nav>ul>li>a:visited,#header>nav>ul>li>a:hover", item);
  r("#header>nav>ul>li>a:hover", "background:var(--acs-soft);color:var(--acs-text)");
  r("#header>nav>ul>li.active>a,#header>nav>ul>li.active>a:hover,#header>nav>ul>li.active>a:visited", "background:var(--acs-accent);color:var(--acs-on-accent);box-shadow:0 6px 14px -8px var(--acs-accent)");
  // ikon (mask)
  var icn = "content:'';flex:none;width:18px;height:18px;background:currentColor;-webkit-mask:var(--ico) center/contain no-repeat;mask:var(--ico) center/contain no-repeat;opacity:.92";
  r("#header>nav>ul>li>a::before,#side-menu>ul>li>a::before", icn);
  ["overview", "devices", "faults", "admin"].forEach(function (k) { r("#header>nav>ul>li>a[href='#!/" + k + "']", "--ico:" + I[k]); });
  // Admin bawaan: sembunyikan di halaman Admin (sidebar sudah menampilkan menu Administrasi)
  r("body:has(#side-menu) #header>nav>ul>li:has(>a[href='#!/admin'])", "display:none");

  // --- menu Administrasi (#side-menu bawaan + item tambahan Multitab)
  r("#side-menu", "grid-column:1;grid-row:3;width:auto;min-width:0;min-height:0;overflow-y:auto;padding:0 12px 14px;scrollbar-width:thin");
  r("#side-menu>ul", "margin:0;padding:0;list-style:none");
  r("#side-menu>ul>li", "margin:0");
  r("#side-menu>ul>li>a,#side-menu>ul>li>a:visited", item + ";padding:8px 11px;border-bottom-right-radius:10px;border-top-right-radius:10px");
  r("#side-menu>ul>li>a:hover", "background:var(--acs-soft);color:var(--acs-text);border-color:transparent");
  r("#side-menu>ul>li.active>a,#side-menu>ul>li.active>a:hover", "background:var(--acs-accent);color:var(--acs-on-accent);font-weight:600;box-shadow:0 6px 14px -8px var(--acs-accent)");
  r("#side-menu>ul>li.acs-sep", "margin:10px 0 2px;padding:10px 8px 6px;font:700 10px/1.2 Inter,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--acs-muted);opacity:1");
  ["presets", "provisions", "virtualParameters", "files", "config", "users", "permissions"].forEach(function (k) {
    r("#side-menu>ul>li>a[href='#!/admin/" + k + "']", "--ico:" + I[k]);
  });
  r("#side-menu>ul>li.acs-sep:first-child", "margin-top:0");
  r("#side-menu>ul>li>a.acs-x::before", "width:18px;height:18px"); // ikon item tambahan sudah dari theme-runtime (--ico)

  // --- pengguna (bawah sidebar)
  r("#header>.user-menu", "grid-column:1;grid-row:4;float:none;margin:0;padding:14px 16px;border-top:1px solid var(--acs-border);display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:600;overflow:hidden;text-overflow:ellipsis");
  r("#header>.user-menu button", "padding:6px 12px;border:1px solid var(--acs-border);border-radius:8px;background:transparent;color:var(--acs-text);font-weight:600");
  r("#header>.user-menu button:hover:enabled", "background:var(--acs-bad);border-color:var(--acs-bad);color:var(--acs-on-accent)");

  // --- konten
  r("#content", "grid-column:2;grid-row:1/-1;margin:0;padding:26px 30px 48px;overflow:auto;min-width:0;min-height:0;height:100vh;box-sizing:border-box");
  r("#content h1", "margin:0 0 16px;color:var(--acs-text);font-size:21px;font-weight:700;letter-spacing:-.01em");
  r("#content h2", "color:var(--acs-text);font-size:15px;font-weight:700");
  r("#content h3", "color:var(--acs-text);font-size:13px;font-weight:700;letter-spacing:.02em");
  r("#content a,#content a:visited", "text-decoration:none");
  r("#content a:hover", "background:transparent;color:var(--acs-accent);text-decoration:underline");
  r("#content a.acs-btn:hover", "text-decoration:none");

  // --- form & tombol
  r(".CodeMirror,textarea,select,input", "background:var(--acs-soft);color:var(--acs-text);border:1px solid var(--acs-border);border-radius:8px");
  r(".CodeMirror:is(:focus,:hover),textarea:is(:focus,:hover),select:is(:focus,:hover),input:is(:focus,:hover)", "border-color:var(--acs-accent)");
  r("textarea:focus,select:focus,input:focus", "outline:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--acs-accent) 28%,transparent)");
  r("input[type=checkbox],input[type=radio]:not(.acs-r)", "display:inline-block;width:15px;height:15px;margin:0;padding:0;accent-color:var(--acs-accent);vertical-align:middle");
  r(".filter", "margin:0 0 14px");
  r(".filter>input", "width:100%;max-width:560px;margin:4px 0;padding:9px 12px;font-size:13px;box-sizing:border-box");
  r(":is(input[type=button],button).primary", "padding:6px 14px;border:1px solid var(--acs-accent);border-radius:8px;background:var(--acs-accent);color:var(--acs-on-accent);font-weight:600");
  r(":is(input[type=button],button).primary:hover:enabled", "background:var(--acs-accent);color:var(--acs-on-accent);filter:brightness(1.12)");
  r(":is(input[type=button],button).critical", "padding:6px 14px;border:1px solid var(--acs-bad);border-radius:8px;background:transparent;color:var(--acs-bad);font-weight:600");
  r(":is(input[type=button],button).critical:hover:enabled", "background:var(--acs-bad);color:var(--acs-on-accent)");
  r(".actions-bar>button", "margin-right:8px");

  // --- tabel (Devices, Faults, Presets, dst.)
  r("table.table", "border-collapse:separate;border-spacing:0;min-width:100%;background:var(--acs-surface);border:1px solid var(--acs-border);border-radius:var(--r);box-shadow:var(--shadow)");
  r("table.table thead tr", "background:var(--acs-soft)");
  r("table.table th", "padding:11px 12px;border-bottom:1px solid var(--acs-border);background:transparent;color:var(--acs-muted);font:700 10.5px/1.2 Inter,system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;white-space:nowrap");
  r("table.table thead tr:first-child th:first-child", "border-top-left-radius:calc(var(--r) - 1px)");
  r("table.table thead tr:first-child th:last-child", "border-top-right-radius:calc(var(--r) - 1px)");
  r("table.table td", "padding:9px 12px");
  r("table.table.highlight>tbody>tr>td", "border-bottom:1px solid color-mix(in srgb,var(--acs-border) 70%,transparent)");
  r("table.table.highlight>tbody>tr:last-child>td", "border-bottom:0");
  r("table.table.highlight>tbody>tr:hover", "background:var(--acs-soft)");
  r("table.table tfoot td", "padding:12px;color:var(--acs-muted)");
  r("table.table th button", "color:var(--acs-muted)");
  // tombol di dalam baris (Summon dst.) lebih ringkas
  r("table.table td :is(input[type=button],button).primary", "padding:3px 11px;font-size:12px");

  // --- badge status (titik berwarna dari Config: biru-muda = baik, kuning = waspada, merah = kritis)
  r(".overview-dot", "display:inline-flex;align-items:center;gap:6px;margin-left:8px;padding:2px 10px 2px 8px;border-radius:999px;background:var(--acs-soft);color:var(--acs-text);font-size:12px;font-weight:600;vertical-align:middle");
  r(".overview-dot>svg", "margin:0;flex:none");
  r(".overview-dot>svg>circle", "stroke:none");
  r("td>.inform>.overview-dot", "margin-left:0");
  var tone = function (hexes, col) {
    var sel = hexes.map(function (x) { return ".overview-dot:has(circle[fill='" + x + "' i])"; }).join(",");
    r(sel, "background:color-mix(in srgb," + col + " 16%,transparent);color:" + col);
  };
  tone(["#00DBFF"], "var(--acs-ok)");
  tone(["#FFFA00"], "var(--acs-warn)");
  tone(["#FF2400"], "var(--acs-bad)");
  r("span.na", "color:var(--acs-muted)");
  r("span.tag", "border-radius:6px");

  // --- halaman Overview: kartu grafik
  r("#content.page-overview>h1", "margin:24px 0 12px;color:var(--acs-muted);font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;text-align:left");
  r(".overview-chart-group", "display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:16px;justify-content:stretch;margin-bottom:6px");
  r(".overview-chart", "display:flex;flex-direction:column;min-width:0;padding:16px 18px 18px;background:var(--acs-surface);border:1px solid var(--acs-border);border-radius:14px;box-shadow:var(--shadow)");
  r(".overview-chart>h2", "margin:0 0 14px;color:var(--acs-muted);font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;text-align:left");
  r(".pie-chart", "--dn:120px;position:relative;display:flex;flex:1;align-items:center;gap:16px;margin:0;text-align:left");
  r(".pie-chart>svg", "flex:none;width:var(--dn);height:var(--dn);-webkit-mask:radial-gradient(circle closest-side,transparent 0 61%,#000 62%);mask:radial-gradient(circle closest-side,transparent 0 61%,#000 62%)");
  r(".pie-chart>svg>path", "stroke:var(--acs-surface);stroke-width:2.5px");
  r(".pie-chart::before", "content:attr(data-total);position:absolute;left:0;top:50%;width:var(--dn);transform:translateY(-62%);text-align:center;color:var(--acs-text);font:800 calc(var(--dn)*.18)/1 Inter,system-ui,sans-serif;pointer-events:none");
  r(".pie-chart::after", "content:'TOTAL';position:absolute;left:0;top:50%;width:var(--dn);transform:translateY(calc(var(--dn)*.09));text-align:center;color:var(--acs-muted);font:700 9px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;pointer-events:none");
  r(".pie-chart>.legend", "flex:1;min-width:0;margin:0;display:flex;flex-direction:column;gap:7px;text-align:left");
  r(".legend-line", "display:grid;grid-template-columns:10px minmax(0,1fr) auto auto;align-items:center;gap:6px;font-size:12.5px");
  r(".legend-line>.color", "width:10px;height:10px;margin:0;border:0;border-radius:3px");
  r(".legend-line>.lbl", "overflow:hidden;color:var(--acs-muted);text-overflow:ellipsis;white-space:nowrap");
  r(".legend-line>a,.legend-line>a:visited", "padding:0 3px;border-radius:4px;color:var(--acs-text);font-weight:700;text-decoration:none");
  r(".legend-line>a:hover", "background:var(--acs-accent);color:var(--acs-on-accent);text-decoration:none");
  r(".legend-line>.pct", "min-width:36px;color:var(--acs-muted);font-size:11px;text-align:right");
  r(".legend-total", "display:block;margin-top:4px;padding-top:9px;border-top:1px dashed var(--acs-border);color:var(--acs-muted);font-size:12px");
  // mode: progress bar
  raw("html.acs-modern[data-acs-ov=bar] .pie-chart{display:block}");
  raw("html.acs-modern[data-acs-ov=bar] .pie-chart>svg,html.acs-modern[data-acs-ov=bar] .pie-chart::before,html.acs-modern[data-acs-ov=bar] .pie-chart::after,html.acs-modern[data-acs-ov=bar] .legend-line>.color{display:none}");
  raw("html.acs-modern[data-acs-ov=bar] .legend{gap:12px}");
  raw("html.acs-modern[data-acs-ov=bar] .legend-line{grid-template-columns:minmax(0,1fr) auto auto;row-gap:6px}");
  raw("html.acs-modern[data-acs-ov=bar] .legend-line::after{content:'';grid-column:1/-1;height:7px;border-radius:99px;background:linear-gradient(to right,var(--c,var(--acs-accent)) var(--p,0%),var(--acs-soft) var(--p,0%))}");
  // mode: kartu KPI
  raw("html.acs-modern[data-acs-ov=kpi] .pie-chart{display:block}");
  raw("html.acs-modern[data-acs-ov=kpi] .pie-chart>svg,html.acs-modern[data-acs-ov=kpi] .pie-chart::before,html.acs-modern[data-acs-ov=kpi] .pie-chart::after,html.acs-modern[data-acs-ov=kpi] .legend-line>.color{display:none}");
  raw("html.acs-modern[data-acs-ov=kpi] .legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:10px}");
  raw("html.acs-modern[data-acs-ov=kpi] .legend-line{grid-template-columns:1fr;gap:2px;padding:11px 12px;border-radius:11px;background:var(--acs-soft);border-left:3px solid var(--c,var(--acs-accent))}");
  raw("html.acs-modern[data-acs-ov=kpi] .legend-line>a{order:1;font-size:24px;line-height:1.15;padding:0}");
  raw("html.acs-modern[data-acs-ov=kpi] .legend-line>.lbl{order:2;font-size:12px}");
  raw("html.acs-modern[data-acs-ov=kpi] .legend-line>.pct{order:3;min-width:0;text-align:left}");
  raw("html.acs-modern[data-acs-ov=kpi] .legend-total{grid-column:1/-1}");

  // --- bar judul Overview (acsOvBar)
  r(".acs-ovbar", "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin:0 0 14px;padding:14px 18px;background:var(--acs-surface);border:1px solid var(--acs-border);border-radius:14px;box-shadow:var(--shadow)");
  r(".acs-ovbar b", "display:block;color:var(--acs-text);font-size:15px");
  r(".acs-ovbar small", "display:block;margin-top:2px;color:var(--acs-muted);font-size:12px");
  r(".acs-seg", "display:inline-flex;gap:3px;padding:3px;background:var(--acs-soft);border:1px solid var(--acs-border);border-radius:11px");
  r(".acs-seg>button", "padding:6px 14px;border:0;border-radius:8px;background:transparent;color:var(--acs-muted);font-size:12.5px;font-weight:600;cursor:pointer");
  r(".acs-seg>button:hover:enabled", "background:var(--acs-surface);color:var(--acs-text)");
  r(".acs-seg>button.on,.acs-seg>button.on:hover:enabled", "background:var(--acs-accent);color:var(--acs-on-accent);box-shadow:0 4px 12px -6px var(--acs-accent)");

  // --- kartu statistik di atas daftar perangkat (acsDevKpi)
  r(".acs-kpis", "display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin:0 0 18px");
  r(".acs-kpi", "display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;background:var(--acs-surface);border:1px solid var(--acs-border);border-left:3px solid var(--k);border-radius:12px;box-shadow:var(--shadow)");
  r(".acs-kpi>div>small", "display:block;color:var(--acs-muted);font:700 10px/1.2 Inter,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase");
  r(".acs-kpi>div>b", "display:block;margin-top:5px;color:var(--acs-text);font-size:26px;line-height:1;font-weight:800");
  r(".acs-kpi>div>em", "display:block;margin-top:5px;color:var(--acs-muted);font-size:11px;font-style:normal;font-weight:600");
  r(".acs-kpi>i", "flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--k) 16%,transparent)");
  r(".acs-kpi>i::after", "content:'';width:11px;height:11px;border-radius:50%;background:var(--k);box-shadow:0 0 0 3px color-mix(in srgb,var(--k) 30%,transparent)");

  // --- tab halaman device (Config ui.device.0): segmented control
  r("input.acs-r", "display:none");
  r(".acs-bar", "display:inline-flex;flex-wrap:wrap;gap:3px;margin:0 0 16px;padding:4px;background:var(--acs-soft);border:1px solid var(--acs-border);border-radius:12px");
  r(".acs-bar .acs-l,.acs-bar .acs-l1,.acs-bar:has(.acs-r:checked) .acs-l1", "padding:7px 14px;border:0;border-radius:9px;background:transparent;color:var(--acs-muted);font-size:12.5px;font-weight:600");
  r(".acs-bar .acs-l:hover,.acs-bar:has(.acs-r:checked) .acs-l1:hover", "background:var(--acs-surface);color:var(--acs-text)");
  r(".acs-bar .acs-l1,.acs-bar .acs-r:checked+label.acs-l,.acs-bar .acs-r:checked+label.acs-l:hover", "background:var(--acs-accent);color:var(--acs-on-accent);box-shadow:0 4px 12px -6px var(--acs-accent)");
  r(".acs-bar:has(.acs-r:checked) .acs-l1:not(:hover)", "background:transparent;color:var(--acs-muted);box-shadow:none");
  r(".acs-bar:has(.acs-r:checked) .acs-l1:hover", "background:var(--acs-surface);color:var(--acs-text);box-shadow:none");

  // --- panel device: tabel parameter jadi kartu
  r("table.parameter-list", "border-collapse:separate;border-spacing:0");
  r("table.parameter-list th", "min-width:230px;padding:8px 24px 8px 0;color:var(--acs-muted);font-weight:600;text-align:left;vertical-align:top");
  r("table.parameter-list td", "padding:8px 0");
  r(".all-parameters>input", "width:100%;max-width:700px;box-sizing:border-box;padding:8px 12px");
  r(".all-parameters>.parameter-list", "border:1px solid var(--acs-border);border-radius:10px;background:var(--acs-surface)");

  // --- halaman iframe Multitab (Peta, Bot, Status, ...): isi tinggi layar penuh, tanpa header lama
  r("#content>iframe", "height:calc(100vh - 104px)!important;min-height:480px;border-radius:14px");

  // --- popup, drawer, notifikasi
  r(".overlay-wrapper>.overlay", "border-radius:16px;border:1px solid var(--acs-border);box-shadow:0 24px 60px -20px rgba(0,0,0,.6)");
  r("#header>.drawer-wrapper>.drawer", "border-radius:0 0 14px 14px");
  r("#header>.drawer-wrapper>.notifications-wrapper>.notification", "border-radius:12px");
  r(".wizard-dialog", "border-radius:14px;border:1px solid var(--acs-border)");
  r(".progress", "height:3px;background:transparent");

  // --- layar kecil (<= 900px): bar atas (menu + logo + keluar), tab bawah (Overview/Devices/Faults), laci menu dari kiri
  raw("#acs-topbar{display:none}");
  raw("@media (max-width:900px){" +
    "html.acs-nav-open{overflow:hidden}" +
    M + "body{display:block;height:auto;overflow:visible}" +
    M + "body::before{display:none}" +
    "html.acs-modern.acs-nav-open body::before{display:block;content:'';position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.5)}" +
    // bar atas
    M + "#acs-topbar{display:flex;position:fixed;top:0;left:0;right:0;z-index:80;box-sizing:border-box;height:calc(56px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 8px 0;align-items:center;justify-content:space-between;background:var(--acs-header);border-bottom:1px solid var(--acs-border)}" +
    M + "#acs-topbar button{display:grid;place-items:center;width:42px;height:42px;padding:0;border:0;border-radius:12px;background:transparent;color:var(--acs-text);cursor:pointer}" +
    M + "#acs-topbar button:active{background:var(--acs-soft)}" +
    M + "#acs-topbar svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    M + "#header>.logo{position:fixed;top:env(safe-area-inset-top);left:56px;z-index:81;height:56px;padding:0;display:flex;align-items:center}" +
    M + "#header>.logo>img{height:26px;max-width:170px}" +
    M + "#header>.logo>.version{display:none}" +
    M + "#header>.user-menu{display:none}" +
    // tab bawah
    M + "#header>nav{position:fixed;left:0;right:0;bottom:0;z-index:80;display:block;overflow:visible;padding:6px 10px calc(6px + env(safe-area-inset-bottom));background:var(--acs-header);border-top:1px solid var(--acs-border)}" +
    M + "#header>nav::before{display:none}" +
    M + "#header>nav>ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}" +
    M + "#header>nav>ul>li{margin:0}" +
    M + "#header>nav>ul>li>a," + M + "#header>nav>ul>li>a:visited," + M + "#header>nav>ul>li>a:hover{flex-direction:column;justify-content:center;gap:3px;padding:7px 4px;border-radius:12px;font-size:11px;text-align:center}" +
    M + "#header>nav>ul>li>a::before{width:22px;height:22px}" +
    M + "#header>nav>ul>li.active>a," + M + "#header>nav>ul>li.active>a:visited," + M + "#header>nav>ul>li.active>a:hover{background:color-mix(in srgb,var(--acs-accent) 16%,transparent);color:var(--acs-accent);box-shadow:none}" +
    // laci menu
    M + "#side-menu{position:fixed;top:0;bottom:0;left:0;z-index:100;box-sizing:border-box;width:min(84vw,320px);display:block;padding:16px 12px calc(28px + env(safe-area-inset-bottom));overflow-x:hidden;overflow-y:auto;background:var(--acs-header);border-right:1px solid var(--acs-border);transform:translateX(-105%);visibility:hidden;transition:transform .22s ease,visibility 0s linear .22s}" +
    "html.acs-modern.acs-nav-open #side-menu{transform:none;visibility:visible;transition-delay:0s;box-shadow:0 0 40px rgba(0,0,0,.45)}" +
    M + "#side-menu>ul{display:block}" +
    M + "#side-menu>ul>li.acs-sep{display:block}" +
    M + "#side-menu>ul>li>a," + M + "#side-menu>ul>li>a:visited{padding:11px 12px;font-size:14px}" +
    // konten
    M + "#content{height:auto;overflow:visible;padding:calc(68px + env(safe-area-inset-top)) 12px calc(88px + env(safe-area-inset-bottom))}" +
    M + "#content>iframe{height:calc(100vh - 170px)!important;min-height:420px}" +
    M + "#acs-theme-btn{right:12px;bottom:calc(76px + env(safe-area-inset-bottom));padding:11px;gap:0;font-size:0}" +
    M + "#acs-theme-panel{right:12px;bottom:calc(126px + env(safe-area-inset-bottom))}" +
    M + "table.table{display:block;overflow-x:auto;max-width:100%}" +
    "}");
  raw("@supports (height:100dvh){@media (max-width:900px){html.acs-modern #content>iframe{height:calc(100dvh - 170px)!important}}}");
  // ponsel: ringkasan padat, donat kecil, label boleh turun baris (tidak terpotong), persen disembunyikan (ada di mode Progress Bar / Kartu KPI)
  var D = "html.acs-modern:not([data-acs-ov=bar]):not([data-acs-ov=kpi]) ";
  raw("@media (max-width:600px){" +
    M + ".acs-ovbar{padding:10px 12px;gap:8px}" +
    M + ".acs-ovbar b{font-size:14px}" +
    M + ".acs-ovbar small{display:none}" +
    M + ".acs-seg{width:100%}" +
    M + ".acs-seg>button{flex:1;padding:7px 4px}" +
    M + ".acs-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px}" +
    M + ".acs-kpi{padding:11px 12px}" +
    M + ".acs-kpi>div>b{font-size:23px}" +
    M + ".acs-kpi>i{display:none}" +
    M + "#content.page-overview>h1{margin:18px 0 10px}" +
    M + ".overview-chart-group{grid-template-columns:1fr;gap:12px}" +
    M + ".overview-chart{padding:14px}" +
    M + ".overview-chart>h2{margin-bottom:10px}" +
    D + ".pie-chart{--dn:96px;gap:12px}" +
    D + ".legend{gap:6px}" +
    D + ".legend-line{grid-template-columns:10px minmax(0,1fr) auto;font-size:12px}" +
    D + ".legend-line>.pct{display:none}" +
    "}");
  // ---------- ponsel & tablet: laci edit (Queue/Commit), popup, halaman device ----------
  // Bawaan GenieACS: laci selebar 720 px (margin-left:-360px) dan popup min-width 700 px, sehingga di ponsel tombol
  // Queue/Commit berada di luar layar; laci juga tertutup bar atas (z-index 10 < 80).
  var DR = M + "#header>.drawer-wrapper";
  raw("@media (max-width:900px){" +
    DR + "{top:calc(60px + env(safe-area-inset-top));left:8px;right:8px;width:auto;margin:0;z-index:90}" +
    DR + ">.drawer{max-height:calc(100vh - 170px);max-height:calc(100dvh - 170px);overflow-y:auto;border-top:1px solid var(--acs-border);border-radius:14px}" +
    DR + ">.drawer>div{padding:10px 12px}" +
    DR + ">.drawer>.status{flex-wrap:wrap;align-items:center;gap:6px}" +
    DR + ">.drawer>.status>span{margin:0}" +
    DR + ">.drawer>.status>.actions{display:flex;flex:1 1 100%;gap:8px}" +
    DR + " button{min-height:42px;margin:0;padding:8px 14px}" +
    DR + ">.drawer .actions>button{flex:1}" +
    DR + ">.drawer>.staging .parameter{display:block;max-width:100%;overflow-wrap:anywhere;white-space:normal}" +
    DR + ">.drawer>.staging input:not([type=checkbox])," + DR + ">.drawer>.staging select{width:100%;min-height:44px;margin:6px 0 8px;padding:8px 10px;box-sizing:border-box;font-size:16px}" +
    DR + ">.drawer>.staging .actions{display:flex;gap:8px}" +
    DR + ">.drawer>.queue{max-height:40vh}" +
    DR + ">.drawer>.queue>div{flex-wrap:wrap;align-items:center;gap:4px}" +
    DR + ">.drawer>.queue .parameter," + DR + ">.drawer>.queue .value{max-width:100%;overflow-wrap:anywhere;white-space:normal}" +
    M + ".overlay-wrapper>.overlay{box-sizing:border-box;width:94vw;max-width:94vw;max-height:86vh;max-height:86dvh;padding:12px}" +
    M + ".overlay>.put-form{min-width:0;width:100%}" +
    M + ".overlay :is(input:not([type=checkbox]):not([type=radio]),select,textarea,.CodeMirror){max-width:100%;box-sizing:border-box;font-size:16px}" +
    "}");
  raw("@media (max-width:600px){" +
    M + "#content h1{font-size:16px;overflow-wrap:anywhere}" +
    // tab halaman device: satu baris yang bisa digeser ke samping (label tidak terpotong / bertumpuk)
    M + ".acs-bar{display:flex;flex-wrap:nowrap;gap:4px;width:100%;box-sizing:border-box;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;scrollbar-width:none;overscroll-behavior-x:contain;-webkit-mask-image:linear-gradient(90deg,#000 90%,transparent);mask-image:linear-gradient(90deg,#000 90%,transparent)}" +
    M + ".acs-bar::-webkit-scrollbar{display:none}" +
    M + ".acs-bar label{flex:0 0 auto;white-space:nowrap;text-align:center;padding:9px 14px!important;font-size:13px!important;scroll-snap-align:center}" +
    // daftar label : nilai (Ringkasan, LAN Config, Admin Web)
    M + "table.parameter-list{width:100%}" +
    M + "table.parameter-list th{min-width:0;width:40%;padding:8px 10px 8px 0;overflow-wrap:anywhere}" +
    M + "table.parameter-list td{overflow-wrap:anywhere;vertical-align:top}" +
    // tabel WiFi / WAN / LAN Host: tiap baris menjadi kartu, semua kolom terlihat tanpa geser
    M + ".acs-p table.table{display:block;overflow:visible;min-width:0;width:100%;background:transparent;border:0;box-shadow:none}" +
    M + ".acs-p table.table thead{display:none}" +
    M + ".acs-p table.table tbody," + M + ".acs-p table.table tfoot," + M + ".acs-p table.table tfoot tr," + M + ".acs-p table.table tfoot td{display:block}" +
    M + ".acs-p table.table tbody>tr{display:block;margin:0 0 10px;padding:4px 12px;background:var(--acs-surface);border:1px solid var(--acs-border);border-radius:12px}" +
    M + ".acs-p table.table tbody>tr>td{display:grid;grid-template-columns:minmax(0,38%) minmax(0,1fr);gap:10px;align-items:center;min-height:36px;padding:3px 0;border:0;text-align:left;overflow-wrap:anywhere}" +
    M + ".acs-p table.table tbody>tr>td:empty[data-label='']{display:none}" +
    M + ".acs-p table.table tbody>tr>td:empty:not([data-label=''])::after{content:'—';color:var(--acs-muted)}" +
    M + ".acs-p table.table tbody>tr>td:empty[data-label='']+td{border-top:0}" +
    M + ".acs-p .parameter-value{display:flex;align-items:center;gap:6px;min-width:0}" +
    M + ".acs-p table.table tbody>tr>td:not(:empty)+td," + M + ".acs-p table.table tbody>tr>td[data-label]:not([data-label=''])+td{border-top:1px solid color-mix(in srgb,var(--acs-border) 55%,transparent)}" +
    M + ".acs-p table.table tbody>tr>td::before{content:attr(data-label);color:var(--acs-muted);font-size:12px;font-weight:600}" +
    M + ".acs-p table.table tbody>tr>td:not([data-label]),"+ M + ".acs-p table.table tbody>tr>td[data-label='']{display:block;text-align:right}" +
    M + ".acs-p table.table tbody>tr>td .long-text{max-width:100%;white-space:normal;overflow-wrap:anywhere}" +
    M + ".acs-p .parameter-value button{min-width:36px;min-height:34px}" +
    "}");
  // ONT menyembunyikan password (terbaca kosong): beri keterangan supaya tidak dikira gagal
  r(".acs-p td[data-label*='Password'] .parameter-value>span:empty::before", "content:'(disembunyikan ONT)';color:var(--acs-muted);font-size:12px;font-style:italic");
  // judul branding (.logo::after) mengikuti tinggi bar
  r("#header>.logo::after", "margin:0 0 0 4px;font-size:16px;line-height:1.2;white-space:nowrap");

  raw("@media (min-width:1500px){" + M + ".pie-chart{--dn:140px}" + "}");

  raw("html:not(.acs-modern) .legend-line>.lbl::after{content:': '}html:not(.acs-modern) .legend-line>.pct::before{content:' ('}html:not(.acs-modern) .legend-line>.pct::after{content:')'}");

  var st = d.createElement("style");
  st.id = "acs-modern-css";
  st.textContent = css.join("\n");
  (d.head || h).appendChild(st);

  // ---------- sidebar di semua halaman ----------
  // Menu Administrasi bawaan GenieACS hanya dirender di halaman Admin. Pada tata letak modern patch bundle merendernya di semua
  // halaman, dan di sini urutannya dibuat: Monitoring (nav atas) -> menu tambahan Multitab -> Administrasi.
  window.acsAllMenu = function () { return lay() === "modern"; };
  window.acsOrder = function (n, k, m) {
    if (lay() !== "modern" || !n || n.length <= 0) return n;
    var def = n.slice(0, k), extra = n.slice(k);
    var head = def.length ? [m("li.acs-sep", "Administrasi")] : [];
    return extra.concat(head, def);
  };

  // ---------- Overview: bar judul + pemilih gaya grafik ----------
  function setOv(v) {
    try { localStorage.setItem(OK, v); } catch (e) { /* abaikan */ }
    apply();
    if (window.acsRedraw) window.acsRedraw();
  }
  // dipanggil dari patch di halaman Overview; `m` = fungsi Mithril milik bundle
  window.acsOvBar = function (m, count) {
    if (lay() !== "modern") return null;
    var cur = ovMode();
    function b(k, t) { return m("button", { type: "button", class: cur === k ? "on" : "", onclick: function () { setOv(k); } }, t); }
    var bar = m(".acs-ovbar", [
      m("div", [m("b", "Ringkasan Jaringan & Perangkat"), m("small", "Pilih gaya tampilan grafik sesuai kenyamanan Anda")]),
      m(".acs-seg", [b("donat", "Donat"), b("bar", "Progress Bar"), b("kpi", "Kartu KPI")])
    ]);
    return [bar, count ? kpiRow(m, count) : null];
  };

  // ---------- Devices: kartu statistik (Total / Online / Offline / Kritis) ----------
  // Definisi sama dengan grafik Overview: online = inform terakhir < 6 menit; kritis = RX power <= -27 dBm.
  var ON = [">", ["PARAM", "Events.Inform"], ["-", ["FUNC", "NOW"], 360000]];
  function rx(p) { return ["LIKE", ["PARAM", "VirtualParameters.RXPower"], p]; }
  var CRIT = ["OR", ["OR", rx("-27%"), rx("-28%")], ["OR", ["OR", rx("-29%"), rx("-3%")], rx("-4%")]];
  // dipanggil dari patch di halaman Overview dan Devices; `count` = fungsi hitung milik bundle (store.count)
  function kpiRow(m, count) {
    var tot, on, cr;
    try { tot = count("devices", true); on = count("devices", ON); cr = count("devices", CRIT); } catch (e) { return null; }
    var t = tot && tot.value, o = on && on.value, c = cr && cr.value;
    var ok = function (v) { return v != null && !isNaN(v); };
    var off = ok(t) && ok(o) ? Math.max(0, t - o) : null;
    function pc(v) { return ok(t) && ok(v) && t > 0 ? (v * 100 / t).toFixed(1) + "%" : ""; }
    function card(lbl, v, col, sub) {
      return m(".acs-kpi", { style: "--k:" + col }, [m("div", [m("small", lbl), m("b", ok(v) ? String(v) : "…"), sub ? m("em", sub) : null]), m("i")]);
    }
    return m(".acs-kpis", [
      card("Total ONU", t, "var(--acs-accent)", "semua perangkat"),
      card("Online", o, "var(--acs-ok)", pc(o)),
      card("Offline", off, "var(--acs-warn)", pc(off)),
      card("Kritis", c, "var(--acs-bad)", pc(c))
    ]);
  }
  window.acsDevKpi = function (m, count) { return lay() === "modern" ? kpiRow(m, count) : null; };

  // ---------- panel tema: pilihan tata letak ----------
  function syncPanel() {
    var p = d.getElementById("acs-theme-panel");
    if (!p) return;
    var s = p.querySelector(".acs-lay");
    if (!s) {
      var hd = d.createElement("h4"); hd.textContent = "Tata letak";
      var g = d.createElement("div"); g.className = "g acs-lay";
      [["modern", "Sidebar"], ["klasik", "Klasik"]].forEach(function (x) {
        var o = d.createElement("button");
        o.type = "button"; o.className = "o"; o.setAttribute("data-lay", x[0]);
        var nm = d.createElement("span"); nm.className = "nm"; nm.textContent = x[1];
        o.appendChild(nm);
        o.onclick = function () { window.acsSetLayout(x[0]); };
        g.appendChild(o);
      });
      p.appendChild(hd); p.appendChild(g);
      s = g;
    }
    var cur = lay(), os = s.querySelectorAll(".o");
    for (var i = 0; i < os.length; i++) os[i].className = "o" + (os[i].getAttribute("data-lay") === cur ? " on" : "");
  }
  window.acsSetLayout = function (v) {
    try { localStorage.setItem(LK, v === "klasik" ? "klasik" : "modern"); } catch (e) { /* abaikan */ }
    apply();
    syncPanel();
    if (window.acsRedraw) window.acsRedraw();
  };

  // ---------- bar atas ponsel (di <html>, bukan <body>: Mithril mengosongkan body saat start) ----------
  function mkBar() {
    if (d.getElementById("acs-topbar")) return;
    var b = d.createElement("div");
    b.id = "acs-topbar";
    b.innerHTML = '<button type="button" class="acs-mb" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      '<button type="button" class="acs-lo" aria-label="Log out"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></button>';
    b.querySelector(".acs-mb").onclick = function () { h.classList.toggle("acs-nav-open"); };
    b.querySelector(".acs-lo").onclick = function () {
      var x = d.querySelector("#header>.user-menu button");
      if (x && confirm("Keluar dari akun?")) x.click();
    };
    h.appendChild(b);
  }
  d.addEventListener("click", function (e) {
    if (!h.classList.contains("acs-nav-open")) return;
    var t = e.target;
    if (!t || !t.closest || t.closest("#acs-topbar .acs-mb")) return;
    if (t.closest("#side-menu a") || !t.closest("#side-menu")) h.classList.remove("acs-nav-open");
  }, true);
  window.addEventListener("hashchange", function () { h.classList.remove("acs-nav-open"); });

  // nama kolom ditempel ke tiap sel tabel halaman device, dipakai tampilan kartu di ponsel
  function labelCells() {
    var ts = d.querySelectorAll(".acs-p table.table");
    for (var i = 0; i < ts.length; i++) {
      var th = ts[i].querySelectorAll("thead th"), tr = ts[i].querySelectorAll("tbody>tr");
      for (var j = 0; j < tr.length; j++) {
        var td = tr[j].children, col = 0;
        for (var k = 0; k < td.length; k++) {
          var t = th[col] && td[k].colSpan === 1 ? th[col].textContent : "";
          col += td[k].colSpan;
          if (td[k].getAttribute("data-label") !== t) td[k].setAttribute("data-label", t);
        }
      }
    }
  }
  // tab device yang dipilih digeser ke tengah bar (bar bisa digulir di ponsel)
  function centerTab() {
    var l = document.querySelector(".acs-bar .acs-r:checked+label") || document.querySelector(".acs-bar .acs-l1");
    var bar = l && l.closest(".acs-bar");
    if (bar && bar.scrollWidth > bar.clientWidth + 2) { var lr = l.getBoundingClientRect(), br = bar.getBoundingClientRect(); bar.scrollTo({ left: bar.scrollLeft + (lr.left - br.left) - (br.width - lr.width) / 2, behavior: "auto" }); }
  }
  document.addEventListener("click", function (e) { if (e.target && e.target.closest && e.target.closest(".acs-bar")) { setTimeout(centerTab, 60); setTimeout(centerTab, 300); } }, true);
  setTimeout(centerTab, 600);
  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; labelCells(); });
  }).observe(h, { childList: true, subtree: true, characterData: true });

  // ---------- banner "Configuration has been modified" ----------
  // GenieACS memunculkannya untuk SETIAP tulisan ke Config, termasuk data status (cek Update, bot WA, Voice AI, OTP portal)
  // yang tidak mengubah tampilan. Banner disembunyikan bila menu/halaman (clientConfig) dan hak akses sama dengan saat
  // halaman ini dimuat; bila berbeda (atau tidak bisa diperiksa) banner tampil seperti biasa.
  function stable(v) {
    if (Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
    if (v && typeof v === "object") return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stable(v[k]); }).join(",") + "}";
    return JSON.stringify(v);
  }
  var loaded = stable([window.clientConfig, window.permissionSets]), seenSnap = null, sameUi = false, checking = false;
  function pageValue(html, name) {
    var x = new RegExp("window\\." + name + " = (.*);\\r?\\n").exec(html);
    return JSON.parse(x[1]);
  }
  function banner() {
    var n = d.querySelectorAll(".notification");
    for (var i = 0; i < n.length; i++) if (n[i].textContent.indexOf("Configuration has been modified") >= 0) return n[i];
    return null;
  }
  function checkBanner() {
    var b = banner();
    if (!b || checking) return;
    b.style.display = sameUi ? "none" : "";
    checking = true;
    var opt = { credentials: "same-origin", cache: "no-store" };
    fetch("status", opt).then(function (r) {
      var snap = r.headers.get("x-config-snapshot");
      if (snap === seenSnap) return;
      return fetch("./", opt).then(function (p) { return p.text(); }).then(function (t) {
        sameUi = stable([pageValue(t, "clientConfig"), pageValue(t, "permissionSets")]) === loaded;
        seenSnap = snap;
      });
    }).catch(function () { sameUi = false; seenSnap = null; }).then(function () {
      checking = false;
      var el = banner();
      if (el) el.style.display = sameUi ? "none" : "";
    });
  }
  // sembunyikan dulu saat baru muncul supaya tidak berkedip, lalu periksa
  new MutationObserver(function () {
    var b = banner();
    if (b && !b.getAttribute("data-acs-seen")) { b.setAttribute("data-acs-seen", "1"); b.style.display = "none"; seenSnap = null; sameUi = true; checkBanner(); }
  }).observe(h, { childList: true, subtree: true });
  setInterval(checkBanner, 10000);

  apply();
  mkBar();
  setInterval(function () { syncPanel(); mkBar(); }, 1500);
})();
