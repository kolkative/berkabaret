import { Link } from 'react-router';
import { ArrowUpRight, Check, ShoppingBag } from 'lucide-react';
import { useCart } from '@/hooks/use-ecommerce-cart';
export function SiteHeader() {
 const cart = useCart();
 return <header className="site-header"><Link to="/" className="brand"><span className="brand-mark"><Check size={23}/></span>Berkabaret<sup>®</sup></Link><nav aria-label="Navigasi utama"><a href="/#kandidat">Kategori</a><a href="/#cara-voting">Cara voting <ArrowUpRight size={13}/></a></nav><Link to="/cart" className="cart-link"><ShoppingBag size={18}/><span>Keranjang</span><b>{cart.isLoading ? '–' : cart.lines.length}</b></Link></header>;
}
