import { Link } from 'react-router';
import { ArrowUpRight, Check } from 'lucide-react';
import { openCookiePreferences } from '@/lib/cookie-consent';
export function SiteFooter() {
  return <footer className="site-footer"><div><Link className="brand" to="/"><Check />Berkabaret</Link><p>By Kolkative</p></div><div><a href="/#kandidat">Pilih kategori <ArrowUpRight size={14} /></a><a href="/#panduan">Panduan & ketentuan</a><button onClick={openCookiePreferences}>Pengaturan cookie</button></div><small>© 2026 Kabaret of the Year by Kolkative<br />Powered by Singlet Bandung.</small></footer>;
}