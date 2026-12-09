import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { getProducts } from '@/api/ecommerce-api';
import { Hero } from '@/components/home/hero';
import { Candidates } from '@/components/home/candidates';
import { Guide } from '@/components/home/guide';
export function meta({ matches, location }: Route.MetaArgs) {return seo({matches,location},{title:'Kabaret of the Year — Dukung pilihanmu dengan Rp1.000 per suara',description:'Kabaret of the Year: beri suara untuk kategori pilihanmu dengan Rp1.000 per suara. Pilih kategori, atur jumlah suara, dan selesaikan pembayaran melalui checkout terintegrasi.',image:'https://images.hostinger.com/a68978be-015a-4f35-b556-6355021d5e95/6ea344d5-1cc4-414b-9eae-3dcc2bed1046.png',jsonLd:[{'@context':'https://schema.org','@type':'WebSite',name:'Kabaret of the Year'},{'@context':'https://schema.org','@type':'Organization',name:'Kabaret of the Year'}]});}
export async function loader(){return getProducts({exclude_types:'subscription',limit:100,sort_by:'title',order:'ASC'});}
export default function HomePage({loaderData}:Route.ComponentProps){return <main><Hero/><Candidates products={loaderData.products}/><Guide/></main>;}
