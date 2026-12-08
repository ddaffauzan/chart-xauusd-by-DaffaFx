# DaffaFx Terminal V2 — KLineChart + Neurobro AI

## Isi project
- `index.html` — frontend terminal, KLineChart v9.8.12, timeframe, indikator MA/Volume, panel SMC ringkas, logo DaffaFx dan chat Neurobro.
- `api/market.js` — proxy server-side untuk Twelve Data (historical candles dan quote).
- `api/neurobro.js` — endpoint AI server-side menggunakan OpenAI Responses API. API key tidak pernah ditaruh di browser.
- `package.json` — metadata project.

## Deploy ke Vercel
1. Upload isi folder ini ke repository GitHub.
2. Import repository di Vercel.
3. Buka Project Settings → Environment Variables.
4. Tambahkan:
   - `TWELVEDATA_API_KEY` = API key Twelve Data Anda.
   - `OPENAI_API_KEY` = API key OpenAI Anda.
   - `OPENAI_MODEL` = `gpt-6.2-astra` (opsional; bisa diganti model yang tersedia pada akun API Anda).
5. Redeploy project setelah menambahkan Environment Variables.

## Catatan data harga
- Starter ini menggunakan Twelve Data untuk XAU/USD. Ketersediaan, interval, batas request, dan keterlambatan bergantung pada paket/provider.
- Quote di header adalah harga indikatif dari endpoint `/price`; karena feed ini tidak memberikan Bid dan Ask terpisah pada endpoint yang dipakai, ASK ditampilkan `--`. Spread tidak direkayasa.
- Update quote dilakukan setiap 15 detik dari browser. Ini polling, bukan tick-by-tick streaming.
- Ini belum merupakan feed Exness MT5. Untuk harga broker Exness yang benar-benar sama dengan terminal MT5, hubungkan bridge MT5/Python milik Anda sebagai backend market feed yang dapat diakses secara aman.
- Jika API key market belum dipasang atau kuota habis, chart tidak mengisi data palsu; status feed akan menampilkan error.

## Logo
Klik kotak `DF` di kiri atas untuk memilih file logo DaffaFx. Logo akan disimpan pada browser yang digunakan.

## AI
Neurobro AI berjalan melalui `/api/neurobro`. Simpan `OPENAI_API_KEY` hanya di Vercel Environment Variables, jangan pernah menaruh secret key di `index.html`.
