import type { Route } from './+types/checkout.success';
import { seo } from '@/lib/seo';
import { CheckoutResult } from '@/components/checkout-result';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Terima kasih — Kabaret of the Year',description:'Checkout dukungan Kabaret of the Year selesai. Status pembayaran mengikuti konfirmasi pesanan penyedia pembayaran.',noindex:true});}
export default function SuccessPage(){return <CheckoutResult success/>;}
