# CuacaKu

Aplikasi cuaca untuk Android dan iOS yang dibuat dengan React Native dan Expo. CuacaKu membantu Anda mencari kota, melihat prakiraan cuaca, menyimpan kota favorit, dan memantau kondisi cuaca berdasarkan lokasi saat ini.

Data cuaca dan pencarian lokasi kota menggunakan layanan Open-Meteo. Aplikasi tidak memerlukan API key untuk menjalankan fitur tersebut.

## Tangkapan layar

Beranda menampilkan pencarian kota, akses lokasi, pilihan satuan suhu, dan daftar kota favorit.

![Tangkapan layar beranda CuacaKu](assets/WhatsApp%20Image%202026-12-22%20at%2009.16.19.jpeg)

## Fitur

- **Pencarian kota** — cari kota dan pilih hasilnya dari Open-Meteo Geocoding API.
- **Cuaca berdasarkan lokasi saat ini** — gunakan GPS perangkat setelah memberikan izin lokasi.
- **Kota favorit** — tambahkan atau hapus kota favorit, lihat ringkasannya di beranda, dan perbarui data dengan menarik layar ke bawah.
- **Kota populer** — akses cepat ke Kuningan, Bandung, Jakarta, Yogyakarta, dan Surabaya.
- **Detail cuaca saat ini** — suhu, kondisi cuaca, suhu yang terasa, rentang suhu maksimum/minimum, kelembapan, angin, tekanan udara, jarak pandang, indeks UV, dan peluang hujan.
- **Prakiraan per jam** — jelajahi prakiraan cuaca per jam.
- **Prakiraan harian** — lihat ringkasan prakiraan hingga 7 hari.
- **Satuan Celsius dan Fahrenheit** — ubah satuan dari kontrol suhu atau menu pengaturan.
- **Tema terang dan gelap** — pilih tampilan di menu pengaturan; warna latar juga menyesuaikan kategori cuaca.
- **Penyimpanan lokal** — preferensi, favorit, kota terakhir dilihat, dan cache cuaca disimpan menggunakan AsyncStorage.
- **Dukungan offline** — jika data kota pernah dimuat dan tersimpan, aplikasi dapat menampilkannya ketika permintaan terbaru gagal.
- **Penyegaran manual** — tarik halaman beranda atau detail cuaca ke bawah untuk mencoba mengambil data terbaru.

## Teknologi

- [Expo](https://expo.dev/) SDK `~58.1.4`
- React `19.3.0`
- React Native `0.88.2`
- React Navigation Native Stack
- Expo Location
- Expo Linear Gradient
- React Native Safe Area Context
- AsyncStorage
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) dan [Forecast API](https://open-meteo.com/en/docs)

## Persyaratan

- Node.js dan npm
- Android atau iOS fisik dengan Expo Go yang kompatibel, atau simulator/emulator yang telah disiapkan
- Koneksi internet untuk mencari kota dan mengambil data cuaca
- Izin lokasi saat menggunakan fitur **Lokasi Saya**

## Menjalankan aplikasi

Perintah harus dijalankan dari direktori proyek yang berisi `package.json` (direktori `CuacaApp`), bukan direktori induknya.

```powershell
cd "C:\Users\User\Downloads\ANALITIKA DASAR\RSTUDIO\Cuaca Pemrograman\CuacaApp"
npm install
npm start
```

Alternatifnya, jalankan Expo secara langsung:

```powershell
npx expo start
```

Setelah server Expo berjalan:

1. Buka aplikasi Expo Go di perangkat, lalu pindai QR code yang ditampilkan di terminal.
2. Untuk menggunakan emulator/simulator yang sudah disiapkan, gunakan salah satu perintah:

```powershell
npm run android
npm run ios
npm run web
```

Perintah `ios` membuka target iOS yang tersedia melalui Expo. Pembuatan atau kompilasi aplikasi native iOS memerlukan lingkungan macOS.

### Jika muncul error `package.json` tidak ditemukan

Pastikan terminal berada di folder proyek:

```powershell
Get-Location
Test-Path .\package.json
```

`Test-Path` seharusnya menghasilkan `True`. Jika menghasilkan `False`, masuk dahulu ke folder `CuacaApp`:

```powershell
cd ".\CuacaApp"
npm start
```

## Penggunaan

1. **Cari kota:** masukkan nama kota pada kolom pencarian, tekan **Cari**, lalu pilih kota dari hasil pencarian untuk membuka prakiraan.
2. **Lihat lokasi saat ini:** tekan **Lokasi Saya** dan izinkan akses lokasi ketika diminta.
3. **Simpan favorit:** tekan ikon hati pada kota atau gunakan pilihan kota populer di beranda. Kota favorit akan ditampilkan di beranda.
4. **Lihat detail:** buka kartu kota untuk melihat kondisi sekarang, prakiraan per jam, detail meteorologi, dan prakiraan harian.
5. **Ubah tampilan:** gunakan tombol °C/°F atau buka pengaturan untuk memilih satuan dan tema.
6. **Perbarui data:** tarik layar beranda atau halaman detail cuaca ke bawah.
7. **Hapus cache cuaca:** buka pengaturan dan pilih **Hapus Cache Offline**. Tindakan ini menghapus cache data cuaca, bukan daftar favorit atau preferensi.

## Sumber dan data cuaca

CuacaKu menggunakan layanan Open-Meteo:

- **Geocoding:** `https://geocoding-api.open-meteo.com/v1/search`
- **Prakiraan:** `https://api.open-meteo.com/v1/forecast`

Pencarian kota meminta hingga 10 hasil dan menggunakan Bahasa Indonesia jika data tersedia. Untuk kota yang dipilih, aplikasi meminta data cuaca saat ini, prakiraan per jam, serta prakiraan harian hingga 7 hari. Informasi yang tersedia bergantung pada hasil dan dukungan API untuk lokasi tersebut.

Permintaan jaringan memiliki batas waktu. Jika permintaan gagal, aplikasi menampilkan pesan yang sesuai dan menggunakan data cuaca tersimpan jika tersedia. API memerlukan koneksi internet; tidak ada server backend khusus dalam proyek ini.

## Struktur proyek

```text
CuacaApp/
├── App.js                         # Provider aplikasi dan navigasi layar
├── index.js                       # Titik masuk Expo
├── app.json                       # Konfigurasi aplikasi Expo
├── package.json                  # Dependensi dan skrip npm
├── assets/                        # Ikon, splash screen, dan gambar
├── screens/
│   ├── CariKota.js                # Beranda, pencarian, lokasi, dan favorit
│   └── Cuaca.js                   # Detail cuaca dan prakiraan untuk kota
└── src/
    ├── components/                # Komponen antarmuka yang digunakan ulang
    ├── context/
    │   └── AppContext.js          # Preferensi, favorit, dan cache lokal
    ├── services/
    │   └── weatherApi.js          # Klien Open-Meteo Geocoding dan Forecast
    ├── theme/
    │   └── colors.js              # Palet tema dan gradasi berdasarkan cuaca
    └── utils/
        └── weather.js             # Format suhu, waktu, lokasi, dan kode cuaca
```

## Penyimpanan lokal

Aplikasi menggunakan AsyncStorage pada perangkat untuk menyimpan:

- Satuan suhu dan tema yang dipilih.
- Daftar kota favorit dan kota terakhir dilihat.
- Data prakiraan yang pernah dimuat, untuk membantu menampilkan kondisi terakhir saat offline.

Cache prakiraan lengkap dibatasi hingga 12 entri; entri yang paling lama diperbarui akan dipangkas saat batas tersebut terlampaui. Data ini tersimpan pada perangkat, bukan pada akun atau server.

## Pengembangan

Skrip npm yang tersedia di `package.json`:

| Perintah | Fungsi |
| --- | --- |
| `npm start` | Menjalankan Expo development server |
| `npm run android` | Menjalankan Expo dengan target Android |
| `npm run ios` | Menjalankan Expo dengan target iOS |
| `npm run web` | Menjalankan Expo dengan target web |

Untuk memeriksa kompatibilitas dependensi Expo:

```powershell
npx expo install --check
```

## Repo

Source code proyek tersedia di [GitHub — ZakiAdnanAl-Latif/CuacaApp](https://github.com/ZakiAdnanAl-Latif/CuacaApp).
