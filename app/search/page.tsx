import {previewMode} from '../_preview/demo-data';
import {marketplaceQuery,type MarketCategory,type MarketPage} from '../_marketplace/marketplace-api';
import {RealSearch} from '../_marketplace/real-catalog';
import {marketplaceServerGet} from '../_marketplace/marketplace-server';
import {SearchPreview} from './search-preview';

type SearchParams=Promise<Record<string,string|string[]|undefined>>;
const first=(value:string|string[]|undefined)=>Array.isArray(value)?value[0]??'':value??'';

export default async function Search({searchParams}:{searchParams:SearchParams}){
 if(previewMode)return <SearchPreview/>;
 const params=await searchParams;
 const query=first(params.q??params.keyword),category=first(params.category),sort=first(params.sort)||'relevant',brand=first(params.brand);
 const path=`/search?${marketplaceQuery({keyword:query,category,sort,brand,limit:48})}`;
 const [initialData,initialCategories]=await Promise.all([
  marketplaceServerGet<MarketPage>(path),
  marketplaceServerGet<MarketCategory[]>('/categories'),
 ]);
 return <RealSearch initialData={initialData} initialCategories={initialCategories} initialQuery={query} initialCategory={category} initialSort={sort}/>;
}
