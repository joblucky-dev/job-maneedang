import {previewMode} from '../_preview/demo-data';
import {RealCategories} from '../_marketplace/real-catalog';
import {marketplaceServerGet} from '../_marketplace/marketplace-server';
import type {MarketCategory} from '../_marketplace/marketplace-api';
import {CategoriesPreview} from './categories-preview';

// Both render branches own their approved SubpageHeader; this server boundary only supplies initial data.
export default async function Categories(){
 if(previewMode)return <CategoriesPreview/>;
 const initialData=await marketplaceServerGet<MarketCategory[]>('/categories');
 return <RealCategories initialData={initialData}/>;
}
