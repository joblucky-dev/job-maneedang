import {demoPartnerShops} from '../demo-shops';
import {PartnerShopPageClient} from './partner-shop-page-client';
export function generateStaticParams(){return demoPartnerShops.map(shop=>({slug:shop.slug}))}
export default async function PartnerShopPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <PartnerShopPageClient slug={slug}/>}
