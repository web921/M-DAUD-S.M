# JasaDaud.online — Ocean Infinity · Living World (Living Sky & Deep Ocean)

Isi website sama dengan RAJIB-DIGITAL-v6 (menu, hero, layanan, 19 portfolio, tentang, proses, FAQ, CTA, kontak, footer). Tampilan & konsep tetap langit/laut hidup (`sky.js`) mengikuti jam perangkat.

- Semua data (brand, WhatsApp, layanan, portfolio, skills, langkah) ada di `CONFIG` paling atas `script.js`. Nomor WhatsApp: `whatsapp` (+ `telephone` di JSON-LD `index.html`).
- FAQ ada di `index.html` (`id="faqlist"`) dan JSON-LD FAQ.
- Domain tetap `jasadaud.online` (file `CNAME`, canonical, og:url).
- Upload SEMUA isi folder ke root repo; hapus file lama (`img/testi`, `img/arsip`, dll).
- Setelah update: naikkan `VER` di `sw.js` dan `?v=` di `index.html`, `SHELL` di `sw.js` (sekarang v28).
- Uji waktu: `?jam=18:30` atau `?jam=05:00&speed=3600`.


## Ocean Mystery 2026
Lapisan `.depths` (index.html, style.css, sky.js): siluet Titanic SVG, leviathan, terumbu, ikan, partikel (6-18), sinar cahaya. Visibilitas `--deep-op` otomatis mengikuti jam (pagi samar, malam jelas). Parallax lembut via `data-k`.


## v8 — Siluet terlihat
Titanic: muncul di horizon (langit) dan sebagai bayangan di dasar laut (`.wreck`). Leviathan: bayangan raksasa berenang (`.levi`) + monster yang muncul ke permukaan tiap ±64 detik (`.nwrap`). Lapisan `#abyss` menempel ke layar setelah horizon lewat sehingga selalu terlihat saat scroll. Tambahan: burung camar (siang), kabut horizon, awan kembali melintasi langit (bug keyframes `drift` diperbaiki).


## v9 — Laut dalam hidup
- **Monster baru** (`deep.js`): leviathan/ular laut digambar di canvas dengan tulang punggung bergelombang (tubuh meliuk seperti berenang), kepala bertaring, mata menyala, duri punggung, sirip, ekor, dan titik bioluminescent. Monster **hanya berenang di kedalaman**, tidak pernah naik ke permukaan (monster `.nwrap` yang lama dihapus). Arah renang bergantian kiri/kanan.
- **Laut dalam**: caustics (`img/caustic.webp`), berkas cahaya bergoyang, kawanan ikan, 3 ubur-ubur bercahaya, salju laut, plankton menyala, gelembung dari dasar laut, vignette.
- **Dasar laut + bangkai Titanic**: naik dari bawah layar saat scroll mendekati akhir halaman. Indikator kedalaman 0–3.800 m di sisi kanan (PC ≥1200px).
- **Tampilan**: hero PC dua kolom, bulan lebih detail, kaca dengan kilau tepi, mockup melayang pelan. Di HP, blur kaca dimatikan agar ringan.
- **Ringan**: satu canvas ±30 FPS (20 FPS di HP lemah), berhenti saat tab tidak aktif / `prefers-reduced-motion`; mode `lite` otomatis mengurangi ikan, partikel & ubur-ubur.


## v10
- **Loading screen 4 detik** (inline di `index.html`, id `#loader`): kapal Titanic di permukaan, layar "menyelam" ke dasar laut, logo berdenyut, penghitung kedalaman 0 → 3.800 m, bar progres, lalu memudar. Ubah durasi lewat variabel `D` pada skrip loader dan durasi animasi `3.9s/3.5s` di CSS `#ld-css`.
- **Preview WhatsApp**: `img/preview-v3.jpg` (poster, < 300 KB) + judul & deskripsi baru di meta og/twitter. Jika preview lama masih muncul di WhatsApp, kirim link dengan tambahan `?v=3` (cache WhatsApp per-URL).
- **Foto profil** bagian Tentang: `img/daud.webp` (sudah diolah: nuansa biru laut, cahaya tepi cyan, memudar ke kedalaman) di kartu `.pcard`.

## v11
- Preview WhatsApp: `img/preview-v3.jpg` (1200×630). Kirim link dengan `?v=3` jika preview lama masih tersangkut di cache WhatsApp.
- Musik: playlist `audio/lagu_01.mp3` → `audio/lagu_02.mp3` otomatis berpindah, lalu kembali ke lagu_01. Setiap halaman dimuat ulang (atau musik dihentikan lalu diputar lagi) selalu mulai dari lagu_01. Browser mewajibkan satu ketukan pada tombol musik untuk memulai suara.

## v12
- Kartu foto "Tentang" diperbaiki: foto diolah ulang (halo putih di tepi rambut hilang, cahaya tepi lebih halus), lingkaran cahaya di belakang kepala, lantai cahaya, nama + status "Siap menerima project", statistik kaca, badge "19 proyek nyata" di tepi atas kartu.

## v14
- Loading screen dibuat jauh lebih halus: seluruh animasi hanya memakai transform/opacity (GPU), tanpa blur/blend berat; isi website disembunyikan selama loading agar tidak membebani HP; garis sambungan gelombang dihilangkan; teks kedalaman diperbarui hemat.

## v15 — Optimasi performa (tampilan tetap)
- Animasi CSS aktif turun dari 106 menjadi ±17–30 saat scroll (langit, permukaan laut, dasar laut, kartu foto dijeda saat tidak terlihat; set kilau matahari/bulan yang tidak dipakai dijeda).
- Canvas laut dalam: partikel digambar per kelompok, ikan tanpa save/restore, resolusi lebih hemat, FPS canvas turun otomatis jika perangkat lambat.
- Governor otomatis: jika FPS nyata < 38 (atau mode Hemat Data), website pindah ke mode ringan (`html.lite`) tanpa mengubah desain utama.
- Gambar awan 1100px → 800px (−100 KB), cover art di dalam mp3 dibuang (−0,3 MB), font Google dimuat tanpa memblokir render, bagian bawah halaman dirender saat mendekat (`content-visibility`), blur kaca 14px → 10px, lagu berikutnya di-preload saat musik diputar.

## v16
- Hewan laut dikurangi: ikan 1 kawanan kecil, ubur-ubur 1 (HP) / 2 (PC), rumput laut & burung lebih sedikit, monster muncul jarang (jeda 30–60 dtk), partikel -45%, canvas 25 FPS.
- Suasana lebih nyata: vinyet sinematik lembut + butiran halus statis (`img/grain.webp`), tanpa animasi tambahan.

## v17
- Tampilan mockup 3 jendela di hero dihapus; hero kini satu kolom, rata tengah (HP & PC).
- Tekstur air baru: `img/caustic-v2.webp` (jaring cahaya caustics seamless 512px, ±49 KB), dua lapis bergerak berlawanan arah dengan skala berbeda; tetap hanya 2 animasi transform.

## v18 — Polish tampilan (tetap ringan)
- Kartu (keunggulan, layanan, proses, portfolio, kontak) kini kaca bening berwarna: tepi menyala per-kartu (cyan/ungu/hijau/kuning/merah muda/biru), sorot sudut, ikon berwarna, bayangan lembut.
- Judul `em` lebih cerah (cyan → biru → ungu); eyebrow bertitik cahaya; garis cahaya kecil di bawah judul seksi.
- Cahaya warna statis di belakang tiap seksi (memecah latar gelap polos) — tanpa animasi.
- Grid keunggulan: 2×2 di HP, 4 sejajar ≥860px (tidak ada lagi kartu yatim 3+1 di tablet / mode desktop HP).
- Hero: pita layanan berjalan (1 animasi transform, otomatis berhenti saat tidak terlihat), badge & statistik lebih jelas.
- Tombol musik/WhatsApp/ke-atas di HP diperkecil agar tidak menutup teks.
- Tidak ada gambar, font, atau library baru. Versi cache dinaikkan ke v18.

## v19
- Tulisan berjalan di hero dihapus.
- Hewan laut (ikan, ubur-ubur, monster) TIDAK tampil di permukaan/hero; muncul perlahan setelah scroll turun ke kedalaman (`--cr` / `DeepState.cr` dari sky.js). Marine snow di permukaan juga dikurangi.
- Monster lebih nyata: tepi lembut seperti air keruh, punggung diterangi cahaya permukaan & perut gelap, rim light halus; kabut air biru bertingkat di kedalaman.

## v20 — permukaan
- Horizon dihitung dari posisi judul hero (tepat di bawah judul) sehingga garis laut tidak memotong tulisan; dihitung ulang setelah font termuat.
- Kapal horizon lebih kecil dan pucat berkabut (tidak lagi menabrak judul).
- Pola jaring cahaya (caustics) & berkas sinar disembunyikan di permukaan, muncul bertahap saat menyelam (`--cr`).
- Pantulan langit di air dekat horizon (gradasi statis).

## v21 — Scroll mulus & hewan laut dikurangi
- **Parallax langit/laut kini dijalankan browser** (CSS scroll-timeline, di compositor) — tidak lagi dikejar JavaScript tiap frame, jadi tidak patah-patah. Browser lama otomatis memakai cara JS yang lama (hasil posisi identik, sudah diuji).
- **Hewan laut dikurangi**: ubur-ubur 3 → 1 (hanya PC, tidak ada di HP); burung 3 → 2 (HP: 1); rumput laut 5 → 3 (HP: 2); titik cahaya dasar laut 6 → 4 (HP: 3); ikan 10 → 6 (HP: 4); monster raksasa hanya di PC dan muncul tiap ±70–130 detik (di HP dimatikan; atur lewat `SHOW_MONSTER_MOBILE` di atas `deep.js`).
- **Partikel**: salju laut 38 → 24 (HP: 12), plankton 9 → 6 (HP: 3); kanvas HP 20 FPS; tubuh monster 30 → 22 ruas.
- **Penyebab patah-patah diperbaiki**: variabel CSS `--cr/--dv` tidak lagi diubah saat scroll (memicu hitung ulang seluruh lapisan laut) — opasitas diatur langsung; blur pada navbar/tombol menu di HP dihapus; `content-visibility` dihapus (hitch saat bagian bawah dirender); filter drop-shadow pada ubur-ubur & rumput laut dihapus; caustics 2 lapis → 1 lapis di HP; berkas sinar 4 → 2 di HP; awan HP 7 → 5; kilau matahari/bulan HP 15 → 9.
- Cache dinaikkan ke v21 (`?v=21`, `sw.js`).

## v22 — Hero lebih terbaca, tombol melayang tidak menutupi, lebih ringan
- Kabut gelap tipis di belakang teks hero (judul & deskripsi tetap jelas di langit senja); kartu statistik lebih solid sehingga garis ombak tidak tembus.
- HP: tombol musik & WhatsApp diperkecil, tombol "ke atas" disembunyikan (sebelumnya menutupi teks kartu); filter drop-shadow teks gradasi dihapus.
- Ombak: HP 5 → 3 lapis, PC 7 → 5; kilau matahari/bulan: HP 9 → 6, PC 20 → 14.
- Cache dinaikkan ke v22 (`?v=22`, `sw.js`).

## v23 — Bagian "Tentang" mulus & layar tidak berkedip
- Kartu foto: sinar (blur + mix-blend), gelembung, halo berputar, foto melayang, animasi box-shadow, dan blur kaca di atas foto dimatikan di HP (statis); di PC sinar dibuat tanpa blur/blend. Animasi aktif di bagian itu 22 → 8.
- Berkedip: tepi keras di awal tiap section (cahaya warna section) dibuat memudar; caustic & berkas sinar di HP statis (mask + animasi bersama = berkedip); navbar HP penuh solid (teks tidak tembus); konten kini ditampilkan SEBELUM masuk layar (tidak ada kotak kosong yang muncul belakangan), transisi 0,45 dtk.
- Cache dinaikkan ke v23.

## v24 — Quiet Deep (tema lagu "Don't Give Up")
- Konsep baru: dari "misteri" menjadi sendu-penuh-harapan. Titanic (dasar laut, horizon, loading) & monster dihapus.
- Baru: bola cahaya amber naik dari dasar (terjemahan bokeh cover lagu; periode kelipatan 76 BPM), paus samar jauh (PC), hujan tipis di permukaan, nuansa teal-slate di kedalaman. Rotasi siang/malam tidak berubah.
- Musik: `audio/lagu_00.mp3` (Don't Give Up) jadi lagu pertama playlist. Saat bagian lagu menaik (detik 50-130 & 140-akhir), kelas `song-up` membuat cahaya lebih terang.
- Cache dinaikkan ke v24.

## v25 — Scroll mulus + loading screen "Sonar Lantern"
- Patah-patah/kedip: backdrop-filter dimatikan di HP/tablet (kartu otomatis lebih solid), hujan diubah ke transform (GPU, sebelumnya animasi background-position yang berat), filter brightness dihapus, animasi latar dijeda selama scroll (`html.scrolling`), tulis opasitas `shade` hanya jika berubah, layer langit/laut diberi `contain`.
- Loading screen 4 dtk baru: lentera amber berdenyut (2 ketuk lagu 76 BPM) + cincin sonar, logo menyala dari kegelapan, bola cahaya naik, penghitung kedalaman & bar amber→cyan. Hanya transform/opacity.
- Cache dinaikkan ke v25.

## v26 — Lebih ringan, fokus animasi penting
- Dimatikan: kanvas ikan/salju/gelembung, ubur-ubur, rumput laut, burung, paus, hujan, gelembung kartu foto, kilau/napas (breathe) kartu & CTA, ping/bob tombol install & musik, ayunan sinar, lapisan caustic ke-2.
- Dipertahankan: parallax langit-laut, siang/malam, ombak, matahari/bulan, bola cahaya lentera (HP 5, PC 7), caustic 1 lapis di PC, reveal saat scroll, loading screen, equalizer musik (statis).
- Bintang digambar 7 FPS (sebelumnya 20). Cache v26.


## v27 — Living Reef: jauh lebih hidup & nyata, tetap ringan
**Yang baru terlihat**
- **Yacht berlayar** di laut (SVG, bergoyang di ombak, ada jejak buih & pantulan). Warna badan kapal mengikuti jam (putih siang → keemasan senja → gelap malam) dan **lampu jendela menyala saat malam**.
- **Zona bawah air langsung di hero**: sinar matahari menembus air, **penyu laut** berenang (sirip mengayuh), **kawanan ikan** (kuning/biru/oranye), dan **terumbu karang** (karang cabang, kipas laut, spons tabung, karang otak) yang dibangun otomatis oleh `sky.js` (`coralArt`).
- **Matahari berpendar**: sinar berputar sangat pelan. **Camar** terbang kembali (siang).
- **Kedalaman**: 3 kawanan ikan, 2 ubur-ubur bercahaya, salju laut (marine snow), rumput laut bergoyang, karang di dasar laut. Label dasar "Titanic" diganti "Dasar laut".
- Zona terumbu menggelap otomatis saat senja/malam (variabel `--life-op`).

**Kenapa tetap ringan**
- Semua gerak = animasi **CSS transform/opacity** (dikerjakan compositor browser, bukan JavaScript). JS hanya membangun elemen sekali.
- Tidak ada gambar/font/library baru. Semua visual baru adalah SVG/CSS (±+15 KB total, sebelum gzip).
- Animasi dijeda otomatis saat: elemen di luar layar (`sky-off`, `surf-off`, `abyss-off`), tab tidak aktif, atau sedang scroll. `prefers-reduced-motion` = pose diam.
- Mode `lite` (HP lemah / hemat data / FPS rendah): ikan 1 kawanan, tanpa sinar matahari, tanpa ikan kedalaman & ubur-ubur, tanpa goyangan sirip. Governor FPS lama tetap berjalan.
- Hasil ukur (Chromium, 5 detik diam): CPU main-thread di hero naik ±1%, di kedalaman justru turun (lapisan kedalaman dijeda saat di permukaan).

**Perubahan lain**
- Hero: judul tetap **"Solusi Digital untuk Bisnis yang Lebih Menjual."** (tidak lagi berganti kata); statistik: 19+ Proyek Nyata · 6 Kategori Layanan · 100% Responsive HP & PC.
- Layanan: bento asimetris di layar ≥1100px (4+2 / 2+4 / 3+3); HP & tablet tetap 1–2 kolom.
- Loading screen dipersingkat 4 dtk → ±2,3 dtk.
- **`sw.js` ditulis ulang** (file di ZIP sebelumnya kosong): halaman network-first, aset stale-while-revalidate, audio tidak di-cache, cache lama otomatis dihapus. Versi cache `jasadaud-v28`.
- Titanic (siluet yang sudah lama disembunyikan) dihapus dari HTML/CSS.

**Mengatur kehidupan** (`sky.js`, fungsi `buildLife`): jumlah/kecepatan kawanan ikan ada di pemanggilan `school({...})` (`n` = jumlah ikan, `du` = durasi seberang layar, `y` = tinggi %). Ukuran/posisi yacht: variabel `--yw` & `--wl` pada `.yacht` di `style.css`. Penyu: `.turtle`.

## v27.1 — Loading screen 4 detik (tema Ocean)
- Loading screen dibuat ulang: kamera turun dari langit/permukaan laut (kapal & ombak) ke laut dalam, warna biru–turquoise sesuai tema (sebelumnya oranye).
- Durasi total 4 detik (3,4 dtk animasi + 0,6 dtk fade). Ubah `D` dan `FADE` di skrip loader pada `index.html` bila perlu.
- Hanya `transform` dan `opacity` (ringan), mendukung `prefers-reduced-motion`; teks pesan & kedalaman tetap jalan.
- Delay reveal hero di `style.css` disesuaikan (3,5 dtk) agar muncul saat loader memudar.

## v28 — Ocean Luxury redesign (seluruh section)
- **Design system** baru di akhir `style.css` (blok "v28"): palet aqua/sky/seafoam/pasir, tipografi tegak tanpa italic, kartu navy padat (bukan kaca pelangi), tombol dengan hover/active halus.
- **PC**: hero editorial rata-kiri, layanan grid 3×2 rata, portfolio dengan proyek pertama tampil besar (span 2 kolom), navbar pil yang lebih ramping.
- **HP**: keunggulan 2×2, layanan 1 kolom, hero ringkas, tombol WhatsApp kecil di kanan-bawah, tombol musik kecil di kiri-bawah, tombol "ke atas" disembunyikan di HP, FAB WhatsApp memudar otomatis saat bagian Kontak/Footer terlihat dan saat scroll.
- **Laut**: palet karang & ikan dibuat natural (tidak neon), kabut perspektif di dasar, tekstur riak berperspektif di permukaan air. Semua aset tetap yang lama.
- Konflik CSS lama (bento asimetris) dihapus; cache dinaikkan ke `v28`.
