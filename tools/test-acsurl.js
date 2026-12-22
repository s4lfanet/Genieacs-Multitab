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

  let active = 0, max = 0, done = 0, stop = false;
  await C.pool([1, 2, 3, 4, 5, 6, 7], 3, async () => { active++; max = Math.max(max, active); await C.sleep(5); active--; done++; }, () => stop);
  ok("pool maksimal 3 bersamaan", max === 3 && done === 7);
  done = 0;
  await C.pool([1, 2, 3, 4, 5], 1, async () => { done++; if (done === 2) stop = true; }, () => stop);
  ok("pool berhenti", done === 2);

  console.log("HASIL: PASS=" + pass + " FAIL=" + fail);
  process.exit(fail ? 1 : 0);
})();
