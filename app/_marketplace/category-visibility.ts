import type {MarketCategory,MarketHome,MarketProduct} from './marketplace-api';

// Match the saved upgrade marker, including the legacy Thai label.
export function isUpgradeCategory(category: {nameTh:string;slug?:string}|null|undefined){
 return category?.slug==='position-upgrade'||category?.nameTh?.normalize('NFKC').replace(/\s+/gu,' ').trim()==='อัปเกรดตำแหน่ง'.normalize('NFKC');
}
export function categoryPageItems(items:MarketProduct[],slug?:string){
 return items.filter(product=>!isUpgradeCategory(product.category)&&(!slug||product.category?.slug===slug));
}
export function homeCategoryItems(home:MarketHome):MarketHome{
 return {...home,featured:categoryPageItems(home.featured),newProducts:categoryPageItems(home.newProducts),popular:categoryPageItems(home.popular),feed:categoryPageItems(home.feed)};
}
export function mergeLiveCategories(approved:readonly Omit<MarketCategory,'isFeatured'>[],live:MarketCategory[]):MarketCategory[]{
 const bySlug=new Map(live.map(category=>[category.slug,category]));
 const approvedSlugs=new Set(approved.map(category=>category.slug));
 // Restore the existing navigation entries. Live records override their display metadata.
 const original=approved.map(category=>bySlug.get(category.slug)??{...category,isFeatured:false});
 const added=live.filter(category=>!approvedSlugs.has(category.slug));
 return [...original,...added].filter(category=>!isUpgradeCategory(category))
  .map(category=>({...category,nameEn:category.nameEn??category.nameTh}));
}
export function upgradeSkuCode(skuId:string|undefined,products:MarketProduct[]){
 if(!skuId)return undefined;
 return products.filter(product=>isUpgradeCategory(product.category)).flatMap(product=>product.skus).find(sku=>sku.id===skuId)?.skuCode;
}
