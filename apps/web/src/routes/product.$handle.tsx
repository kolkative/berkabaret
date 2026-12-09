import type { Route } from './+types/product.$handle';
import { EcommerceApiError, getProductByHandle, toPriceUnits } from '@/api/ecommerce-api';
import { seo } from '@/lib/seo';
import { VoteDetail } from '@/components/vote-detail';
export async function loader({params}:Route.LoaderArgs){try{return {product:await getProductByHandle(params.handle)};}catch(error){if(error instanceof EcommerceApiError&&error.status===404)throw new Response('Kategori tidak ditemukan',{status:404});throw error;}}
export function meta({matches,location,loaderData}:Route.MetaArgs){const p=loaderData?.product;return seo({matches,location},{title:p?.seo.title??'Kategori — Kabaret of the Year',description:p?.seo.description??'Pilih jumlah suara untuk mendukung kategori di Kabaret of the Year.',image:p?.seo.image||'https://images.hostinger.com/a68978be-015a-4f35-b556-6355021d5e95/6ea344d5-1cc4-414b-9eae-3dcc2bed1046.png',noindex:p?.seo.noindex,jsonLd:p?{'@context':'https://schema.org','@type':'Product',name:p.title,description:p.seo.description,offers:{'@type':'Offer',price:toPriceUnits(p.price_in_cents,p.currency_info),priceCurrency:p.currency.toUpperCase()}}:undefined});}
export default function ProductPage({loaderData}:Route.ComponentProps){return <VoteDetail key={loaderData.product.id} product={loaderData.product}/>;}
