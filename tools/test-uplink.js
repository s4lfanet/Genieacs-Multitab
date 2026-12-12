// Uji logika halaman Port Uplink (map/uplink.html, bagian CORE) dengan API tiruan. Pakai: node tools/test-uplink.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "../map/uplink.html"), "utf8");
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
  const r = C.toRow({ "DeviceID.ID": v("A-HG8145V5-1"), "InternetGatewayDevice.DeviceInfo.X_HW_UpPortMode": v(2),
    "InternetGatewayDevice.WANDevice.1.WANCommonInterfaceConfig.WANAccessType": v("EPON"), "Events.Inform": v(now - 60000) });
  ok("toRow mode & link", r.mode === 2 && r.link === "EPON" && C.isOnline(r, now));
  ok("PPPoE '-' jadi kosong", C.toRow({ "DeviceID.ID": v("x"), "VirtualParameters.pppoeUsername": v("-") }).pppoe === "");
  ok("PPPoE tampil", C.toRow({ "DeviceID.ID": v("x"), "VirtualParameters.pppoeUsername": v("andi@net") }).pppoe === "andi@net");
  ok("toRow mode belum terbaca", C.toRow({ "DeviceID.ID": v("x") }).mode === 0);
  ok("EPON -> GPON berisiko", C.risky(r, 1) === true);
  ok("EPON -> EPON aman", C.risky(r, 2) === false);
  ok("Auto aman", C.risky(r, 4) === false);
  ok("link tak diketahui berisiko", C.risky({ link: "" }, 2) === true);

  const task = { name: "reboot" };
  let api = fakeApi([{ status: 200, cr: "OK", json: [{ _id: "t1", status: "done" }] }]);
  let x = await C.sendTask(api, "id 1", task, 1, 2);
  ok("done = ok", x.ok === true);
  ok("body berupa array task", Array.isArray(api.body) && api.body[0].name === "reboot");

  api = fakeApi([{ status: 200, cr: "No contact from CPE", json: [{ _id: "t2", status: "pending" }] }]);
  x = await C.sendTask(api, "id", task, 1, 2);
  ok("offline = gagal dengan alasan", !x.ok && /No contact/.test(x.why));
  ok("offline tidak menghapus apa pun", api.calls.length === 1);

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
