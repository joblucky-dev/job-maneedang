import {RealProductDetail} from '../../_marketplace/real-catalog';
import {marketplaceServerGet} from '../../_marketplace/marketplace-server';
import type {MarketProduct} from '../../_marketplace/marketplace-api';

export const dynamicParams=true;

export default async function ProductPage({params}:{params:Promise<{slug:string}>}){
 const {slug:routeSlug}=await params;
 let slug=routeSlug;
 try{slug=decodeURIComponent(routeSlug)}catch{/* Keep literal percent signs in legacy slugs. */}
 const initialData=await marketplaceServerGet<MarketProduct>(`/products/${encodeURIComponent(slug)}`).catch(()=>undefined);
 return <RealProductDetail slug={slug} initialData={initialData}/>;
}
