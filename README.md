# KOS GEN Z v2 (Next.js + Supabase)
Konsep mengikuti KOSKITA: landing publik, detail kamar, login dengan persetujuan peraturan kost, portal penyewa dan pemilik, foto kamar, grafik, dan tagihan otomatis (Vercel Cron).

## 1. Supabase
1. Buat proyek di supabase.com, buka SQL Editor, tempel seluruh `supabase.sql`, lalu Run (cukup sekali).
2. Authentication > Sign In / Providers > Email: matikan "Confirm email".
3. Authentication > Users > Add user (isi email dan password, centang auto confirm). Ini akun pemilik.
4. Jalankan di SQL Editor (ganti email):
   update public.profiles set role='owner', full_name='Pemilik Kos' where id=(select id from auth.users where email='owner@contoh.com');
5. Project Settings > API Keys: salin Project URL, anon/publishable key, dan service_role key (rahasia, jangan dibagikan).

## 2. Jalankan lokal
1. Salin `.env.example` menjadi `.env.local`, isi keempat nilainya (CRON_SECRET: teks acak panjang apa saja).
2. `npm install` lalu `npm run dev`, buka http://localhost:3000

## 3. Deploy ke Vercel
Push ke GitHub, Import di Vercel, tambahkan keempat environment variable yang sama, lalu Deploy.
Cron di `vercel.json` membuat tagihan setiap tanggal 1 pukul 00.00 UTC. Tes manual:
curl -H "Authorization: Bearer CRON_SECRET_ANDA" https://domain-anda.vercel.app/api/cron/generate-bills

## Pembaruan: pemesanan kamar, Google, lokasi
- Proyek lama: jalankan `supabase-update.sql` sekali di SQL Editor. Proyek baru: cukup `supabase.sql`.
- Ubah data kontak kos (alamat, WhatsApp, Instagram, jam) di `lib/kost.js`.
- Login Google (opsional): buat OAuth Client ID (tipe Web) di Google Cloud Console dengan Authorized redirect URI = alamat callback dari Supabase (tampil di Authentication > Sign In / Providers > Google). Aktifkan Google di Supabase dan tempel Client ID serta Secret. Di Authentication > URL Configuration isi Site URL dan Redirect URLs (http://localhost:3000/** dan alamat Vercel Anda/**).

- Fitur Pengeluaran dan Laporan: jalankan `supabase-update-3.sql` sekali di SQL Editor (instalasi baru cukup `supabase.sql`).
