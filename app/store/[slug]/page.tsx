import {products} from '../../_preview/demo-data';
import {previewMode} from '../../_preview/demo-data';
import {RealStore} from './real-store';
import type {Storefront} from './real-store';
import {StorePreview} from './store-preview';
import {marketplaceServerGet} from '../../_marketplace/marketplace-server';

export function generateStaticParams(){return [...new Set(products.map(product=>product.storeSlug))].map(slug=>({slug}));}
export const dynamicParams=true;
export default async function StorePage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!previewMode){const initialData=await marketplaceServerGet<Storefront>(`/stores/${encodeURIComponent(slug)}?limit=48`).catch(()=>undefined);return <RealStore slug={slug} initialData={initialData}/>;}const items=products.filter(product=>product.storeSlug===slug);return <StorePreview slug={slug} items={items}/>}
