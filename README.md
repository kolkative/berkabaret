# Voting Rp1.000 / vote (Midtrans Snap + QRIS)

## Jalankan lokal
1. `npm install`
2. `cp .env.example .env`, isi `MIDTRANS_SERVER_KEY` (Sandbox)
3. Edit `candidates.json`
4. `npm start` → http://localhost:3000

## Webhook (WAJIB, kalau tidak vote tidak akan pernah masuk)
Midtrans Dashboard → Settings → Payment → Notification URL:
`https://DOMAIN-KAMU/api/midtrans/notify`
Lokal: `cloudflared tunnel --url http://localhost:3000` atau ngrok, lalu pakai URL tunnel-nya
(dan set `BASE_URL` ke URL tunnel yang sama).

## Test
Pakai Midtrans Sandbox Simulator (simulator.sandbox.midtrans.com) untuk bayar QRIS/GoPay palsu.

## Go live
Ganti ke Production server key, `MIDTRANS_IS_PRODUCTION=true`, aktifkan QRIS di dashboard production
(butuh verifikasi bisnis Midtrans), dan deploy di VPS/Railway/Fly (butuh disk persisten untuk `votes.db`).
