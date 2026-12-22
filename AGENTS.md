# SOP Editor Remotion

## Aturan Teknis Wajib
- Gunakan TypeScript dan komponen fungsional React sesuai best practices Remotion.
- Simpan semua aset gambar, video, dan audio di dalam folder `public/assets/` dan panggil menggunakan `staticFile('assets/nama-file')`.
- Gunakan `useCurrentFrame()`, `useVideoConfig()`, `interpolate()`, dan `spring()` untuk seluruh animasi agar mulus tanpa flicker atau CSS transition biasa.
- Pastikan setiap komposisi baru atau yang diubah tetap terdaftar dengan benar di `src/Root.tsx`.
- Jangan menginstal package berat tambahan tanpa alasan jelas.

## Alur Kerja 3 Tahap
1. **Audit Aset & Narasi**: Cek aset yang tersedia di `public/assets/`. Jika ada audio/video mentah, susun timing adegan berdasarkan durasi/transkrip.
2. **Konsep & Breakdown**: Sebelum menulis kode penuh, berikan 2–3 opsi konsep visual dan breakdown adegan per detik sesuai narasi.
3. **Implementasi & Visual QA**: Tulis komponen di `src/` lalu pastikan tidak ada teks terpotong, elemen bertabrakan, atau kontras yang buruk.

## Larangan
- Jangan gunakan ikon tempelan generik atau animasi template yang kaku.
- Jangan memotong audio/narasi secara tiba-tiba saat visual berganti.
EOF
