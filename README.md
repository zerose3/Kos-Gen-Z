# KOS GEN Z (Next.js + Supabase)

Sistem informasi pengelolaan kos: halaman login, portal pemilik (kamar, penyewa, pembayaran, pengeluaran, laporan, keluhan, pengumuman) dan portal penyewa (data diri, pembayaran, keluhan, lokasi). Tagihan dibuat otomatis tiap tanggal 1 lewat Vercel Cron.

## 1. Supabase
1. Buat proyek baru di supabase.com. Buka SQL Editor, tempel seluruh isi `supabase.sql`, lalu Run (cukup sekali, di proyek yang masih kosong).
2. Authentication > Sign In / Providers > Email: matikan "Confirm email", lalu Save.
3. Authentication > Users > Add user > Create new user (isi email dan password, centang Auto Confirm User). Ini akun pemilik.
4. Jalankan di SQL Editor (ganti emailnya):
   update public.profiles set role='owner', full_name='Pemilik Kos' where id=(select id from auth.users where email='EMAIL-PEMILIK');
5. Project Settings > API Keys: salin Project URL, publishable/anon key, dan secret/service_role key.

## 2. Jalankan di komputer
1. Salin `.env.example` menjadi `.env.local`, isi keempat nilainya (CRON_SECRET: teks acak panjang apa saja).
2. `npm install` lalu `npm run dev`, buka http://localhost:3000

## 3. Deploy ke Vercel
1. Unggah SELURUH isi folder ini ke GitHub (branch main), sehingga `package.json` berada di akar repositori. Jangan unggah `node_modules`, `.next`, dan `.env.local`.
2. Di Vercel: Add New Project, pilih repositori, biarkan Root Directory kosong.
3. Isi empat Environment Variables yang sama dengan `.env.local`, lalu Deploy.
4. Tes tagihan otomatis: curl -H "Authorization: Bearer CRON_SECRET_ANDA" https://domain-anda.vercel.app/api/cron/generate-bills

## Data kos
Alamat, nomor WhatsApp, dan lokasi peta diubah di `lib/kost.js`.

## Login Google (opsional)
Buat OAuth Client ID (tipe Web) di Google Cloud Console dengan Authorized redirect URI = Callback URL dari Supabase (Authentication > Sign In / Providers > Google). Aktifkan Google di Supabase dan tempel Client ID serta Secret. Di Authentication > URL Configuration isi Site URL dan Redirect URLs (http://localhost:3000/** dan alamat Vercel Anda/**).
