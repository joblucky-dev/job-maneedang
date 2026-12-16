import {RealThaiGoodsRegion} from '../../_marketplace/real-catalog';
import {marketplaceServerGet} from '../../_marketplace/marketplace-server';
import type {ThaiGoodsPage} from '../../_marketplace/marketplace-api';

export default async function ThaiGoodsRegionPage({params}:{params:Promise<{region:string}>}){const {region}=await params;const path=`/thai-goods/${encodeURIComponent(region)}?limit=48`;const initialData=await marketplaceServerGet<ThaiGoodsPage>(path);return <RealThaiGoodsRegion region={region} initialData={initialData}/>;}
