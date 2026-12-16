import {products} from '../../_preview/demo-data';
import {DemoNotice,ProductGrid} from '../../_preview/storefront';
import {CategoryHeader} from './category-header';
import {notFound} from 'next/navigation';
import {previewCategoryBySlug,previewCategoryStaticParams} from '../../_preview/category-catalog';
import {previewMode} from '../../_preview/demo-data';
import {RealCategory} from '../../_marketplace/real-catalog';
import {marketplaceServerGet} from '../../_marketplace/marketplace-server';
import type {MarketCategory,MarketPage} from '../../_marketplace/marketplace-api';
export function generateStaticParams(){return previewCategoryStaticParams()}
export const dynamicParams=true;
export default async function Category({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!previewMode){const [initialCategories,initialPage]=await Promise.all([marketplaceServerGet<MarketCategory[]>('/categories'),marketplaceServerGet<MarketPage>(`/categories/${encodeURIComponent(slug)}/products?limit=48`)]);return <RealCategory slug={slug} initialCategories={initialCategories} initialPage={initialPage}/>;}const category=previewCategoryBySlug(slug);if(!category)notFound();const items=products.filter(product=>product.categorySlug===category.slug);return <><DemoNotice/><main className="market-shell category-detail-page"><CategoryHeader nameTh={category.nameTh} nameEn={category.nameEn}/><span className="eyebrow">DEMO / PREVIEW · {category.slug}</span>{items.length?<ProductGrid items={items}/>:<p className="empty-state">ยังไม่มีสินค้าที่เผยแพร่ในหมวดนี้ · Preview foundation</p>}</main></>}
