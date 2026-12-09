import type { Route } from './+types/cart';
import { seo } from '@/lib/seo';
import { VoteCart } from '@/components/vote-cart';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Suara saya — Kabaret of the Year',description:'Atur jumlah dukungan untuk kategori pilihanmu dan lanjutkan ke checkout pembayaran Kabaret of the Year.',noindex:true});}
export default function CartPage(){return <VoteCart/>;}
