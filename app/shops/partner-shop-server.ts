import 'server-only';
import type {PublicPartnerShop,PublicPartnerShopCategory} from './partner-shop-api';

function apiOrigin(){
 const value=process.env.NEXT_PUBLIC_API_ORIGIN;
 if(!value)throw new Error('API upstream is not configured');
 const url=new URL(value);
 if(url.username||url.password||url.search||url.hash||url.pathname!=='/' || (url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))))throw new Error('Invalid API upstream origin');
 return url.origin;
}
async function publicGet<T>(path:string){const response=await fetch(`${apiOrigin()}/api/v1/partner-shops${path}`,{next:{revalidate:60}});if(!response.ok)throw new Error(`Partner Shop unavailable (${response.status})`);return response.json() as Promise<T>}
export async function initialPartnerShopData(){const [page,categories]=await Promise.all([publicGet<{items:PublicPartnerShop[]}>('?limit=50'),publicGet<PublicPartnerShopCategory[]>('/categories')]);return {shops:page.items,categories}}
