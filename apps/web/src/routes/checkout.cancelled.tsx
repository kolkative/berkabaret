import type { Route } from './+types/checkout.cancelled';
import { seo } from '@/lib/seo';
import { CheckoutResult } from '@/components/checkout-result';
export function meta({matches,location}:Route.MetaArgs){return seo({matches,location},{title:'Pembayaran dibatalkan — Kabaret of the Year',description:'Pembayaran dibatalkan. Pilihan suara Kabaret of the Year tetap tersimpan untuk melanjutkan checkout kembali.',noindex:true});}
export default function CancelledPage(){return <CheckoutResult success={false}/>;}
