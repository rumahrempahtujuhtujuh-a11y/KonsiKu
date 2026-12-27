# KonsiKu

Aplikasi web sederhana untuk mencatat titipan (konsinyasi) ke banyak outlet, menagih per periode, mencatat pembayaran, menganalisa produk, dan mengelola stok bahan baku. Cocok untuk UMKM makanan, kue, roti, kopi, dan produk titipan lainnya.
Satu file tampilan (`index.html`) dan satu fungsi server (`api/data.js`), tanpa build dan tanpa dependensi npm.

## Isi folder
- `index.html` : seluruh tampilan dan logika aplikasi
- `api/data.js` : penyimpanan data di server (Upstash Redis), satu akun per PIN
- `api/_seed.js` : data awal, hanya dibaca server
- `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` : agar bisa dipasang di layar utama HP (logo KonsiKu bawaan)
- `vercel.json` : pengaturan Vercel (header keamanan, tidak diindeks mesin pencari)
- `robots.txt` : meminta mesin pencari tidak mengindeks

## Deploy ke GitHub dan Vercel
1. Buat repository baru di GitHub (Private) dan unggah semua file, termasuk folder `api/`.
2. Di vercel.com pilih *Add New > Project*, impor repository. Framework Preset: **Other**. Build Command dan Output Directory kosongkan, lalu *Deploy*.
3. **Hubungkan database.** Di project Vercel buka tab *Storage > Create Database*, pilih **Upstash Redis** (paket gratis cukup), lalu *Connect* ke project ini. Vercel otomatis mengisi variabel `KV_REST_API_URL` dan `KV_REST_API_TOKEN` (atau `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN`; keduanya didukung).
4. **Tidak perlu membuat PIN di Vercel.** Tiap pengguna membuat PINnya sendiri saat mendaftar di aplikasi. (Opsional: `APP_SALT` berisi teks acak untuk mengacak PIN di database; isi sekali sebelum ada pengguna dan jangan diganti lagi. Opsional: `APP_PIN` bila sudah punya data lama, supaya data lama tetap terbuka dengan PIN itu.)
5. **Redeploy** (tab *Deployments* > titik tiga > *Redeploy*) bila baru mengubah variabel.
6. Buka alamat `.vercel.app`. Pengguna baru menekan *Daftar usaha baru*, pengguna lama cukup memasukkan PIN. Lalu pilih *Tambahkan ke layar utama*.

## Masuk dan pendaftaran (v1.7)
- **Halaman utama hanya PIN.** Pengguna yang sudah terdaftar cukup memasukkan PIN untuk membuka usahanya. PIN yang belum terdaftar ditolak.
- **Pengguna baru** menekan *Daftar usaha baru*: layar sambutan (atur usaha / data contoh / pulihkan cadangan), 4 langkah isian, lalu langkah terakhir **Buat PIN** (minimal 6 karakter, diulang dua kali). Akun dibuat saat langkah terakhir selesai. PIN yang sudah dipakai orang lain ditolak.
- **Data tiap pengguna terpisah.** Server menyimpan data di kunci `kk:a:<hash PIN>:d` (revisi `:r`, titik pulih `:bak:TANGGAL`). Satu PIN hanya bisa membaca dan mengubah datanya sendiri. Di perangkat, salinan data hanya milik satu PIN; saat masuk dengan PIN berbeda, salinan pengguna sebelumnya dibuang sehingga tidak bercampur. Tombol keluar menghapus salinan di perangkat.
- **Akun lama** (`APP_PIN` + kunci `rr77:data`) tetap terbuka dengan PIN lamanya, tanpa perubahan data.
- Pembatas percobaan: 10 PIN salah per 10 menit per IP (juga berlaku saat mencoba PIN yang sudah dipakai); pendaftaran maksimal 10 per hari per IP.
- **Ganti PIN**: Lainnya > Ganti PIN (isi PIN lama, PIN baru dua kali). Data dipindah ke PIN baru di server, isinya tetap. Untuk akun lama yang masih memakai `APP_PIN`, hapus `APP_PIN` di Vercel setelah mengganti PIN.
- **Simpan ke file / Pulihkan dari file**: Lainnya > Cadangkan data > *Simpan ke file* mengunduh berkas .json; Pulihkan data > *Pilih file cadangan* menimpa seluruh data akun ini dengan isi berkas (ada konfirmasi). Salin/tempel teks cadangan tetap tersedia.
- PIN tidak bisa dipulihkan bila lupa: ingatkan pengguna untuk rutin memakai *Salin cadangan*.

## Penyimpanan data
- Data utama ada di server (Upstash Redis lewat `api/data.js`), jadi sama di semua perangkat. Browser hanya menyimpan salinan agar cepat dan tetap terbuka saat sinyal buruk.
- Perubahan saat offline tersimpan di perangkat dan dikirim otomatis begitu online.
- Setiap data punya nomor revisi. Bila dua perangkat mengubah data bersamaan, yang kalah dimuat ulang dari server dan salinannya disimpan di menu **Lainnya > Data yang tertimpa**.
- Titik pulih harian: server menyimpan keadaan data sebelum perubahan pertama tiap hari, selama 30 hari (kunci `rr77:bak:TANGGAL`, bisa dibaca di konsol Upstash).
- Data awal ada di `api/_seed.js`: hanya satu outlet contoh bernama "Contoh" tanpa titipan (ganti namanya lewat tombol pensil di menu Outlet). Berkas ini tidak dilayani ke publik dan hanya dipakai bila server masih kosong.
- Cadangan manual lewat **Lainnya > Salin cadangan** tetap tersedia.

## Titipan: laku dan retur (v1.9.2)
- Form titipan punya kolom *Jumlah titipan*, *Laku*, dan *Retur (tidak laku)*. Yang masih di outlet = titipan - laku - retur, dihitung otomatis.
- **Tagihan dihitung dari jumlah laku**, bukan jumlah titipan. Retur tidak ditagih. Laku terisi otomatis sama dengan titipan dikurangi retur sampai Anda mengubahnya; ubah titipan lewat tombol pensil saat laporan penjualan masuk.
- Titipan lama (tanpa data laku) dianggap laku semua, sehingga tagihan lama tidak berubah.

## Menu Outlet: tabel dan kelompok (v1.9.3)
- Titipan tiap outlet tampil sebagai **tabel** (Tanggal, Produk, Jml laku, Subtotal, Aksi ubah/hapus).
- Dikelompokkan **per bulan**, lalu per status: *Belum lunas* (terbuka) dan *Lunas* (terlipat). Tekan judul kelompok untuk membuka/menutup.

## Daftar produk & harga (v1.9.4)
- Lainnya > Daftar produk & harga berupa baris isian (Nama, Harga, tombol hapus), bukan lagi teks `Nama = harga`. Ada *Tambah produk*, *Urutkan A-Z*, dan *Simpan produk*.
- Validasi saat simpan: nama wajib, harga bilangan bulat 1 sampai 10.000.000, nama tidak boleh kembar (huruf besar/kecil dianggap sama), maksimal 60 produk. Baris yang salah ditandai merah. Baris kosong diabaikan.
- Mengganti nama produk tidak mengubah titipan lama.

## Persiapan Play Store (v1.9.5)
- Tambahan: `sw.js` (bisa dibuka tanpa internet), `privacy.html` (kebijakan privasi), `hapus-akun.html` + menu *Lainnya > Hapus akun* (metode `DELETE` di `api/data.js`), `.well-known/assetlinks.json` (isi saat rilis), manifest lengkap.
- `syarat.html` (Syarat Penggunaan, v1.9.6), tertaut dari aplikasi dan halaman privasi.
- Panduan lengkap dan daftar cek: lihat `PLAYSTORE.md`.

## Menu Bayar
- Catat pembayaran dari tiap outlet (tanggal, jumlah, cara bayar, catatan). Tombol *Lunasi* mengisi jumlah sisa tagihan.
- **Sisa tagihan = total titipan outlet dikurangi total pembayaran**, dihitung otomatis. Menghapus pembayaran mengembalikan sisa tagihan.
- **Pilih titipan yang dibayar (v1.9.1):** di form *Catat pembayaran* tampil daftar titipan outlet yang belum lunas. Centang titipan yang dibayar, jumlah terisi otomatis (bisa diubah). Titipan yang sudah lunas tidak tampil lagi. Bila tidak ada yang dicentang, pembayaran tetap dialokasikan ke titipan paling lama lebih dulu.
- Pembayaran dialokasikan ke titipan paling lama lebih dulu, sehingga tiap titipan di tab Outlet berlabel *Lunas*, *Sebagian*, atau *Belum*.
- Beranda menampilkan *Belum dibayar* dan *Sudah diterima*. Laporan WhatsApp menambahkan baris *Sudah dibayar* dan *Sisa* bila sudah ada pembayaran.

## Alur tagihan per periode
- Titipan dicatat tiap hari. Setelah sekitar 7 sampai 8 hari, tagih ke outlet lalu tekan **Tutup tagihan** (menu Bayar, per outlet).
- Titipan dan pembayaran periode itu ditandai tertutup, sehingga **tagihan kembali 0** dan dihitung lagi dari awal. Data lama tidak dihapus: tetap dipakai untuk analisa dan tersimpan di *Tagihan yang sudah ditutup* (ada tombol Salin untuk laporannya).
- Sisa yang belum dibayar saat tutup tidak dibawa ke periode baru, hanya tercatat di riwayat.

## Menu Beranda dan Analisa
Menu Analisa digabung ke Beranda: ringkasan di atas, analisa produk (pilih Bulan ini / 7 hari / Semua) di bawahnya.

## Beranda, Laporan, dan Ubah data
- Kartu utama Beranda adalah **Tagihan berjalan**: sisa dari titipan yang belum lunas (periode yang belum ditutup).
- **Laporan** berisi rekap per pembayaran (klaster). Tiap pembayaran yang masuk menjadi satu rekap berisi titipan yang dilunasinya (paling lama lebih dulu), dengan tombol *Salin rekap* untuk WhatsApp dan *Salin semua rekap*. Titipan yang belum dibayar tidak masuk rekap. Tombol *Salin tagihan* di Beranda menyalin daftar tagihan lengkap seperti laporan lama.
- Tombol pensil (ubah) tersedia di: titipan (Beranda dan Outlet), nama outlet, pembayaran (Bayar dan Laporan), bahan baku, serta riwayat belanja/pemakaian bahan. Titipan di periode yang sudah ditutup tidak bisa diubah; tekan *Buka lagi* di menu Bayar (Tagihan yang sudah ditutup) bila perlu memperbaikinya.

## Tampilan dan logo
- Tema biru-teal dengan aksen amber. Tiap menu punya warna sendiri. Mengikuti mode gelap/terang HP. Font Plus Jakarta Sans dari Google Fonts (font cadangan dipakai bila tidak ada internet).
- **Logo bawaan** adalah logo KonsiKu (`icon.svg`).
- **Ganti logo** di *Lainnya > Profil usaha > Pilih logo*. Satu logo itu otomatis dipakai di header, layar PIN, pratinjau pengaturan, ikon tab browser, dan ikon layar utama HP. Logo ikut tersimpan di server sehingga sama di semua perangkat. Tombol *Hapus* mengembalikan logo KonsiKu.
- Ikon layar utama HP: browser membaca ikon saat aplikasi dipasang. Setelah logo diganti, hapus pintasan lama lalu *Tambahkan ke layar utama* lagi agar ikon barunya terpakai.
- Nama usaha di *Lainnya > Profil usaha* dipakai di header dan di awal laporan WhatsApp.

## Catatan
- Keamanan: semua data lewat `/api/data` dengan PIN. Setelah 10 kali salah PIN, alamat IP itu dikunci 10 menit. Gunakan PIN yang tidak mudah ditebak (bukan 123456).
- Font memakai Google Fonts. Tanpa internet, tampilan memakai font cadangan.

## Biaya dan Laporan (v1.9)
- **Menu Biaya**: catat pengeluaran (tanggal, jumlah, kategori, keterangan), ubah/hapus, ringkasan per kategori, filter periode (bulan ini / 7 hari / semua).
- **Laporan** berbentuk tabel dan mengikuti filter periode: Pembayaran masuk, Per cara bayar, Rincian per pembayaran (satu klaster per pembayaran, berisi tabel titipan yang dilunasi), lalu di bagian bawah **Biaya** dan **Hasil** (pembayaran masuk dikurangi biaya = untung/rugi).
- Pembelian bahan baku di menu Bahan (selain stok awal) otomatis ikut dihitung sebagai biaya di Laporan, sebagai baris terpisah, sehingga tidak perlu dicatat dua kali.
- Semua teks di aplikasi tidak lagi menyebut nama server atau penyedia hosting.

## Laporan laba rugi (v1.9.8)
- Di bagian bawah menu **Biaya** ada *Laporan laba rugi* per bulan, default **bulan berjalan** (bisa pilih bulan lain yang punya data). Susunan: Pendapatan (tiap pembayaran masuk, kolom kredit), Piutang / tagihan aktif (informasi, kolom debet), Pengeluaran (biaya dan pembelian bahan, kolom debet), lalu **Laba / (Rugi) bersih** = pendapatan - beban.

## Export PDF dan kirim WhatsApp (v1.9.9)
- Di bawah Laporan laba rugi: **Export PDF** (mengunduh berkas PDF A4, otomatis lanjut ke halaman berikutnya bila panjang) dan **Kirim ke WA**.
- Logo dan nama usaha (plus pemilik, kota, nomor WA) tampil di bagian atas laporan, di layar maupun di PDF. Bila belum ada logo, dipakai logo KonsiKu. Logo usaha diatur di menu Lainnya.
- PDF dibuat langsung di perangkat tanpa pustaka luar (huruf Helvetica bawaan PDF, logo sebagai JPEG), jadi tidak ada data yang dikirim ke pihak lain.
- *Kirim ke WA*: di HP membuka menu bagikan dengan berkas PDF (pilih WhatsApp). Bila perangkat tidak mendukung berbagi berkas, PDF diunduh dan WhatsApp dibuka dengan ringkasan teks (pendapatan, beban, laba bersih) yang tinggal dikirim; lampirkan PDF secara manual.

## Logo (v2.0)
- Logo KonsiKu baru: `logo-full.png` (logo lengkap bertagline, transparan) dipakai di halaman PIN dan layar sambutan; `logo-mark.png` (tas K + lengkung oranye) dipakai di header, pratinjau logo, dan PDF bila usaha belum punya logo sendiri.
- Ikon aplikasi diganti: `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (tanda dalam zona aman), `apple-touch-icon.png`. Logo usaha yang diunggah pengguna tetap menggantikan logo bawaan.

## Menu Bahan versi tabel (v2.1)
- Tampilan baru: kartu nilai stok, empat tombol cepat (Belanja, Pakai, Opname, Bahan baru), lalu tabel *Stok per bahan* (Awal, Masuk, Keluar, Opname, Akhir dengan penanda Aman/Menipis/Habis), tabel *Nilai stok* (harga rata-rata dan total nilai), grafik *Belanja per bahan*, dan tabel *Riwayat transaksi* dengan tombol ubah/hapus per baris.
- Ketuk baris bahan untuk membuka kartu stok; di sana tersedia Masuk, Keluar, Opname, dan Ubah/Hapus bahan.
- Filter periode (Bulan ini / 7 hari / Semua) berlaku untuk tabel stok, belanja, dan riwayat. Data stok tidak berubah, hanya tampilannya.

## Akuntansi persediaan bahan (v2.1.6)
- Menu **Bahan** menjadi **Inventori**. Tampilan tidak diubah.
- **Belanja bukan biaya**: belanja bahan hanya menambah nilai persediaan (aset). Beban baru masuk Laba Rugi saat bahan **dipakai** (bahan baku terpakai), dinilai dengan harga rata-rata bergerak.
- Pakai (produksi) = beban bahan terpakai; Rusak / terbuang = beban bahan rusak; Opname stok kurang = beban selisih, stok lebih mengurangi beban; Stok awal = persediaan awal, bukan beban.
- Berlaku di Laba Rugi (menu Biaya), PDF laba rugi, dan menu Laporan. Nilai stok dan harga rata-rata di Inventori ikut memakai rata-rata bergerak.

## Aturan akuntansi Inventori, Biaya, dan Laba Rugi (v2.1.7)
- **Persediaan (Inventori)**: Persediaan awal + Pembelian − Bahan terpakai − Rusak ± Selisih opname = Persediaan akhir (dalam Rp). Tabel *Perhitungan persediaan* tampil di menu Inventori; peringatan muncul bila nilai stok tidak sama dengan persediaan akhir (mis. stok Minus karena pemakaian melebihi stok).
- Kolom **Nilai Rp** di riwayat transaksi kini terisi untuk Pakai, Rusak, dan Opname (dinilai harga rata-rata bergerak), tidak lagi kosong. Status baru **Minus** untuk stok di bawah nol.
- **Biaya**: kartu atas menampilkan *Total beban usaha* = Biaya operasional + Bahan baku terpakai (+ rusak ± selisih opname). Rincian per kategori memuat baris otomatis dari Inventori. Total ini sama dengan Total Beban di Laba Rugi.
- **Laba Rugi** (format standar): Pendapatan − Beban pokok bahan baku = **Laba kotor**; Laba kotor − Beban operasional = **Laba bersih**. Beban pokok bahan baku = Persediaan awal + Pembelian − Persediaan akhir.
- **Dasar pendapatan** bisa dipilih: *Akrual* (bawaan; penjualan titipan = jumlah terjual × harga pada bulan itu, sudah dibayar atau belum, sehingga sepadan dengan bahan yang dipakai) atau *Kas* (pembayaran yang masuk). Pilihan tersimpan di data (`lrBasis`). Piutang aktif hanya informasi di catatan laporan.
- Berlaku juga di PDF, teks WhatsApp, dan rekap bahan. Menu Laporan tetap berbasis kas dan diberi catatan.

## Tampilan laptop / layar lebar (v2.2.x)
Tampilan mengikuti **lebar layar** (viewport), bukan jenis perangkat:
- **Di bawah 768 px** (HP biasa, mode portrait): tampilan mobile seperti semula, tidak berubah.
- **768-1099 px** (jendela sedang, tablet, dan mode **"Situs desktop" di browser HP** yang berlebar 980 px): konten melebar penuh (maks. 920 px), kartu ringkasan 4 kolom, menu tetap di bawah, formulir tampil di tengah layar.
- **Mulai 1100 px** (laptop/PC): menu menjadi **sidebar kiri** dengan logo, konten di tengah (maks. 1160 px), tabel melebar, formulir sebagai jendela di tengah. Halaman PIN dan pendaftaran tampil di tengah tanpa sidebar.
- Mengecilkan jendela laptop otomatis kembali ke tampilan sempit/mobile.
- Perbaikan kecil: nominal Laba Bersih di tabel Laba Rugi tidak lagi terpotong di sisi kanan pada angka jutaan.

## Menu Bayar versi tabel (v2.3.0)
- **Status tagihan per outlet**: tabel Titipan / Dibayar / Sisa per outlet dengan status, bar progres (%), tombol Tutup tagihan, Bayar, dan Lunasi, serta baris Total.
- **Per cara bayar**: tabel Tunai / Transfer / QRIS (jumlah transaksi, nominal, persentase).
- **Riwayat pembayaran** dan **Tagihan yang sudah ditutup** juga berbentuk tabel (Salin dan Buka lagi di tiap baris). Hero menampilkan % terbayar.
- Formulir pembayaran (pilih outlet, centang titipan yang dibayar) tidak diubah.
- v2.3.1: angka tidak lagi mepet. Tabel Status tagihan dan Tagihan ditutup memakai susunan: nama outlet di baris atas, lalu Titipan / Dibayar / Sisa dalam tiga kolom lebar; riwayat dan per cara bayar diberi ruang kolom lebih lega. Diuji aman sampai angka ratusan juta di lebar layar 320-390 px.

## Audit rumus dan perapian tampilan (v2.4.x)
- **Audit otomatis**: 300 skenario acak (titipan, retur, pembayaran sebagian/lebih, tutup tagihan, belanja/pakai/opname bahan, biaya) dicocokkan dengan aturan: pembayaran = alokasi ke titipan + kelebihan; sisa = titipan - dibayar; persediaan awal + pembelian - beban = persediaan akhir = nilai stok; laba rugi (akrual/kas) konsisten dengan menu Biaya dan Laporan; tidak ada NaN/undefined atau tampilan melebar. Alur lengkap lewat layar (daftar sampai ganti PIN) juga lulus.
- **Perbaikan rumus persediaan**: pada tanggal yang sama belanja dihitung lebih dulu daripada pakai; nilai dibulatkan per transaksi; bahan yang dipakai melebihi stok memakai harga rata-rata seluruh pembelian (bukan nol), dan selisih dengan harga belanja sebenarnya masuk sebagai *Penyesuaian harga bahan* pada bulan belanja dicatat; nilai stok tidak lagi dipotong ke nol sehingga konsisten antar menu. Ada peringatan *Stok minus* di menu Inventori.
- **Perapian**: Biaya (Per kategori dan Riwayat berbentuk tabel), kepala kartu Outlet (nama, tombol, tiga angka Titipan/Dibayar/Sisa), rincian Laporan (4 kolom, angka lebih lega), kolom tanggal tidak terpotong.

## Versi
Penomoran versi disederhanakan menjadi **dua angka** (mayor.minor). Perbaikan kecil atau fitur baru cukup menaikkan angka kedua: 1.1, 1.2, dan seterusnya; angka pertama naik bila ada perubahan besar. Nomor versi hanya ada di tiga tempat: `APP_V` di `index.html` (tampil di bagian bawah menu Lainnya), nama cache `V` di `sw.js`, dan daftar ini. Jangan ubah `APP_SALT` atau `konsiku-v1` di `api/data.js`: itu bukan nomor versi, melainkan bagian dari pengacakan PIN, dan mengubahnya membuat PIN lama tidak bisa masuk.

- **1.14** (26 Des 2026): Beranda dibuat lebih ringkas. Bagian **Analisa** (Analisa produk, Tren harian, Pola hari, Per produk, Produk tidak laku, Per outlet, Catatan evaluasi) dihapus dari Beranda, begitu juga baris *Rincian · Buka semua · Tutup semua*. Yang tersisa: tagihan berjalan, tombol cepat, grafik Tren Penjualan, kartu ringkasan, dan *Titipan terbaru*. Data dan menu lain tidak berubah (fungsi analisa masih ada di kode, hanya tidak ditampilkan).
- **1.13** (26 Des 2026): **grafik Tren Penjualan** di Beranda (di atas kartu Hari ini). Kartu berisi total penjualan (nilai porsi laku) periode terpilih, lencana naik atau turun (▲/▼ persen) dibanding periode sebelumnya yang sebanding, jumlah porsi laku, dan grafik area halus berwarna teal dengan titik puncak, balon nilai (mis. *Rp 200rb*, *Rp 3,8jt*), garis putus-putus, dan label tanggal. Pilihan periode di pojok kanan atas: *Bulan ini* (dibanding bulan lalu pada hari yang sama), *Bulan lalu*, *7 hari*, *30 hari*, *Tahun ini* (per bulan); pilihan diingat di perangkat. Ketuk atau geser di grafik untuk melihat nilai tiap hari. Hari libur tidak dihitung. Hanya tampilan baru; data dan perhitungan lain tidak berubah.
- **1.12** (26 Des 2026): **laporan HPP per porsi** di menu Laporan (tombol geser *Rekap kas | Retur | HPP*, mengikuti pilihan periode). HPP per porsi = bahan baku terpakai (pemakaian produksi di Inventori, nilai rata-rata bergerak) dibagi porsi laku pada periode yang sama. Isi: kartu ringkasan (HPP per porsi, harga jual rata-rata, margin kotor, bilah HPP vs margin); *Rincian per porsi* (penjualan, HPP, margin kotor, rusak/terbuang/selisih stok, biaya operasional, laba bersih, dalam per porsi dan total); *HPP per bahan* (berapa Rp per porsi dan persen kontribusinya); *HPP per bulan* (12 bulan terakhir, bilah HPP vs margin); dan tombol *Salin laporan HPP*. Bahan rusak, selisih opname, dan biaya operasional sengaja dipisah agar HPP murni. Hari libur tidak dihitung. HPP baru akurat bila pemakaian bahan dicatat rutin (Inventori > Pakai); bila belum ada catatan, laporan memberi petunjuk. Hanya laporan baru; data dan perhitungan lain tidak berubah.
- **1.11** (24 Des 2026): status koneksi di top bar, tepat di bawah tanggal: ikon bola 3D dengan tulisan kecil di sampingnya, **hijau + Online** atau **merah + Offline**. Status mengikuti koneksi perangkat (`online`/`offline` browser) dan hasil simpan ke server terakhir: bila simpan gagal, tampil Offline sampai simpan berikutnya berhasil. Saat kembali online, data yang tertunda otomatis dikirim (perilaku lama). Hanya tampilan; data dan perhitungan tidak berubah.
- **1.10** (24 Des 2026): **laporan retur** di menu Laporan. Di bawah judul ada tombol geser *Rekap kas | Retur*. Tampilan Retur berisi: kartu ringkasan (porsi, Rp, persen dari titipan, jumlah titipan yang ada retur) mengikuti pilihan periode; **Retur per bulan** (12 bulan terakhir, dengan bilah, persen retur dari titipan, jumlah titipan, dan rincian per outlet, serta total); **Retur per pembayaran** (kartu per pembayaran yang bisa dibuka: titipan mana yang ada retur, jumlah titip, retur, dan nilai); dan **Retur dari titipan yang belum dibayar** agar semuanya terhitung. Retur sebuah titipan dikaitkan ke pembayaran pertama yang menyentuh titipan itu, jadi tidak terhitung dua kali, dan total per pembayaran ditambah yang belum dibayar selalu sama dengan total retur. Nilai retur = jumlah retur x harga satuan. Tagihan yang sudah ditutup ikut dihitung. Ada tombol *Salin laporan retur* (teks untuk WhatsApp). Data dan perhitungan lain tidak berubah.
- **1.9** (23 Des 2026): **menu Pembayaran dirapikan** dengan pola yang sama seperti menu Outlet. *Status tagihan per outlet* kini berupa kartu per outlet yang bisa dilipat: nama, persen terbayar, dan status (*Sisa Rp …* merah, *Lunas*, *Lebih Rp …*, atau *Kosong*) terlihat di barisnya; hanya outlet pertama yang masih punya sisa yang terbuka. Di dalamnya ada satu baris tipis Titipan, Dibayar, Sisa (angkanya tetap bisa diketuk untuk rincian), bilah progres, dan tombol *Lunasi*, *Bayar*, *Tutup tagihan* dalam satu baris. Ada kartu ringkas *Total titipan, dibayar, sisa* semua outlet. Kartu atas (hero) dan tombol *Catat pembayaran* diperkecil. *Per cara bayar* dan *Tagihan yang sudah ditutup* kini dilipat. *Riwayat pembayaran* menampilkan 10 terbaru dengan tombol *Lihat semua* (maksimal 30), dan barisnya dirapatkan (nama outlet dan cara bayar sebaris). Pada data contoh, tinggi halaman turun sekitar 39%. Data dan perhitungan tidak berubah.
- **1.8** (22 Des 2026): (1) pengingat tutup buku akhir tahun tidak lagi berupa kotak yang menetap di Beranda, melainkan **popup singkat** (sekitar 6 detik, bisa diketuk untuk menutup) yang muncul **sekali per hari** saat Beranda dibuka; kondisinya sama (mulai 20 Des, atau Jan sampai Mar bila tahun lama belum ditutup). (2) **Menu Outlet lebih ringkas**: tiap outlet berupa kartu yang bisa dilipat (nama, jumlah entri, dan status *Sisa* atau *Lunas* terlihat di barisnya), hanya outlet pertama yang berisi data terbuka secara default; tiga kotak angka diganti satu baris tipis; tombol *+ Titipan*, *Libur*, *Logo*, pensil, dan hapus ada dalam satu baris; baris tabel, header bulan, dan header kelompok dirapatkan; teks pengantar dan tombol *Tambah outlet* diperkecil. Pada data contoh 43 titipan, tinggi halaman turun sekitar 25%. Data dan perhitungan tidak berubah.
- **1.7** (22 Des 2026): **ubah bahan** di menu Inventori. Setiap baris *Stok per bahan* punya tombol pensil untuk memperbaiki nama, satuan, stok minimum, dan (bila bahan dibuat dengan stok awal) jumlah serta harga stok awal. Perbaikan nama dan satuan otomatis berlaku di semua riwayat belanja, pakai, dan opname karena riwayat terhubung lewat id bahan; jumlah tidak dikonversi bila satuan diganti. Nama bahan yang kembar (tanpa membedakan huruf besar atau kecil) ditolak. Stok awal yang sudah ditutup buku tidak bisa diubah, tetapi nama dan satuan tetap bisa diperbaiki. Riwayat transaksi tidak berubah dan tetap utuh.
- **1.6** (22 Des 2026): kartu ringkasan di Beranda bisa diketuk (ada tanda ›) dan membuka rincian datanya: *Hari ini* (daftar titipan hari ini, bisa diubah), *Rata-rata/hari* (perhitungan Rp total ÷ jumlah hari, tiap hari ditandai di atas atau di bawah rata-rata), *Outlet aktif* (langsung ke menu Outlet), *Tertinggi* (titipan pada hari tertinggi), *Titipan bulan ini* (per outlet dan per hari), dan *Sudah diterima* (daftar pembayaran, dengan pratinjau). Kartu besar *Tagihan berjalan* membuka rincian sisa tagihan. Di rincian bulan, ketuk satu tanggal untuk melihat titipannya, lalu *Kembali*. Tombol pensil di rincian membuka form ubah titipan. Hanya tampilan; data dan perhitungan tidak berubah.
- **1.5** (22 Des 2026): **popup konfirmasi** di semua menu. Setiap tambah, ubah, hapus, simpan, salin, dan cadangan menampilkan popup: hijau (centang) bila berhasil, merah (silang) bila gagal atau ditolak, kuning (!) untuk peringatan. Pesan validasi di form (mis. jumlah tidak valid, tanggal terkunci tutup buku) ikut tampil sebagai popup; selama form terbuka popup berada di atas layar agar tidak menutupi isian. Hasil simpan ke server juga diberi popup: *Tersimpan* (bila belum ada popup lain) atau *Gagal menyimpan ke server, data aman di perangkat dan akan dicoba lagi* (paling sering sekali tiap 20 detik). Mode tamu memberi popup bila penyimpanan di perangkat penuh. Pesan yang sebelumnya kosong ditambahkan: Titipan dihapus, Outlet ditambahkan, Riwayat dihapus, Bahan dihapus, Belanja/Pemakaian/Opname tersimpan, Semua data dihapus. Fungsi: `toast(teks, 'ok'|'err'|'warn')`; pesan `msg` di halaman otomatis ikut jadi popup lewat `render()`. Data dan perhitungan tidak berubah.
- **1.4** (22 Des 2026): **Tutup buku tahunan** (menu Lainnya). Prinsip: tidak ada data yang dihapus. Langkah: (1) *Simpan arsip* tahun itu ke file, (2) *Simpan cadangan penuh* (wajib dalam 30 menit terakhir), (3) *Tutup buku*, yang baru aktif mulai 31 Des. Saat ditutup, titipan dan pembayaran yang saling terkait dan sudah lunas seluruhnya (semua bertanggal sampai 31 Des) dimasukkan ke arsip *Tagihan yang sudah ditutup* dan dikunci; biaya dan mutasi stok sampai 31 Des ikut dikunci. Yang **tetap berjalan**: titipan belum lunas, kelebihan bayar, dan pembayaran bertanggal tahun berikutnya. Stok akhir otomatis menjadi stok awal tahun berikutnya. Catatan yang terkunci tidak bisa diubah atau dihapus, dan catatan baru bertanggal tahun yang sudah ditutup ditolak, kecuali tutup buku dibuka kembali (*Buka kembali*, dari tahun terbaru). Laporan, Biaya, Inventori, dan Analisa mendapat pilihan periode **Tahun YYYY** supaya tahun tidak bercampur. Beranda mengingatkan mulai 20 Des dan sampai akhir Maret bila tahun lama belum ditutup. Data tersimpan di `S.buku` dan tanda `k`/`c` pada catatan; tidak ada perubahan di `api/data.js`.
- **1.3** (22 Des 2026): pratinjau pembayaran dirapikan. Label cara bayar di kanan atas dan baris *Catatan* dipindah ke satu baris di bawah tabel: **Payment by : Transfer - Bank Allo** (cara bayar, lalu catatan, sesuai isian di menu Bayar).
- **1.2** (22 Des 2026): istilah form titipan disesuaikan dengan sistem titipan. *Terjual* diganti **Laku**, *Retur* menjadi **Retur (tidak laku)**, ditambah keterangan singkat di form; status *Tdk terjual* menjadi *Tdk laku*, dan pratinjau form menulis *Masih di outlet* dan *Tagihan (laku)*. Hanya teks yang berubah; data dan perhitungan sama.
- **1.1** (21 Des 2026): menu Bayar. Angka *Titipan*, *Dibayar*, dan *Sisa* di Status tagihan per outlet (juga di baris TOTAL SEMUA OUTLET) kini bisa diketuk dan membuka rincian: daftar titipan (libur ikut tampil), daftar pembayaran, atau daftar titipan yang masih ada sisanya, dengan tab untuk berpindah antar tiga tampilan serta tombol Bayar atau Lunasi. Riwayat pembayaran mendapat tombol **pratinjau** (ikon mata) di samping ubah dan hapus: tampil jumlah, cara bayar, catatan, titipan mana yang dilunasi (dibayar, sisa, kelebihan), dengan tombol Salin, Foto, dan Ubah.
- **1.0** (17 Des 2026): penomoran dimulai ulang dari 1.0 (sebelumnya 2.5.11), isi aplikasi sama dengan 2.5.11: status **Libur** yang tampil berurutan tanggal di tabel Outlet, tombol *Tandai libur*, menu Outlet dan Inventori dirapikan, serta *Rekap pemakaian bahan* per bahan (keseluruhan atau per bulan). Angka versi di judul bagian lain README (v1.7, v2.x, dan sebagainya) mengacu pada penomoran lama.

### Riwayat penomoran lama (sebelum 1.0)
- **2.5.11** (17 Des 2026): menu Inventori dirapikan. Ada *Rekap pemakaian bahan* per bahan (jumlah terpakai, nilai Rp, persen, berapa kali pakai, tanggal terakhir) dengan pilihan Keseluruhan atau per bulan; ikut tersalin di *Salin rekap bahan*. Nilai stok, Perhitungan persediaan, dan Riwayat transaksi dilipat di bagian *Rincian lain*.
- **2.5.10** (17 Des 2026): hari Libur kini ditampilkan langsung di dalam tabel, berurutan tanggal bersama entri lain (baris amber berlabel *Libur*), bukan blok terpisah. Tombol *Tandai libur* ada di kartu outlet. Jumlah entri tidak menghitung libur.
- **2.5.9** (17 Des 2026): tampilan Libur dirapikan. Tiap bulan punya kotak Libur berwarna amber berisi chip kecil (hari + tanggal, contoh *Rab 9 Des*); ketuk chip untuk mengubah, × untuk menghapus (dengan konfirmasi). Tombol *+ Libur* di bulan terbaru langsung membuka form dengan Libur tercentang. Kepala bulan dibuat dua baris: nama bulan dengan jumlah entri dan libur di kiri, total dengan status sisa atau lunas di kanan.
- **2.5.8** (17 Des 2026): merapikan menu Outlet. Hari Libur dipisah dari daftar Lunas dan tampil sebagai chip tanggal (ketuk untuk ubah, × untuk hapus) serta tidak dihitung sebagai entri. Nama produk dan harga ditulis sekali di atas tabel bila seragam. Bulan yang sudah lunas dilipat, hanya bulan terbaru atau yang masih ada sisa yang terbuka. Outlet kosong tampil ringkas tanpa kotak total.
- **2.5.7** (16 Des 2026): status **Libur** untuk titipan yang tidak dibawa. Di form titipan centang *Libur*; entri tersimpan tanpa tagihan (Rp 0), tampil dengan label Libur di tabel Outlet, dan muncul sebagai baris *Libur* di daftar WhatsApp dan foto tagihan. Hari libur tidak dihitung pada Analisa dan statistik Beranda.
- **2.5.6** (6 Des 2026): menu desktop disamakan dengan mobile (menu bawah, tanpa sidebar kiri).
- **2.5.5** (6 Des 2026): catatan rumus di bawah Laporan Laba Rugi dihapus (layar dan PDF).
- **2.5.4** (6 Des 2026): teks WhatsApp diganti daftar 2 baris per titipan (tanpa tabel monospasi) agar tidak terpotong di HP berhuruf besar.
- **2.5.3** (4 Des 2026): tagihan foto: ukuran angka dan baris diperkecil, rekening (Pembayaran ke) selalu di baris paling bawah.
- **2.5.2** (4 Des 2026): tabel teks WhatsApp dipersempit (25 karakter, pemisah |) agar rapi di HP dan angka tidak bergaris bawah.
- **2.5.1** (4 Des 2026): menu Outlet menampilkan nama outlet saja (tanpa kata "Outlet"). Tiap outlet bisa diberi **logo mitra** (tombol *Logo mitra* di kartu outlet; *Ganti logo* / *Hapus logo* setelahnya). Logo tampil di kartu outlet, daftar lain yang memakai avatar outlet, dan di pojok kanan atas foto tagihan, rekap, serta tagihan ditutup. Server memeriksa logo outlet (PNG/JPEG/WEBP/GIF, maksimal 80.000 karakter).
- **2.5.0** (4 Des 2026): **Tagihan sebagai foto (PNG)**. Tombol *Tagihan sebagai foto* di Beranda, *Foto rekap* di Laporan, dan *Foto* di Tagihan yang sudah ditutup membuat gambar tabel (No, Hari, Tanggal, Item, Titip, Retur, Laku, Harga, Jumlah dalam Rp, dan Sisa bila ada pembayaran sebagian) dengan logo usaha di atas, baris total, dan footer KonsiKu. Satu foto per outlet; dibagikan lewat menu bagikan HP (WhatsApp) atau diunduh bila tidak tersedia. Tagihan teks yang disalin tetap ada.
- **2.4.9** (4 Des 2026): tabel tagihan dan rekap WhatsApp kini punya kolom Titip, Retur, Laku, Jumlah (dan Sisa). Rincian di Laporan juga menampilkan Titip/Retur/Laku.
- **2.4.8** (4 Des 2026): teks tagihan untuk WhatsApp kini berbentuk tabel rata (No, Tanggal, Porsi, Jumlah, dan Sisa bila ada pembayaran sebagian) dengan baris total.
- **2.4.7** (1 Des 2026): Laporan > Analisa: bagian baru **Produk tidak laku** (jumlah, persen, nilai Rp, per produk, per outlet, catatan terbaru) dan baris evaluasi baru. Hari tertinggi/terendah tidak lagi dobel saat data baru 1 hari.
- **2.4.6** (30 Nov 2026): layar masuk disederhanakan: tanpa header, satu layar penuh tanpa scroll.
- **2.4.5** (30 Nov 2026): layar masuk punya pilihan **Masuk tanpa akun** yang langsung membuka data contoh (mode tamu). Data tamu hanya tersimpan di perangkat, tidak dikirim ke server, dan bisa diganti dengan mendaftar usaha baru.
- **2.4.4** (29 Nov 2026): perbaikan menu Biaya yang tidak bisa terbuka di 2.4.3 (kesalahan pada pilihan bulan/periode di Laba Rugi).
- **2.4.3** (29 Nov 2026): Laba Rugi (menu Biaya) bisa dilihat per periode pembayaran: periode = sehari setelah pembayaran sebelumnya sampai tanggal pembayaran; pendapatan = pembayaran pada periode itu, biaya dan bahan terpakai menurut tanggal masing-masing. Ada ringkasan per periode yang bisa diketuk, dan PDF/WA ikut periode terpilih.
- **2.4.2** (28 Nov 2026): audit rumus dan alur, perbaikan persediaan, perapian menu Biaya/Outlet/Laporan.
- **2.3.1** (27 Nov 2026): angka tabel menu Bayar lebih lega dan tidak menempel.
- **2.3.0** (27 Nov 2026): menu Bayar berbentuk tabel; formulir pembayaran tetap.
- **2.2.1** (26 Nov 2026): tampilan laptop mengikuti lebar layar sehingga mode "Situs desktop" di HP juga memenuhi layar; HP biasa tetap mobile.
- **2.2.0** (26 Nov 2026): tampilan laptop (sidebar, lebar penuh, modal); nominal laba bersih tidak terpotong.
- **2.1.9** (26 Nov 2026): menu Lainnya dirapikan: profil usaha ringkas (isian 2 kolom, logo dan tombol Simpan sebaris), lalu empat bagian yang bisa dibuka/ditutup (Daftar produk, Data & cadangan, Keamanan akun) dan baris Penyimpanan/Keluar; tanggal rilis dihapus dari tulisan versi; logo KonsiKu kecil di footer.
- **2.1.8** (26 Nov 2026): kolom Nilai Rp di riwayat Inventori tidak lagi menempel ke tombol ubah; label tabel Perhitungan persediaan tidak terlipat; catatan rumus di PDF laba rugi pindah ke halaman baru bila tidak muat.
- **2.1.7** (26 Nov 2026): menu Inventori dan Biaya disesuaikan aturan akuntansi persediaan; Laba Rugi memakai format laba kotor dan laba bersih, dengan pilihan basis akrual atau kas.
- **2.1.6** (26 Nov 2026): menu Bahan menjadi Inventori; belanja bahan tidak lagi langsung menjadi biaya, beban dihitung saat bahan dipakai.
- **2.1.5** (25 Nov 2026): semua kotak konfirmasi dan isian bawaan browser (yang judulnya memuat alamat web, mis. "konsiku.vercel.app says") diganti dialog di dalam aplikasi, tanpa alamat web. Kolom PIN tidak lagi bertipe password sehingga Google/Samsung tidak memunculkan kotak "Use saved password?" atau "Save password?"; PIN tetap tampil sebagai titik-titik.
- **2.1.4** (24 Nov 2026): Beranda dirapikan: Titipan terbaru, Analisa produk, Tren harian, Pola hari, Per produk, Per outlet, dan Catatan evaluasi menjadi bagian yang bisa dibuka/ditutup (tombol +/− di tiap judul, "Buka semua"/"Tutup semua"); pilihan tersimpan per perangkat dan awalnya semua tertutup. Titipan terbaru kini memuat semua titipan yang belum lunas (dikelompokkan per outlet, terbaru di atas, titipan yang dibayar sebagian menampilkan sisanya). Hitungan "titipan" di kartu tagihan memakai daftar yang sama.
- **2.1.3** (24 Nov 2026): tombol Tagihan di Beranda hanya menyalin titipan yang belum lunas: titipan yang sudah lunas dan outlet yang seluruhnya lunas tidak ikut disalin; titipan yang dibayar sebagian ditandai "(sisa Rp ...)". Bila semua sudah lunas, tidak ada yang disalin dan muncul pemberitahuan.
- **2.1.2** (24 Nov 2026): ikon 3D di tombol cepat semua halaman: Beranda, Bahan (Belanja, Pakai, Opname, Bahan baru), serta tombol aksi utama di Outlet, Bayar, Biaya, Laporan, dan Lainnya. Tombol hapus, ubah, dan masuk/keluar tetap berikon garis karena belum ada versi 3D-nya.
- **2.1.1** (24 Nov 2026): Beranda: empat tombol aksi cepat (Titipan, Bayar, Belanja, Tagihan) kini berbentuk kartu horizontal 2×2 dengan ikon di kiri; sebelumnya tertumpuk ke bawah karena nama kelas `.qa` terpakai ganda. Tampilan hero dan kartu ringkasan dibuat lebih premium (aksen emas, gradasi lembut).
- **2.1.0** (24 Nov 2026): menu Bahan berbentuk tabel, alur stok disederhanakan.
- **2.0.0** (24 Nov 2026): logo dan ikon KonsiKu baru.
- **1.9.9** (24 Nov 2026): Export PDF dan Kirim ke WA di bawah laporan laba rugi; logo usaha di bagian atas laporan.
- **1.9.8** (24 Nov 2026): laporan laba rugi bulanan di bawah menu Biaya.
- **1.9.7** (24 Nov 2026): kata server/Vercel/Upstash dihapus dari teks aplikasi dan halaman privasi/syarat/hapus akun (disebut generik); data contoh memuat retur; panduan akun uji peninjau Google di `PLAYSTORE.md`; `sw.js` mengikuti versi 1.9.7.
- **1.9.0** (23 Nov 2026): menu Biaya, Laporan berbentuk tabel dengan klaster per pembayaran, hasil akhir di bawah Laporan, info server disembunyikan.
- **1.8.0** (23 Nov 2026): menu Lainnya: Ganti PIN, Simpan ke file (.json), Pulihkan dari file.
- **1.7.0** (23 Nov 2026): halaman utama hanya PIN; pendaftaran pengguna baru lewat layar sambutan 5 langkah (termasuk Buat PIN); data tiap pengguna terpisah di server dan di perangkat; `APP_PIN` tidak lagi wajib (akun lama tetap jalan).
- **1.6.1** (23 Nov 2026): layar pendaftaran awal selalu memakai logo dan nama KonsiKu, tidak lagi memakai logo/nama sisa dari data lama di browser.
- **1.6.0** (23 Nov 2026): pendaftaran pengguna baru. Bila data masih kosong, setelah memasukkan PIN muncul layar sambutan dengan tiga pilihan (atur usaha, coba data contoh, pulihkan dari cadangan) dan 4 langkah isian: identitas usaha, outlet, produk & harga, preferensi. Profil usaha kini memuat pemilik, WhatsApp, kota, dan rekening (rekening ikut di teks tagihan). Daftar produk & harga mengisi otomatis form titipan. Pengguna lama tidak terpengaruh.
- **1.5.1** (23 Nov 2026): bila server masih kosong dan salinan di perangkat hanya berisi data contoh kosong, aplikasi memakai data awal dari server (bukan salinan kosong itu), sehingga data awal langsung tampil setelah memasukkan PIN.
- **1.5.0** (23 Nov 2026): rebranding menjadi KonsiKu. Logo dan tema diganti (tidak lagi daun dan nasi bakar); satu logo pengguna dipakai di semua tampilan termasuk favicon dan ikon layar utama; produk dan harga bawaan di form titipan dikosongkan (nama produk wajib diisi); data awal berupa satu outlet contoh. Nama kunci penyimpanan internal (`rr77:*` di Redis dan `rr77*` di browser) sengaja tidak diubah supaya data pengguna lama tetap terbaca.
- **1.4.1** (23 Nov 2026): perbaikan hasil uji menyeluruh. Dua pengguna yang menyimpan bersamaan kini digabung otomatis (tidak ada lagi yang tertimpa); data diperbarui otomatis dari server tiap 2 menit dan saat aplikasi dibuka kembali; validasi form titipan (jumlah dan harga harus bilangan bulat positif, ada pesan kesalahan); batas angka pada form bahan dan pembayaran; "Hapus semua" kini meminta mengetik HAPUS; server menolak data tidak valid tanpa membuat aplikasi mencoba menyimpan berulang.
- **1.4.0** (20 Nov 2026): menu Bahan baku mengikuti alur persediaan standar (1 Bahan, 2 Masuk, 3 Keluar, 4 Opname); ringkasan mutasi Awal + Masuk - Keluar +/- Opname = Akhir; kartu stok per bahan dengan saldo berjalan; opname stok fisik yang mencatat selisih otomatis (tidak dihitung sebagai belanja).
- **1.3.0** (20 Nov 2026): ikon menu 3D berwarna tanpa kotak latar (rumah, toko, dompet, kotak, dokumen, roda gigi, keranjang); latar warna menu aktif dihapus, diganti garis penanda kecil di atas ikon.
- **1.2.0** (20 Nov 2026): ikon menu 3D berwarna (menu bawah, judul halaman, aksi cepat); tombol + Titipan di header dihapus; logo dan nama usaha di layar PIN sama dengan dashboard (disalin di perangkat); ikon aplikasi (layar utama) disamakan dengan logo daun.
- **1.1.0** (20 Nov 2026): ikon tambah pada tombol Titipan dan Bahan, ikon hapus (tempat sampah) untuk titipan, pembayaran, riwayat bahan, bahan, dan outlet; hapus outlet; nomor versi di Lainnya dan layar PIN; latar logo transparan (putih tepi dibuang saat unggah); ikon masuk dan keluar.
- Nomor versi ada di `APP_V` dalam `index.html`; naikkan setiap kali ada perubahan, dan samakan konstanta `V` di `sw.js` (mis. `konsiku-1.9.7`) agar cache lama di HP pengguna terganti.
