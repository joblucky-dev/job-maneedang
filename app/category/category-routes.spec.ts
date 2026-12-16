import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {categoryHref,previewCategories,previewCategoryBySlug,previewCategorySlugs,previewCategoryStaticParams} from '../_preview/category-catalog';
import {products} from '../_preview/demo-data';

const expected=[
 ['สุขภาพ','Health','health'],['สกินแคร์','Skincare','skincare'],['ของใช้ส่วนตัว','Personal Care','personal-care'],
 ['อาหารและเครื่องดื่ม','Food & Beverages','food-beverages'],['ของใช้ในบ้าน','Home & Living','home-living'],
 ['สินค้า OTOP','OTOP Products','otop'],['อุปกรณ์ไอที','IT & Electronics','it-electronics'],
 ['เครื่องใช้ไฟฟ้า','Home Appliances','home-appliances'],['รถยนต์มือสอง','Used Cars','used-cars'],
 ['มอเตอร์ไซค์','Motorcycles','motorcycles'],['จักรยาน','Bicycles','bicycles'],['แฟชั่น','Fashion','fashion'],
 ['รองเท้า','Shoes','shoes'],['กระเป๋า & เครื่องประดับ','Bags & Accessories','bags-accessories'],
 ['แบรนด์เนม','Brandname','brandname'],
] as const;

assert.equal(previewCategories.length,15);
assert.deepEqual(previewCategorySlugs,expected.map(([, ,slug])=>slug));
assert.deepEqual(previewCategoryStaticParams(),expected.map(([, ,slug])=>({slug})));
for(const [nameTh,nameEn,slug] of expected){
 const category=previewCategoryBySlug(slug);
 assert.ok(category,`${nameEn}: canonical category missing`);
 assert.equal(category.nameTh,nameTh);
 assert.equal(category.nameEn,nameEn);
 assert.match(category.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
 assert.equal(categoryHref(category),`/category/${slug}`);
 assert.ok(previewCategoryStaticParams().some(param=>param.slug===slug),`${nameEn}: static route missing`);
 assert.ok(Array.isArray(products.filter(product=>product.categorySlug===slug)),`${nameEn}: page cannot resolve products`);
}
for(const product of products)assert.ok(previewCategoryBySlug(product.categorySlug),`${product.slug}: unknown category slug`);
assert.equal(previewCategoryBySlug('../admin'),undefined);
assert.equal(previewCategoryBySlug('<script>alert(1)</script>'),undefined);

const page=readFileSync(resolve(process.cwd(),'src/app/category/[slug]/page.tsx'),'utf8');
const listing=readFileSync(resolve(process.cwd(),'src/app/categories/page.tsx'),'utf8')+readFileSync(resolve(process.cwd(),'src/app/categories/categories-preview.tsx'),'utf8');
const home=readFileSync(resolve(process.cwd(),'src/app/page.tsx'),'utf8')+readFileSync(resolve(process.cwd(),'src/app/_marketplace/real-catalog.tsx'),'utf8');
const realCatalog=readFileSync(resolve(process.cwd(),'src/app/_marketplace/real-catalog.tsx'),'utf8');
const responsiveCss=readFileSync(resolve(process.cwd(),'src/app/phase6f.css'),'utf8');
assert.match(page,/if\(!category\)notFound\(\)/);
assert.match(page,/generateStaticParams\(\)\{return previewCategoryStaticParams\(\)\}/);
assert.match(page,/className="empty-state"/);
assert.match(realCatalog,/className="shopping-listing-panel"/);
assert.match(realCatalog,/className="mdg-listing-empty"/);
assert.match(realCatalog,/className="qa-data-gap"/);
assert.match(page,/product\.categorySlug===category\.slug/);
assert.match(listing,/href=\{categoryHref\(category\)\}/);
assert.doesNotMatch(listing,/slugify|nameTh\.toLowerCase|encodeURI/);
assert.match(home,/data\?\.categories\.map/);
assert.match(home,/href=\{'\/category\/'\+category\.slug\}/);
assert.doesNotMatch(home,/slug:'all'|`\/category\/\$\{item\.slug\}`/);
assert.match(responsiveCss,/\.category-grid\{[^}]*repeat\(2,minmax\(0,1fr\)\)/);
assert.match(responsiveCss,/@media\(min-width:700px\)\{\.category-grid\{[^}]*repeat\(3,minmax\(0,1fr\)\)/);
assert.match(responsiveCss,/@media\(min-width:1100px\)\{\.category-grid\{[^}]*repeat\(5,minmax\(0,1fr\)\)/);
assert.match(responsiveCss,/\.category-card\{[^}]*min-height:(?:8[6-9]|9\d|[1-9]\d{2,})px/);
console.log('Phase 6J canonical 15-category route contracts passed (15/15)');
