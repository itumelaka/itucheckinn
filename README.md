# ITU CheckInn

PWA (iOS dan Android) untuk pengawal ITU RELA merekod CHECK IN / CHECK OUT di ITU Masjid Tanah.
Setiap rekod wajib ada gambar kamera, lokasi GPS dan cap masa. Data disimpan dalam Google Sheet, gambar dalam Google Drive.

Laman: https://itumelaka.github.io/itucheckinn/

## Ciri

**Halaman guard (`index.html`)**
- Langkah bernombor 1, 2, 3: pilih nama, snap gambar, tekan CHECK IN/OUT.
- Pilih nama dari dropdown, atau taip nama jika tiada dalam senarai.
- SNAP GAMBAR: ambil gambar kamera, cap nama, masa dan lokasi, kemudian muat naik ke Drive.
- CHECK IN / CHECK OUT hanya aktif selepas gambar berjaya disimpan.
- Butang 3D beranimasi, popup loading dan popup selesai (`fx.css`, `fx.js`).
- Paparan jarak dari ITU. Snap gambar hanya dibenarkan bila GPS sedia dan dalam 200 m dari ITU.
- Banner status tugas (sedang bertugas sejak..., OUT dibenarkan pada...). Butang yang salah dimatikan: sudah IN hanya boleh OUT, sudah OUT hanya boleh IN.
- Butang ADMIN SIGN IN ke halaman admin.

**Halaman admin (`admin.html`)**
- Log masuk Google (Google Identity Services), hanya emel dalam senarai admin.
- Tab: Hari Ini, Rekod (butang Lihat untuk gambar dan peta), Ringkasan, Nama RELA (tambah/buang nama), Laporan.
- Laporan PDF (cetak) dan CSV mengikut tarikh, boleh dijana bila-bila masa.
- Penanda perhatian: nama manual, GPS lemah, tiada pasangan IN/OUT.
- Lajur "Betulkan" pada tab Rekod: tukar jenis rekod IN/OUT yang tersalah tekan (disahkan dahulu, direkod dalam `LogAdmin`).
- Setiap sesi dan laporan direkod dalam tab `LogAdmin` di Sheet.

## Struktur

| Fail | Fungsi |
|---|---|
| `index.html` | Halaman guard |
| `admin.html` | Halaman admin dan laporan |
| `fx.css`, `fx.js` | Butang 3D, popup loading/selesai |
| `sw.js` | Service worker (network-first, cache `checkinn-vNN`) |
| `manifest.json`, `icon-*.png`, `logo*.png/svg` | PWA dan logo |

Backend ialah Google Apps Script (`Code.gs`) dan **tidak disimpan dalam repo ini**. Senarai nama guard dan emel admin berada dalam skrip tersebut.

## Backend (Apps Script)

- POST `text/plain` (elak CORS preflight). Satu baris Sheet1 setiap rekod, masa dari pelayan (Asia/Kuala_Lumpur).
- `action=foto`: simpan JPEG ke folder Drive `ITU CheckInn Gambar`.
- `action=admin`: token Google disahkan di pelayan (tokeninfo, `aud`, emel disahkan, tamat tempoh, senarai admin). Gambar untuk admin dihantar sebagai base64, tiada perkongsian Drive.
- Tempoh dikira pada baris OUT dengan formula `MAXIFS`.
- Peraturan pelayan: satu IN sahaja sehingga OUT (kod `DUP_IN`); OUT hanya selepas 8 jam (`TOO_EARLY`); OUT tanpa IN ditolak (`NO_IN`). Jika IN lebih 16 jam tanpa OUT, ia dianggap terlupa OUT dan IN baharu dibenarkan. Admin boleh betulkan rekod dengan `fix_jenis`.
- Sekat lokasi: rekod ditolak (kod `FAR`) jika GPS lebih 200 m dari pusat ITU (`CENTER`, `RADIUS_M` dalam Code.gs).
- Telegram (pilihan): token dalam Script Properties `TG_TOKEN` dan `TG_CHAT`, bukan dalam kod. Notifikasi untuk nama manual, GPS lemah, lokasi ditolak, dan ringkasan harian pukul 8 pagi (`dailySummary`, dipasang dengan `setupTriggers` sekali).
- `GET ?action=status&nama=...` memulangkan status tugas semasa untuk app guard.
- Kemas kini: Deploy, Manage deployments, ikon pensel, Version "New version", Deploy. URL kekal sama.

## Kemas kini app

1. Ubah fail, naikkan nombor `versi` pada `index.html` dan cache `checkinn-vNN` dalam `sw.js`.
2. Push ke `main`. GitHub Pages siap dalam 1 hingga 2 minit.
3. App guard menyemak versi baharu setiap kali dibuka dan memuat semula sendiri (sekali) apabila ada versi baharu.

## Tambah admin baharu

Projek OAuth dalam mod Testing: tambah emel sebagai test user di Google Cloud (projek `itu-checkinn`) **dan** dalam `ADMINS` di Code.gs, kemudian deploy versi baharu.

## Status

Versi semasa: 19. Admin: tab Laporan ada laporan kehadiran harian (1 hingga akhir bulan, nama petugas hadir ikut tarikh CHECK IN), PDF dan CSV.
- Disahkan (live): sekatan lokasi 200 m (Version 13) menolak lokasi jauh; endpoint status backend Version 12 memulangkan status betul.
- Belum disahkan di peranti sebenar: sekatan IN berganda / OUT sebelum 8 jam, banner status, butang Betulkan admin.
- Disahkan: simpan rekod, gambar ke Drive, formula tempoh, log masuk admin, tab Nama RELA.
- Tab Galeri dibuang (versi 16); gambar dilihat melalui butang Lihat pada tab Rekod.
- Belum disahkan sepenuhnya: laporan PDF cetak sebenar, getaran butang (iPhone tidak menyokong), ujian guard di peranti sebenar untuk versi 11.
- Baris dan gambar ujian lama dalam Sheet1 dan Drive perlu dipadam secara manual.
