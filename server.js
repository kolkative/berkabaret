import express from 'express';
import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';

const {
  MIDTRANS_SERVER_KEY,
  MIDTRANS_IS_PRODUCTION = 'false',
  BASE_URL = 'http://localhost:3000',
  PORT = 3000,
  PAYMENT_METHODS = 'gopay,shopeepay',
} = process.env;
const PRICE = Number(process.env.PRICE_PER_VOTE || 1000);
const MAX_QTY = Number(process.env.MAX_VOTES_PER_ORDER || 100);

if (!MIDTRANS_SERVER_KEY) throw new Error('MIDTRANS_SERVER_KEY belum diisi di .env');

const SNAP_URL =
  MIDTRANS_IS_PRODUCTION === 'true'
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

const candidates = JSON.parse(fs.readFileSync(new URL('./candidates.json', import.meta.url)));
const db = new Database('votes.db');
db.exec(`CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  candidate_id TEXT NOT NULL,
  qty INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT DEFAULT (datetime('now')),
  paid_at TEXT
)`);

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Daftar peserta + jumlah vote (hanya yang sudah lunas)
app.get('/api/candidates', (_req, res) => {
  const rows = db
    .prepare(`SELECT candidate_id, SUM(qty) AS votes FROM orders WHERE status='paid' GROUP BY candidate_id`)
    .all();
  const map = Object.fromEntries(rows.map((r) => [r.candidate_id, r.votes]));
  res.json({
    price: PRICE,
    maxQty: MAX_QTY,
    candidates: candidates.map((c) => ({ ...c, votes: map[c.id] || 0 })),
  });
});

// Buat order + minta Snap redirect URL ke Midtrans
app.post('/api/checkout', async (req, res) => {
  const { candidateId } = req.body;
  const qty = Number(req.body.qty);
  if (!candidates.some((c) => c.id === candidateId)) return res.status(400).json({ error: 'Peserta tidak ditemukan' });
  if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY)
    return res.status(400).json({ error: `Jumlah vote harus 1–${MAX_QTY}` });

  const orderId = 'VOTE-' + crypto.randomBytes(8).toString('hex');
  const amount = qty * PRICE; // dihitung di server, jangan percaya harga dari browser
  db.prepare(`INSERT INTO orders (id, candidate_id, qty, amount) VALUES (?, ?, ?, ?)`).run(orderId, candidateId, qty, amount);

  try {
    const r = await fetch(SNAP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: 'Basic ' + Buffer.from(MIDTRANS_SERVER_KEY + ':').toString('base64'),
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: amount },
        item_details: [{ id: candidateId, price: PRICE, quantity: qty, name: `Vote ${candidates.find((c) => c.id === candidateId).name}`.slice(0, 50) }],
        enabled_payments: PAYMENT_METHODS.split(',').map((s) => s.trim()).filter(Boolean),
        callbacks: { finish: `${BASE_URL}/?order=${orderId}` },
        expiry: { unit: 'minutes', duration: 30 },
      }),
    });
    const data = await r.json();
    if (!r.ok || !data.redirect_url) throw new Error(JSON.stringify(data));
    res.json({ redirectUrl: data.redirect_url, orderId });
  } catch (e) {
    console.error('Snap error:', e.message);
    db.prepare(`UPDATE orders SET status='failed' WHERE id=?`).run(orderId);
    res.status(502).json({ error: 'Gagal membuat pembayaran, coba lagi' });
  }
});

// Cek status satu order (untuk halaman setelah bayar)
app.get('/api/order/:id', (req, res) => {
  const o = db.prepare(`SELECT id, status, qty, amount FROM orders WHERE id=?`).get(req.params.id);
  o ? res.json(o) : res.sendStatus(404);
});

// Webhook Midtrans: SATU-SATUNYA tempat vote dihitung
app.post('/api/midtrans/notify', (req, res) => {
  const { order_id, status_code, gross_amount, signature_key, transaction_status, fraud_status } = req.body || {};
  if (!order_id || !signature_key) return res.sendStatus(400);

  const expected = crypto.createHash('sha512').update(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY).digest('hex');
  const a = Buffer.from(expected), b = Buffer.from(String(signature_key));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.sendStatus(403);

  const order = db.prepare(`SELECT * FROM orders WHERE id=?`).get(order_id);
  if (!order) return res.sendStatus(404);
  if (Number(gross_amount) !== order.amount) return res.sendStatus(400);

  const paid = transaction_status === 'settlement' || (transaction_status === 'capture' && fraud_status === 'accept');
  if (paid) {
    db.prepare(`UPDATE orders SET status='paid', paid_at=datetime('now') WHERE id=? AND status!='paid'`).run(order_id);
  } else if (['expire', 'cancel', 'deny'].includes(transaction_status)) {
    db.prepare(`UPDATE orders SET status='failed' WHERE id=? AND status='pending'`).run(order_id);
  }
  res.sendStatus(200);
});

app.listen(PORT, () => console.log(`Voting jalan di http://localhost:${PORT}`));
