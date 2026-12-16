import {RealThaiGoodsIndex} from '../_marketplace/real-catalog';
import {marketplaceServerGet} from '../_marketplace/marketplace-server';
import type {MarketRegion} from '../_marketplace/marketplace-api';

export default async function ThaiGoodsPage(){const initialData=await marketplaceServerGet<MarketRegion[]>('/thai-goods/regions',true);return <RealThaiGoodsIndex initialData={initialData}/>;}
