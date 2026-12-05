# Ronggo Warsito Pranoto Utomo (RWPU) — Live Full-Stack SaaS

Aplikasi SaaS **Ronggo Warsito Pranoto Utomo (RWPU)** untuk **Proyek 1: Startup SaaS & Pitching** pada mata kuliah *Business Intelligence*.

* **URL Live Production:** [https://rwpu-mcsg.vercel.app](https://rwpu-mcsg.vercel.app)
* **Repository GitHub Target:** [https://github.com/MrAldo2211/BI-RWPU](https://github.com/MrAldo2211/BI-RWPU)
* **Bot Telegram Live:** [@ronggowarsito_bot](https://t.me/ronggowarsito_bot) (`Ronggo Warsito Pranoto Utomo`)
* **Kode Link Mode Demo:** `RWPU-DEMO` (`/link RWPU-DEMO`)
* **Database & Realtime:** Supabase PostgreSQL (`ap-southeast-1` Singapore)
* **AI Engine:** Google Gemini 3.5 Flash Lite + fallback Gemini Flash Latest (NLP Multi-Transaksi + Vision OCR Struk Asli + Asisten BI)

> **Keterangan Data:** Data awal pada Mode Demo (*Kedai Kopi & Geprek Nusantara*) serta proyeksi keuangan 12 bulan di `docs/proyeksi-keuangan.csv` adalah **data simulasi** untuk keperluan presentasi Proyek Akhir Business Intelligence.

---

## Cara Menjalankan Secara Lokal

1. Masuk ke folder `RWPU`:
   ```powershell
   cd "d:\Kuliah\Semester 5\bi - pak endra\RWPU"
   ```
2. Install dependensi (jika belum):
   ```powershell
   npm install
   ```
3. Jalankan dev server:
   ```powershell
   npm run dev
   ```
   *(Catatan: Untuk menguji serverless API `/api/*` secara lokal bersama frontend, gunakan `npx vercel dev` atau langsung uji di URL live `https://rwpu-mcsg.vercel.app`).*

---

## Cara Menyambungkan Meta WhatsApp Cloud API (Setelah Dapat Key dari Teman Kelompok)

Backend webhook WhatsApp sudah aktif di `https://rwpu-mcsg.vercel.app/api/webhook-whatsapp`. Untuk mengaktifkannya:

1. Buka **Vercel Dashboard → Project `rwpu` → Settings → Environment Variables**, lalu tambahkan/isi:
   * `WHATSAPP_ACCESS_TOKEN` = *(Access Token dari Meta Developers → WhatsApp → API Setup)*
   * `WHATSAPP_PHONE_NUMBER_ID` = *(Phone Number ID dari Meta Developers → WhatsApp → API Setup)*
   * *(Pastikan `WHATSAPP_VERIFY_TOKEN` bernilai `rwpu_verify_2026`)*
2. Lakukan **Redeploy** pada deployment terbaru di Vercel.
3. Di **Meta Developers → WhatsApp → Configuration**, isi:
   * **Callback URL:** `https://rwpu-mcsg.vercel.app/api/webhook-whatsapp`
   * **Verify Token:** `rwpu_verify_2026`
   * Klik **Verify and Save**, lalu **Subscribe** pada field `messages`.

---

## Naskah Demo 4 Menit di Depan Dosen

1. **Landing Page:** Buka `https://rwpu-mcsg.vercel.app` (atau scan QR Code di Slide 1 PPT) → klik **Coba Demo Interaktif (Tanpa Login)**.
2. **Demo Live Telegram dari HP:** Buka `@ronggowarsito_bot` di Telegram HP (pastikan terhubung dengan `/link RWPU-DEMO`), kirim pesan bebas atau foto struk belanja asli → tunjukkan layar proyektor menerima transaksi **secara real-time tanpa refresh**!
3. **Demo Scan Struk & Multi-Transaksi di Web:** Di tab **Chat & Scan Struk AI**, klik uji kalimat gabungan kompleks atau unggah foto struk belanja asli.
4. **Simulasi HPP & Tanya Gemini AI:** Di **Analisis Produk & HPP**, geser slider harga jual menu *Sambal Matah*; di **Insight BI & Stok**, ajukan pertanyaan ke **Asisten BI (Gemini AI)** dan klik **Catat Restock**.
5. **Laporan PDF Siap KUR:** Di **Laporan & KUR**, klik **Unduh PDF** untuk membuktikan laporan laba-rugi formal langsung terunduh.
6. *(Sebelum giliran kelompok lain / ulang gladi bersih)* klik **Reset Data Simulasi** di sidebar kiri bawah.
