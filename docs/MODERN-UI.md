# Tampilan modern (sidebar + dashboard)

Mengubah UI GenieACS dari tab di atas menjadi **sidebar kiri** bergrup, dengan dashboard dan tabel berbentuk kartu. Dipasang bersama tema:

```bash
bash scripts/ui-admin-menu.sh --all        # atau --theme saja
```

Tekan **Ctrl+F5** sesudahnya. Tidak ada service atau port tambahan, dan Config/VP/provision tidak diubah.

## Yang berubah

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Menu utama | Tab Overview / Devices / Faults / Admin di atas | Sidebar kiri di **semua halaman**: grup **Monitoring**, lalu menu tambahan Multitab (Bot, Pelanggan, Jaringan, Sistem, Tampilan), lalu **Administrasi** (Presets, Provisions, Virtual Parameters, Files, Config, Permissions, Users), semuanya dengan ikon |
| Pengguna | Pojok kanan atas | Bawah sidebar (nama + Log out) |
| Overview | Pie besar tanpa latar | Bar judul + **kartu grafik**; donat dengan total di tengah, legend rapi (label, jumlah, persen). Tiga gaya: **Donat**, **Progress Bar**, **Kartu KPI** (pilihan diingat per browser) |
| Daftar perangkat | Tabel polos | Kartu **Total ONU / Online / Offline / Kritis** di atas tabel; status, RX power, dan suhu menjadi **badge** berwarna; tombol Summon berwarna aksen |
| Halaman device | Tab bergaya tab-folder | Tab menjadi kontrol segmen (pill); kolom label/nilai sejajar |
| Tabel, form, tombol, popup | Gaya bawaan | Sudut membulat, header huruf kecil kapital, hover baris, fokus input |
| Layar HP (≤ 900 px) | Tidak responsif | Bar atas (menu, logo, keluar), tab bawah Overview/Devices/Faults, dan laci menu dari kiri (menu tambahan + Administrasi); kartu menyusun satu kolom |

Kartu statistik memakai definisi yang sama dengan grafik Overview: **online** = inform terakhir < 6 menit, **kritis** = RX power ≤ −27 dBm. Offline = Total − Online.

## Kembali ke tampilan klasik

Tombol tema (pojok kanan bawah) → bagian **Tata letak** → **Klasik**. Pilihan disimpan per browser (`localStorage`, key `acs_layout`). Untuk menghapus seluruh patch: `bash scripts/ui-admin-menu.sh --remove`.

## Cara kerja

**Tata letak hanya CSS.** DOM GenieACS: `body > [#header(.logo, nav, .user-menu), #content-wrapper(#side-menu, #content)]`. `#header` dan `#content-wrapper` dibuat `display: contents`, sehingga semua anaknya menjadi item grid milik `<body>` (kolom 1 = sidebar, kolom 2 = konten). Tidak ada elemen yang dipindah, jadi Mithril tidak terganggu. Item **Admin** di menu atas disembunyikan saat berada di halaman Admin, karena menu Administrasi sudah tampil di sidebar.

**Warna.** Semua memakai token `--acs-*` dari `theme-runtime.js`, jadi 11 tema ikut otomatis. Tema bawaan baru: **Midnight** (gelap) dan **Cerah** (terang).

**Patch bundle (8 titik baru, masing-masing harus cocok tepat satu kali, kalau tidak installer berhenti tanpa menulis apa pun):**

| Titik di `app-*.js` | Tujuan |
|---|---|
| `p(".legend-line",[p("span.color"` | variabel `--p` (persen) dan `--c` (warna) untuk mode progress bar / KPI |
| `` `${...label}: ` `` dan `` ` (…%)` `` | label dan persen jadi elemen `.lbl` / `.pct` (dipasang tooltip `title`) |
| `p("div",{class:"pie-chart"},[` | atribut `data-total` untuk angka di tengah donat |
| `document.title="Overview - GenieACS";let t=[];` | menyisipkan bar judul + pemilih gaya grafik (`window.acsOvBar`) |
| `p("h1","Listing devices"),p(Qe,c)` | menyisipkan kartu statistik (`window.acsDevKpi`) |

Di tata letak Klasik, kedua fungsi sisip mengembalikan `null` dan teks legend memakai format lama (`label: jumlah (persen)`), jadi tidak ada elemen tambahan.

## Kompatibilitas

- GenieACS **1.2.13** (sama seperti patch lainnya; versi lain ditolak otomatis).
- Browser: CSS memakai `:has()` dan `color-mix()` → Chrome/Edge 111+, Firefox 121+, Safari 16.2+. Di browser yang lebih lama, pilih tata letak **Klasik**.
- Halaman iframe Multitab (Peta, Bot, Status, …) membaca `--acs-*` dari halaman induk, jadi ikut tema baru tanpa perubahan.

## Menyesuaikan

Semua CSS ada di `scripts/lib/modern-ui.js` (fungsi `r(selektor, aturan)`). Lebar sidebar: variabel `--sb-w` (bawaan 236 px). Menambah ikon menu: tambah entri di objek `I` lalu satu baris `r("#side-menu>ul>li>a[href='#!/admin/<key>']", "--ico:" + I.<key>)`. Pasang ulang dengan `bash scripts/ui-admin-menu.sh --all`.

## Status pengujian

Diuji di **Chrome** terhadap bundle GenieACS 1.2.13 asli (yang sudah dipatch) dengan Config `ui-config.json` repo ini, 84 ONT tiruan, dan server tiruan untuk API UI (tanpa MongoDB): 34 pemeriksaan otomatis lolos (tata letak, tiga gaya grafik dan penyimpanannya, kartu statistik, badge, navigasi Admin, peralihan Klasik ↔ Modern, 11 tema, tanpa error JS). Dicek visual pada 1440 px dan 390 px. **Belum diuji pada server produksi dengan data ONT nyata.** Coba dulu di satu browser, dan ingat bahwa Klasik tinggal satu klik.

## Tampilan ponsel

- `index.html` GenieACS tidak punya `<meta name="viewport">`, sehingga ponsel merender halaman selebar 980 px (tata letak mobile tidak pernah aktif). Tata letak modern menambahkan meta viewport saat berjalan (dan melepasnya lagi bila memakai tata letak Klasik). Bila Chrome HP memakai mode "Situs desktop", meta ini diabaikan oleh browser; sidebar tetap tampil dengan tinggi layar dinamis (`100dvh`) sehingga tombol **Log out** di dasar sidebar tidak terpotong bilah alamat.
- Bar atas dan tab bawah dibuat dari DOM GenieACS yang sama dengan CSS; hanya tombol menu dan tombol keluar yang disisipkan lewat JavaScript (di `<html>`, di luar akar Mithril). Tombol keluar memanggil tombol *Log out* asli (dengan konfirmasi).
- Ringkasan Overview di ponsel: kartu Total/Online/Offline/Kritis 2×2, donat 96 px, kolom persen disembunyikan (tersedia di mode Progress Bar / Kartu KPI).
- Laci **Queue/Commit** dan popup edit dibuat selebar layar di bawah bar atas (bawaan GenieACS 720 px dan 700 px, sehingga tombolnya berada di luar layar).
- Halaman device di ponsel (≤ 600 px): tabel WiFi/WAN/LAN menjadi kartu per baris (nama kolom ditempel sebagai `data-label`), tab menjadi kisi 3 kolom. Password yang disembunyikan ONT ditandai "(disembunyikan ONT)".

## Notif "Configuration has been modified"

GenieACS menampilkannya untuk setiap tulisan ke Config, termasuk data status (`update.status`, `wabot.status`, `voice.a`, `portal.out.*`, `nbi.fw.status`). Dengan tema terpasang, notif disembunyikan bila menu/halaman dan hak akses sama dengan saat halaman dimuat; bila berbeda, atau tidak bisa diperiksa, notif tetap tampil.

## Komposisi warna

Tiap tema punya token latar halaman (`bg`), permukaan kartu (`sf`), sidebar/header (`hd`), teks, teks redup, aksen, dan palet grafik (`cp`). Pedoman yang dipakai: teks dan teks redup ≥ 4,5:1 terhadap kartu; palet grafik ≥ 3,4:1 (terang) / ≥ 4:1 (gelap); kartu harus terpisah dari latar (latar terang diberi semburat warna tema, latar gelap lebih gelap dari kartu). Warna merah/oranye/kuning dari Config tetap sebagai penanda status, hanya diselaraskan kejenuhan dan kecerahannya per tema.
