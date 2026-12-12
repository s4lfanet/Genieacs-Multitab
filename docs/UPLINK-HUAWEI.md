# Port Uplink Huawei (ubah mode massal + reboot)

Halaman **Admin → Jaringan → Port Uplink** (`/uplink.html`) mengubah `InternetGatewayDevice.DeviceInfo.X_HW_UpPortMode` pada banyak ONT Huawei sekaligus.

| Nilai | Mode |
|---|---|
| 1 | GPON |
| 2 | EPON |
| 4 | Auto |

## Cara pakai

1. Cari / saring ONT, lalu centang (atau **Pilih semua yang tampil**).
2. Pilih mode tujuan, tekan **Ubah mode**. ONT belum di-reboot.
3. Tekan **Pilih yang perlu reboot**, lalu **Reboot**. Mode baru berlaku setelah reboot.

Tiga ONT diproses bersamaan. **Hentikan** tidak memulai ONT berikutnya.

## Risiko

Mode yang tidak cocok dengan OLT membuat ONT tidak tersambung lagi setelah reboot, dan hanya bisa dipulihkan di lokasi. Bila mode tujuan berbeda dari link yang sekarang aktif, halaman meminta ketikan `UBAH` (saat mengubah) dan `REBOOT` (saat me-reboot). Coba satu ONT yang terjangkau di lokasi sebelum massal.

## Perilaku kegagalan

- ONT offline: perintah dibuang oleh GenieACS UI, tidak ada antrean yang jalan belakangan.
- ONT menolak: pesan ONT ditampilkan, fault task-nya dihapus supaya tidak diulang terus.
- Daftar "perlu reboot" disimpan di browser yang dipakai, tidak di server.

## Pasang

Ikut `--bridge` dan `--all`, atau sendiri: `bash scripts/ui-admin-menu.sh --uplink` (gabungkan dengan opsi menu lain yang sudah terpasang). Lewat **Admin → Update** ikut terpasang otomatis.

Uji logika: `node tools/test-uplink.js`. Belum diuji pada ONT sungguhan.
