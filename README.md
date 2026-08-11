# 📱 RWN Absensi - Sistem Presensi & Portal HR Karyawan

Aplikasi **RWN Absensi** adalah aplikasi mobile berbasis **React Native** (dengan TypeScript) yang dirancang sebagai portal mandiri karyawan (Employee Self-Service) untuk PT Rukun Wahana Nusantara. Aplikasi ini mencakup pencatatan kehadiran (presensi), pengajuan izin/cuti, pencatatan lembur, serta akses dokumen penting karyawan.

---

## ✨ Fitur Utama

Aplikasi ini dilengkapi dengan modul-modul penting untuk operasional harian karyawan:

1. **🔒 Portal Login**: Otentikasi aman untuk masuk ke dashboard karyawan.
2. **📍 Presensi Berbasis Lokasi (Geofencing)**: 
   - Deteksi radius kantor secara real-time melalui peta interaktif berbasis SVG.
   - Pilihan *Check In* (Masuk) & *Check Out* (Keluar) yang aman.
   - Simulasi verifikasi wajah (*Face Recognition*) saat melakukan presensi.
3. **📅 Pengajuan Cuti & Izin**:
   - Formulir pengajuan izin baru (Cuti Tahunan, Izin Sakit, Izin Keperluan, dll.).
   - Pelacakan status pengajuan secara real-time (*Disetujui*, *Menunggu*, *Ditolak*).
4. **💼 Pencatatan Lembur (Overtime)**:
   - Formulir pelaporan lembur kerja dengan detail durasi, tanggal, dan alasan.
   - Riwayat lembur beserta estimasi kompensasi yang diperoleh.
5. **📁 Portal Dokumen**:
   - Unduh dan lihat dokumen administrasi penting seperti Kontrak Kerja, Slip Gaji Bulanan, SK Jabatan, sertifikat training, dan KPI.
   - Fitur pencarian dokumen yang cepat.
6. **📊 Dashboard Informatif**:
   - Log aktivitas terbaru karyawan.
   - Log mingguan status kehadiran (*Present*, *Sick*, *Off*, dll.).

---

## 🛠️ Prasyarat (Prerequisites)

Sebelum memasang aplikasi, pastikan komputer Anda telah memenuhi persyaratan berikut:

- **Node.js**: Versi `>= 22.11.0` (Sangat disarankan menggunakan versi LTS terbaru).
- **Package Manager**: npm (bawaan Node.js) atau Yarn.
- **Android Development**:
  - Android Studio dan Android SDK terinstal.
  - Device Android fisik (dengan USB Debugging aktif) atau Android Virtual Device (AVD / Emulator).
- **iOS Development** (Khusus macOS):
  - Xcode terinstal.
  - CocoaPods terinstal (`sudo gem install cocoapods` atau via Homebrew).
  - Emulator iOS / Simulator Xcode.

---

## ⚙️ Langkah Instalasi

Ikuti langkah-langkah di bawah ini untuk memasang dan menjalankan aplikasi secara lokal:

### 1. Klon Repositori
Klon repositori ini ke dalam direktori lokal Anda:
```bash
git clone https://github.com/theconnectdev/RWN-APPS-ABSENSI.git
cd absensiRwn
```

### 2. Instal Dependensi Node.js
Jalankan perintah berikut untuk mengunduh semua library yang diperlukan:
```bash
npm install
# atau menggunakan yarn
yarn install
```

### 3. Instal Dependensi Native iOS (Khusus macOS)
Jika Anda menggunakan macOS dan ingin menjalankan versi iOS, lakukan instalasi CocoaPods:
```bash
# Instal Ruby Bundler (jika pertama kali)
bundle install

# Jalankan instalasi Pods
bundle exec pod install
```

---

## 🚀 Cara Menjalankan Aplikasi

Pastikan Emulator/Simulator Anda sudah berjalan, atau perangkat fisik Anda telah terhubung.

### Langkah 1: Jalankan Metro Bundler
Jalankan server Metro bundler sebagai jembatan JavaScript React Native:
```bash
npm start
# atau
yarn start
```

### Langkah 2: Jalankan Aplikasi di Android / iOS
Buka terminal baru di direktori root proyek Anda, lalu jalankan perintah sesuai platform yang diinginkan:

#### Untuk Android:
```bash
npm run android
# atau
yarn android
```

#### Untuk iOS:
```bash
npm run ios
# atau
yarn ios
```

---

## 📂 Struktur Folder Proyek

Berikut penjelasan singkat mengenai struktur direktori proyek ini:

```text
absensiRwn/
├── __tests__/            # Folder untuk pengujian unit (Jest)
├── android/              # Pengaturan proyek native Android
├── ios/                  # Pengaturan proyek native iOS
├── assets/               # Aset gambar, ikon, dan resource media
├── App.tsx               # Entry point utama & Alur logika aplikasi
├── app.json              # Konfigurasi nama aplikasi React Native
├── package.json          # Daftar dependensi dan script npm
├── tsconfig.json         # Konfigurasi TypeScript
└── .gitignore            # File yang diabaikan oleh Git (termasuk build output & *.apk)
```

---

## 🧑‍💻 Pengembang
Dikembangkan untuk kebutuhan internal **PT Rukun Wahana Nusantara**.
