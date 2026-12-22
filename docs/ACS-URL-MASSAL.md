# URL ACS Massal (ganti alamat ACS banyak ONT sekaligus)

Halaman **Admin → Jaringan → URL ACS** (`/acsurl.html`) mengganti `ManagementServer.URL` pada banyak ONT sekaligus: `InternetGatewayDevice.ManagementServer.URL` (TR-098) atau `Device.ManagementServer.URL` (TR-181), mana yang dimiliki ONT. Semua merk didukung selama ONT menerima `setParameterValues` pada parameter itu.

## Cara pakai

1. Saring ONT. Filter **URL ACS** menampilkan tiap URL yang sekarang dipakai beserta jumlah ONT-nya, jadi mudah memilih "semua ONT yang masih ke ACS lama". Filter merk dan status online juga ada.
2. Isi **URL ACS tujuan** (`http://alamat:7547` atau `https://domain:7547/`). Format diperiksa sebelum tombol aktif (maksimal 256 karakter, port 1-65535).
3. Centang satu ONT yang terjangkau di lokasi, tekan **Uji 1 ONT**, dan pastikan ONT itu muncul di ACS tujuan.
4. Pilih ONT lain (atau **Pilih semua yang tampil**), tekan **Ganti URL ACS**, lalu ketik `GANTI` pada dialog konfirmasi.
5. Banner hasil menempel di bagian atas halaman: jumlah ONT yang **diterima** dan yang **gagal** (alasannya ada di kolom Hasil).
6. Tunggu ±20 menit, lalu tekan **Muat ulang & periksa hasil** (lihat "Memastikan ONT sudah pindah").
7. **Unduh hasil (CSV)** menyimpan URL lama, URL baru, waktu, dan status tiap ONT yang pernah diganti.

## Memastikan ONT sudah pindah

"Diterima" hanya berarti ONT menerima URL baru. Begitu ONT pindah, GenieACS ini tidak bisa lagi mengonfirmasinya langsung, jadi halaman memberi **indikasi** dari inform terakhir ONT. Riwayat 14 hari disimpan di browser yang dipakai, dan tetap ada sesudah halaman ditutup:

| Status | Arti |
|---|---|
| diterima ONT; cek lagi N menit lagi | belum 20 menit sejak diganti |
| tidak inform lagi ke sini: kemungkinan sudah pindah | sesudah 20 menit tidak ada inform baru ke ACS ini |
| masih inform ke ACS ini sesudah diganti: URL belum berlaku | ONT masih melapor ke sini (mis. perlu reboot, atau ONT mengabaikan URL itu) |

Filter status **Kemungkinan sudah pindah** dan **Masih inform ke sini** memudahkan menindaklanjuti. Ini bukan bukti: ONT dengan interval inform lebih panjang dari 20 menit bisa tampak "sudah pindah" padahal belum, dan bukti pasti hanya ONT itu muncul di ACS tujuan.

Tiga ONT diproses bersamaan. **Hentikan** tidak memulai ONT berikutnya.

## Risiko (baca dulu)

- Begitu URL baru diterima, ONT **pindah ke ACS tujuan** dan tidak lagi terlihat di GenieACS ini. Hasil "diganti" berarti ONT menerima perintah, bukan bahwa ACS tujuan sudah menerima ONT itu.
- Jika URL tujuan salah atau tidak terjangkau dari jaringan pelanggan, ONT tidak bisa lagi dikelola dari sini dan hanya bisa dipulihkan di lokasi (atau lewat web ONT). Karena itu **uji 1 ONT dulu**, dan pastikan ACS tujuan memakai akun CWMP (user/password) yang sama dengan yang tersimpan di ONT, atau ONT akan ditolak di sana.
- ONT yang sudah memakai URL tujuan dilewati otomatis.

## Provision `inform2`

Provision `inform2` (bila diaktifkan) mendeklarasikan ulang `ManagementServer.URL` ke nilai `url` di dalam provision itu setiap hari. ONT yang **masih** terhubung ke ACS ini akan dikembalikan ke URL lama. Bila Anda memindahkan ONT ke alamat lain pada server yang sama (misalnya dari IP ke domain), ubah dulu `url` di provision `inform2` (atau biarkan nonaktif; secara bawaan ia nonaktif) sebelum menjalankan penggantian massal.

## Perilaku kegagalan

- ONT offline: perintah dibuang oleh GenieACS UI, tidak ada antrean yang jalan belakangan. Ulangi nanti hanya untuk yang gagal (tetap terpilih).
- ONT menolak: pesan ONT ditampilkan, fault task-nya dihapus supaya tidak diulang terus.
- Log hasil hanya ada di browser yang dipakai sampai halaman ditutup (unduh CSV bila perlu); tidak disimpan di server.

## Pasang

Ikut `--bridge` dan `--all`, atau sendiri: `bash scripts/ui-admin-menu.sh --acsurl` (gabungkan dengan opsi menu lain yang sudah terpasang). Lewat **Admin → Update** ikut terpasang otomatis.

Uji logika: `node tools/test-acsurl.js`. Belum diuji pada ONT sungguhan.
