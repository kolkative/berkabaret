import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, ArrowUpRight, Check, Minus, Plus, UserRound } from 'lucide-react';
import type { Product } from '@/api/ecommerce-api';
import { voteMoney } from '@/lib/vote-money';
import { cartLineFromVariant, useCart } from '@/hooks/use-ecommerce-cart';
import { candidatesFor } from '@/data/candidates';
export function VoteDetail({
  product
}: {
  product: Product;
}) {
  const {
    addLine
  } = useCart();
  const [candidate, setCandidate] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();
  const variant = product.variants[0];
  const unit = variant?.sale_price_in_cents ?? variant?.price_in_cents ?? 0;
  const candidateList = candidatesFor(product);
  const customFieldId = product.custom_fields[0]?.id;
  const canAdd = Boolean(product.purchasable && variant && candidate && customFieldId);
  const selectedCandidate = candidateList.find(item => item.name === candidate);
  const addVote = () => {
    if (!variant || !candidate || !customFieldId) return;
    addLine(cartLineFromVariant({
      product,
      variant,
      quantity,
      candidate,
      customFieldId
    }));
    navigate('/cart');
  };
  return <main className="detail-page section-rail">
    <Link className="back-link" to="/#kandidat"><ArrowLeft size={16} /> Semua kategori</Link>
    <div className="detail-layout">
      <div className="candidate-art detail-art art-0">{product.image ? <img src={product.image} alt={product.title} /> : <><span className="art-label">PILIH KANDIDATMU</span><strong className="art-title">{product.title}</strong><span className="art-symbol"><ArrowUpRight /></span></>}<span className="candidate-tag">KATEGORI</span></div>
      <div className="vote-panel">
        <span className="eyebrow">YOU VOTE. YOU DECIDE.</span>
        <h1>{product.title.replace(/^Vote /, '')}</h1>
        <p className="detail-description">Pilih satu kandidat di kategori ini, lalu tentukan jumlah suara. Setiap unit yang dibayar mewakili satu suara untuk kandidat pilihanmu.</p>
        <p className="detail-price">{voteMoney(unit, variant?.currency_info)}<small> / suara</small></p>
        <fieldset className="candidate-field">
          <legend>Pilih kandidat ({candidateList.length} pilihan)</legend>
          <div className="candidate-picker">
            {candidateList.map(profile => <button
              key={profile.name}
              type="button"
              className="candidate-chip"
              aria-pressed={candidate === profile.name}
              onClick={() => setCandidate(profile.name)}
            >
              <span className="candidate-photo">
                {profile.photo
                  ? <img src={profile.photo} alt="" loading="lazy" />
                  : <><UserRound className="candidate-photo-icon" aria-hidden="true" /><span className="candidate-photo-label">FOTO MENYUSUL</span></>}
                {candidate === profile.name && <span className="candidate-selected"><Check size={15} /></span>}
              </span>
              <span className="candidate-chip-copy">
                <span className="candidate-name">{profile.name}</span>
                <span className="candidate-team">{profile.team ?? 'Tim belum dicantumkan'}</span>
                <span className="candidate-description">{profile.description ?? 'Profil singkat akan ditambahkan.'}</span>
              </span>
            </button>)}
          </div>
        </fieldset>
        <section className="vote-controls" aria-label="Atur jumlah suara">
          <div>
            <label className="quantity-label" htmlFor="detail-quantity">Jumlah suara</label>
            <div className="quantity-control"><button aria-label="Kurangi suara" onClick={() => setQuantity(q => Math.max(1, q - 1))}><Minus size={15} /></button><input id="detail-quantity" type="number" min={1} value={quantity} onChange={e => setQuantity(Math.max(1, Math.floor(Number(e.target.value) || 1)))} /><button aria-label="Tambah suara" onClick={() => setQuantity(q => q + 1)}><Plus size={15} /></button></div>
          </div>
          <div className="vote-controls-total"><span>{selectedCandidate ? `Dukungan untuk ${selectedCandidate.name}` : 'Pilih kandidat dulu'}</span><strong>{voteMoney(unit * quantity, variant?.currency_info)}</strong></div>
          <button className="button primary" disabled={!canAdd} onClick={addVote}>{canAdd ? 'Tambahkan dukungan' : 'Pilih kandidat dulu'}<ArrowUpRight size={18} /></button>
        </section>
        <p className="candidate-result">Hasil suara belum dipublikasikan oleh penyelenggara.</p>
        <p className="fine-print">Minimum total checkout Rp15.000. Suara direkap dari pembayaran yang terkonfirmasi, bukan dari keranjang.</p>
      </div>
    </div>
  </main>;
}