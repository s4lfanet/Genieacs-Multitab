// Uji logika halaman URL ACS Massal (map/acsurl.html, bagian CORE) dengan API tiruan. Pakai: node tools/test-acsurl.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "../map/acsurl.html"), "utf8");
const core = html.split("/*CORE*/")[1].split("/*ENDCORE*/")[0];
const C = vm.createContext({ setTimeout, encodeURIComponent });
vm.runInContext(core, C);

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) pass++; else { fail++; console.log("GAGAL:", name); } }
const v = (x) => ({ value: [x] });

function fakeApi(replies) {
  const calls = [];
  const api = (method, url, body) => {
    calls.push(method + " " + decodeURIComponent(url));
    if (method === "POST") { api.body = body; return Promise.resolve(replies.shift()); }
    if (method === "GET") return Promise.resolve({ status: 200, json: [{ code: "cwmp.9002", message: "Internal error" }] });
    return Promise.resolve({ status: 200 });
  };
  api.calls = calls;
  return api;
}

(async () => {
  const now = Date.now();
  const r = C.toRow({ "DeviceID.ID": v("A-HG8145V5-1"), "DeviceID.Manufacturer": v("Huawei"), "InternetGatewayDevice.ManagementServer.URL": v("http://10.0.0.1:7547"), "Events.Inform": v(now - 60000) });
  ok("toRow url & param IGD", r.url === "http://10.0.0.1:7547" && r.param === "InternetGatewayDevice.ManagementServer.URL" && C.isOnline(r, now));
  const t = C.toRow({ "DeviceID.ID": v("x"), "Device.ManagementServer.URL": v("https://acs.example.com/") });
  ok("toRow TR-181", t.url === "https://acs.example.com/" && t.param === "Device.ManagementServer.URL");
  ok("toRow tanpa url", C.toRow({ "DeviceID.ID": v("x") }).url === "");
  ok("PPPoE '-' jadi kosong", C.toRow({ "DeviceID.ID": v("x"), "VirtualParameters.pppoeUsername": v("-") }).pppoe === "");
  ok("offline lama", C.isOnline({ last: now - 3600000 }, now) === false);

  for (const s of ["http://10.0.0.1:7547", "https://acs.example.com", "https://acs.example.com:7547/cwmp", "http://[2001:db8::1]:7547/", "http://acs-1.net"]) ok("URL sah: " + s, C.checkUrl(s) === "");
  for (const s of ["", "   ", "ftp://x", "10.0.0.1:7547", "http://", "http://a b", "http://x:99999", "http://x:0", "http://x/\"y", "http://x/<y>", "http://" + "a".repeat(260)]) ok("URL ditolak: " + JSON.stringify(s).slice(0, 30), C.checkUrl(s) !== "");
  ok("sameUrl abaikan / penutup & huruf", C.sameUrl("HTTP://ACS.Example.com:7547/", "http://acs.example.com:7547"));
  ok("sameUrl port default", C.sameUrl("http://a.id", "http://a.id:80") && C.sameUrl("https://a.id", "https://a.id:443/"));
  ok("sameUrl beda port", !C.sameUrl("http://a.id:7547", "http://a.id:7548"));
  ok("sameUrl beda path", !C.sameUrl("http://a.id/x", "http://a.id/y"));
  ok("sameUrl kosong vs url", !C.sameUrl("", "http://a.id"));

  ok("csv kutip", C.csvCell('a"b') === '"a""b"');
  ok("csv netralkan rumus", C.csvCell("=1+1") === '"\'=1+1"' && C.csvCell("@x") === '"\'@x"' && C.csvCell("-1") === '"\'-1"');
  ok("csv biasa", C.csvCell("andi@net") === '"andi@net"' && C.csvCell(null) === '""');

  const at = now - 5 * 60000;
  ok("verdict tanpa riwayat", C.verdict({ last: now }, null, now) === null);
  ok("verdict menunggu", C.verdict({ last: at - 1000 }, { at }, now).k === "wait");
  ok("verdict menunggu menyebut sisa menit", /15 menit/.test(C.verdict({ last: at - 1000 }, { at }, now).t));
  ok("verdict masih inform", C.verdict({ last: at + 200000 }, { at }, now).k === "still");
  ok("inform dalam masa tenggang bukan 'masih inform'", C.verdict({ last: at + 30000 }, { at }, now).k === "wait");
  ok("verdict pindah", C.verdict({ last: now - 31 * 60000 }, { at: now - 30 * 60000 }, now).k === "moved");
  ok("verdict masih inform setelah lama", C.verdict({ last: now - 60000 }, { at: now - 60 * 60000 }, now).k === "still");

  const task = { name: "setParameterValues", parameterValues: [["InternetGatewayDevice.ManagementServer.URL", "http://x:7547", "xsd:string"]] };
  let api = fakeApi([{ status: 200, cr: "OK", json: [{ _id: "t1", status: "done" }] }]);
  let x = await C.sendTask(api, "id 1", task, 1, 2);
  ok("done = ok", x.ok === true);
  ok("body berupa array task", Array.isArray(api.body) && api.body[0].parameterValues[0][2] === "xsd:string");
  api = fakeApi([{ status: 200, cr: "No contact from CPE", json: [{ _id: "t2", status: "pending" }] }]);
  x = await C.sendTask(api, "id", task, 1, 2);
  ok("offline = gagal dengan alasan", !x.ok && /No contact/.test(x.why) && api.calls.length === 1);
  api = fakeApi([{ status: 200, cr: "OK", json: [{ _id: "t3", status: "fault" }] }]);
  x = await C.sendTask(api, "id", task, 1, 2);
  ok("fault = pesan ONT", !x.ok && /9002/.test(x.why));
  ok("fault task dihapus", api.calls.indexOf("DELETE api/faults/id:task_t3") >= 0);
  api = fakeApi([{ status: 503 }, { status: 200, cr: "OK", json: [{ _id: "t4", status: "done" }] }]);
  x = await C.sendTask(api, "id", task, 1, 2);
  ok("503 dicoba ulang", x.ok && api.calls.length === 2);
  api = fakeApi([{ status: 503 }, { status: 503 }]);
  x = await C.sendTask(api, "id", task, 1, 1);
  ok("503 terus = gagal", !x.ok && /sesi/.test(x.why));
  api = fakeApi([{ status: 403 }]);
  ok("403", (await C.sendTask(api, "id", task, 1, 2)).why === "tidak diizinkan");

  // ---- applyOne / readUrl / forcers ----
  const PU = "InternetGatewayDevice.ManagementServer.URL", TG = "http://acs.baru:7547";
  // API tiruan: tag, task, lalu pembacaan URL (reads = urutan nilai yang dibaca ulang)
  function seqApi(reads, opts) {
    opts = opts || {}; const calls = []; let ri = 0;
    const a = (method, url, body) => {
      const u = decodeURIComponent(url); calls.push(method + " " + u + (body ? " " + JSON.stringify(body) : ""));
      if (method === "POST" && /\/tags$/.test(u)) return opts.tagFail ? Promise.reject(new Error("x")) : Promise.resolve({ status: 200 });
      if (method === "POST") return Promise.resolve(opts.task || { status: 200, cr: "OK", json: [{ _id: "t", status: "done" }] });
      if (method === "GET" && /api\/devices\//.test(u)) { const v = reads[Math.min(ri++, reads.length - 1)]; return Promise.resolve({ status: 200, json: v === null ? [] : [{ [PU]: { value: [v] } }] }); }
      return Promise.resolve({ status: 200, json: [] });
    };
    a.calls = calls; return a;
  };
  const row = { id: "A-1", param: PU };
  let ap = seqApi([TG]);
  x = await C.applyOne(ap, row, TG, 1);
  ok("applyOne ok bila URL terbaca = tujuan", x.state === "ok" && x.tagged === true);
  ok("applyOne memasang tag sebelum task", /POST api\/devices\/A-1\/tags \{"acs_bebas":true\}/.test(ap.calls[0]) && /tasks/.test(ap.calls[1]));
  ok("applyOne task berisi URL tujuan", /setParameterValues/.test(ap.calls[1]) && ap.calls[1].indexOf(TG) > 0);
  ap = seqApi(["http://lama:7547"]);
  x = await C.applyOne(ap, row, TG, 1);
  ok("applyOne revert bila URL kembali ke nilai lama", x.state === "revert" && x.now === "http://lama:7547");
  ap = seqApi(["http://lama:7547", TG]);
  x = await C.applyOne(ap, row, TG, 1);
  ok("applyOne ok pada pembacaan kedua (provisioning masih berjalan)", x.state === "ok");
  ap = seqApi([null]);
  x = await C.applyOne(ap, row, TG, 1);
  ok("applyOne unknown bila tidak terbaca", x.state === "unknown");
  ap = seqApi([TG], { tagFail: true });
  x = await C.applyOne(ap, row, TG, 1);
  ok("tag gagal tidak menghentikan", x.state === "ok" && x.tagged === false);
  ap = seqApi([TG], { task: { status: 200, cr: "No contact from CPE", json: [{ _id: "t", status: "pending" }] } });
  x = await C.applyOne(ap, row, TG, 1);
  ok("task offline = fail tanpa membaca URL", x.state === "fail" && /No contact/.test(x.why) && !ap.calls.some((c) => /^GET api\/devices/.test(c)));
  ap = seqApi(["HTTP://ACS.BARU:7547/"]);
  ok("pembacaan ulang tak peka huruf besar & slash", (await C.applyOne(ap, row, TG, 1)).state === "ok");

  const provs = [{ _id: "inform2", script: 'declare("InternetGatewayDevice.ManagementServer.URL", {value: 1}, {value: url});' },
    { _id: "baru", script: 'if (!acsFree) declare("Device.ManagementServer.URL"...); // Tags.acs_bebas' }, { _id: "lain", script: "declare('x')" }, { _id: "tanpa-preset", script: "ManagementServer.URL" }];
  const presets = [{ _id: "inform", configurations: [{ type: "provision", name: "inform2" }] }, { _id: "p2", configurations: [{ type: "provision", name: "baru" }, { type: "provision", name: "lain" }] }];
  const f = C.forcers(presets, provs);
  ok("forcers: inform2 tak mengenali tag", f.length === 2 && f[0].provision === "inform2" && f[0].exempt === false && f[0].presets[0] === "inform");
  ok("forcers: provision yang mengenali tag = exempt", f[1].provision === "baru" && f[1].exempt === true);
  ok("forcers: tanpa preset diabaikan", !f.some((z) => z.provision === "tanpa-preset" || z.provision === "lain"));
  ok("forcers: data kosong", C.forcers(null, null).length === 0);

  let active = 0, max = 0, done = 0, stop = false;
  await C.pool([1, 2, 3, 4, 5, 6, 7], 3, async () => { active++; max = Math.max(max, active); await C.sleep(5); active--; done++; }, () => stop);
  ok("pool maksimal 3 bersamaan", max === 3 && done === 7);
  done = 0;
  await C.pool([1, 2, 3, 4, 5], 1, async () => { done++; if (done === 2) stop = true; }, () => stop);
  ok("pool berhenti", done === 2);

  console.log("HASIL: PASS=" + pass + " FAIL=" + fail);
  process.exit(fail ? 1 : 0);
})();
