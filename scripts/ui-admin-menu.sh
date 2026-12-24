#!/usr/bin/env bash
# Menu di sidebar Admin GenieACS:
#   "🤖 Bot"  -> halaman bot WhatsApp (QR & status, port 3010)
#   "🗺 Peta" + "📡 ODP" -> peta pelanggan & ODP, halaman /peta.html di GenieACS itu sendiri (docs/MAP.md)
#
# Pemakaian:
#   bash scripts/ui-admin-menu.sh            # menu Bot saja (port 3010)
#   bash scripts/ui-admin-menu.sh 3010       # menu Bot, port lain
#   bash scripts/ui-admin-menu.sh --all      # SEMUA di port GenieACS: menu 🤖 Bot (pengaturan), 🗺 Peta, 📡 ODP + tema gelap
#   bash scripts/ui-admin-menu.sh --map      # hanya Peta + ODP
#   bash scripts/ui-admin-menu.sh --wapage   # hanya halaman 📱 Bot WA (status & scan QR lewat Config)
#   bash scripts/ui-admin-menu.sh --botpage  # hanya halaman 🤖 Bot (pengaturan bot di Admin -> Config)
#   bash scripts/ui-admin-menu.sh --theme    # hanya tombol tema gelap/terang
#   bash scripts/ui-admin-menu.sh --update   # hanya halaman Update (butuh layanan updater: scripts/setup-updater.sh)
#   bash scripts/ui-admin-menu.sh --bridge   # hanya halaman Bridge ONT ZTE (buat WAN bridge + LAN-bind lewat TR-069)
#   bash scripts/ui-admin-menu.sh --acsurl   # hanya halaman URL ACS Massal (ganti ManagementServer.URL banyak ONT); ikut --bridge dan --all
#   bash scripts/ui-admin-menu.sh --uplink   # hanya halaman Port Uplink Huawei (ubah mode massal + reboot manual); ikut --bridge dan --all
#   bash scripts/ui-admin-menu.sh --voice    # hanya halaman Voice AI (tanya asisten AI dengan suara/ketikan; jawaban lewat layanan bot WA)
#   bash scripts/ui-admin-menu.sh --portal   # hanya halaman Portal WiFi (pengaturan portal mandiri pelanggan; butuh scripts/setup-portal.sh)
#   bash scripts/ui-admin-menu.sh --nbi      # hanya halaman Akses NBI (atur IP yang boleh menjangkau NBI; butuh scripts/setup-nbi-guard.sh)
#   bash scripts/ui-admin-menu.sh --status   # hanya halaman Status layanan (UI/CWMP/NBI/FS; datanya dari layanan updater)
#   (opsi bisa digabung; --bot / --bot=PORT = menu Bot lama berupa iframe ke port QR WA, perlu port itu terjangkau)
#   bash scripts/ui-admin-menu.sh --remove   # kembalikan file asli (menghapus semua menu)
# Menjalankan ulang menggantikan set menu sebelumnya (selalu dibangun dari salinan asli).
#
# Ini MENGUBAH 1 file tampilan GenieACS (public/app-*.js, butuh sudo). Program cwmp/nbi/fs/ui tidak
# diubah. Salinan asli disimpan di ~/genieacs-uipatch/orig/. Update/instal ulang GenieACS menghapus
# patch ini -- jalankan lagi script ini sesudahnya. Hanya diuji untuk GenieACS 1.2.13; versi lain
# ditolak otomatis kalau titik sisipnya tidak cocok.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
UI_URL="${UI_URL:-http://127.0.0.1:3000/}"
PUB="${GENIEACS_PUBLIC:-$(node -e 'const fs=require("fs");console.log(["/usr/local/lib/node_modules/genieacs/public","/usr/lib/node_modules/genieacs/public","/opt/genieacs/dist/public"].find(p=>fs.existsSync(p))||"")')}"
[ -n "$PUB" ] || { echo "ERROR: folder public GenieACS tidak ditemukan. Set GENIEACS_PUBLIC=/path/ke/genieacs/public"; exit 1; }

# file JS utama yang dimuat halaman (bukan .map, bukan chunk)
JS="$(ls "$PUB"/app-*.js | grep -v '\.map$' | head -1)"
ORIG="${UIPATCH_DIR:-$HOME/genieacs-uipatch}/orig"   # UIPATCH_DIR: dipakai layanan updater (jalan sebagai root)
mkdir -p "$ORIG"
BK="$ORIG/$(basename "$JS")"
if [ ! -f "$BK" ]; then
  if grep -q 'GENIEACS-MULTITAB-BOT-MENU' "$JS"; then echo "ERROR: $JS sudah ter-patch tapi salinan asli tidak ada di $BK"; exit 1; fi
  cp "$JS" "$BK"; echo "salinan asli: $BK"
fi

ui_ok() { local bad=0; sleep 3; for i in 1 2 3; do c="$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$UI_URL" || true)"; echo -n "UI cek $i: $c  "; [ "$c" = 200 ] || bad=1; sleep 1; done; echo; return $bad; }

if [ "${1:-}" = "--remove" ]; then
  sudo install -m 644 "$BK" "$JS"
  sudo rm -f "$PUB/peta.html" "$PUB/bot.html" "$PUB/wa.html" "$PUB/update.html" "$PUB/status.html" "$PUB/bridge.html" "$PUB/voice.html" "$PUB/portal.html" "$PUB/nbi.html" "$PUB/uplink.html" "$PUB/acsurl.html" "$PUB/tunnel.html"
  echo "menu dihapus (file asli dikembalikan; data peta di Config 'peta.data' tidak dihapus)"; ui_ok || true
  exit 0
fi

BOT=0; MAP=0; BOTPAGE=0; THEME=0; WAPAGE=0; UPDPAGE=0; STATPAGE=0; BRIDGEPAGE=0; VOICEPAGE=0; PORTALPAGE=0; NBIPAGE=0; UPLINKPAGE=0; ACSURLPAGE=0
if [ $# -eq 0 ]; then BOT=3010; fi
for a in "$@"; do
  case "$a" in
    --bot) BOT=3010 ;; --bot=*) BOT="${a#--bot=}" ;;
    --map) MAP=1 ;;
    --botpage) BOTPAGE=1 ;;
    --theme) THEME=1 ;;
    --wapage) WAPAGE=1 ;;
    --update) UPDPAGE=1 ;;
    --status) STATPAGE=1 ;;
    --bridge) BRIDGEPAGE=1; UPLINKPAGE=1; ACSURLPAGE=1 ;;   # updater lama hanya mengirim --bridge: halaman Port Uplink ikut
    --uplink) UPLINKPAGE=1 ;;
    --acsurl) ACSURLPAGE=1 ;;
    --voice) VOICEPAGE=1 ;;
    --nbi) NBIPAGE=1 ;;   # seperti --portal: tidak ikut --all; dipasang bila penjaga NBI terpasang (updater) atau diminta eksplisit
    --portal) PORTALPAGE=1 ;;   # TIDAK ikut --all: hanya bila portal terpasang (updater) atau diminta eksplisit
    --tunnel) ;;   # halaman Tunnel sudah dihapus; opsi diterima (diabaikan) supaya updater lama yang masih mengirimnya tidak gagal
    --all) MAP=1; BOTPAGE=1; THEME=1; WAPAGE=1; UPDPAGE=1; STATPAGE=1; BRIDGEPAGE=1; VOICEPAGE=1; UPLINKPAGE=1; ACSURLPAGE=1 ;;
    [0-9]*) BOT="$a" ;;
    *) echo "Opsi tidak dikenal: $a"; exit 2 ;;
  esac
done
TMP="$(mktemp --suffix=.mjs)"; trap 'rm -f "$TMP"' EXIT
node "$ROOT/scripts/lib/ui-admin-menu.js" "$BK" "$TMP" "$BOT" "$MAP" "$BOTPAGE" "$THEME" "$WAPAGE" "$UPDPAGE" "$STATPAGE" "$BRIDGEPAGE" "$VOICEPAGE" "$PORTALPAGE" "$NBIPAGE" "$UPLINKPAGE" "$ACSURLPAGE"
# pastikan JS hasil patch tetap valid (.mjs: bundle GenieACS adalah modul ES).
# Node < 14 tidak bisa memeriksa sintaks bundle (optional chaining dst). Di situ pengecekan dilewati HANYA bila
# bundle sumbernya persis bundle GenieACS 1.2.13 (md5 di bawah) yang hasil patch-nya sudah divalidasi di Node baru.
if [ "$(node -p 'parseInt(process.versions.node,10)')" -ge 14 ]; then
  node --check "$TMP"
elif [ "$(md5sum "$BK" | cut -c1-32)" = "6d764d1e119d90be9ca377907b0b654b" ]; then
  echo "Node < 14: cek sintaks dilewati (bundle = GenieACS 1.2.13 yang sudah divalidasi)"
else
  echo "ERROR: Node < 14 tidak bisa memeriksa hasil patch dan bundle ini bukan 1.2.13 yang dikenal. Pakai Node 14+."; exit 1
fi
if [ "$MAP" != 0 ]; then sudo install -m 644 "$ROOT/map/peta.html" "$PUB/peta.html"; fi
if [ "$BOTPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/bot.html" "$PUB/bot.html"; fi
if [ "$WAPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/wa.html" "$PUB/wa.html"; fi
if [ "$UPDPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/update.html" "$PUB/update.html"; fi
if [ "$STATPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/status.html" "$PUB/status.html"; fi
if [ "$BRIDGEPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/bridge.html" "$PUB/bridge.html"; fi
if [ "$VOICEPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/voice.html" "$PUB/voice.html"; fi
if [ "$PORTALPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/portal.html" "$PUB/portal.html"; fi
if [ "$NBIPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/nbi.html" "$PUB/nbi.html"; fi
if [ "$UPLINKPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/uplink.html" "$PUB/uplink.html"; fi
if [ "$ACSURLPAGE" != 0 ]; then sudo install -m 644 "$ROOT/map/acsurl.html" "$PUB/acsurl.html"; fi
sudo rm -f "$PUB/tunnel.html"   # sisa halaman Tunnel versi lama
sudo install -m 644 "$TMP" "$JS"
if ! ui_ok; then echo "!! UI tidak sehat -> kembalikan file asli"; sudo install -m 644 "$BK" "$JS"; sudo rm -f "$PUB/peta.html" "$PUB/bot.html" "$PUB/wa.html" "$PUB/update.html" "$PUB/status.html" "$PUB/bridge.html" "$PUB/voice.html" "$PUB/portal.html" "$PUB/nbi.html" "$PUB/uplink.html" "$PUB/acsurl.html" "$PUB/tunnel.html"; exit 1; fi
echo "Selesai. Buka GenieACS, tekan Ctrl+F5, lalu Admin -> menu baru di sidebar (Voice AI, Bot WA, Pengaturan Bot, Peta, ODP, Bridge, Update) dan tombol tema di pojok kanan bawah."
