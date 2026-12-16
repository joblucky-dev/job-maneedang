import {RealHome} from './_marketplace/real-catalog';
import {marketplaceServerGet} from './_marketplace/marketplace-server';
import type {MarketCategory,MarketHome} from './_marketplace/marketplace-api';

/** Home is always backed by the real Marketplace API, including Preview. */
export default async function Home(){
 const [home,categories]=await Promise.all([
  marketplaceServerGet<MarketHome>('/home'),
  marketplaceServerGet<MarketCategory[]>('/categories').catch(()=>null),
 ]);
 return <RealHome initialData={{...home,categories:categories??home.categories}}/>;
}
