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
| Layar HP (< 900 px) | Tidak responsif | Sidebar menjadi bar menu yang bisa digeser; kartu dan donat menyusun ke bawah |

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
