import assert from 'node:assert/strict';
import {test} from 'node:test';
import {categoryPageItems,homeCategoryItems,mergeLiveCategories,upgradeSkuCode} from './category-visibility';
import type {MarketHome,MarketProduct} from './marketplace-api';
const product=(slug:string,nameTh:string)=>({id:slug,category:{slug,nameTh},skus:[]}) as unknown as MarketProduct;
const upgrade={...product('saved-upgrade-slug','อัปเกรดตำแหน่ง'),skus:[{id:'existing-sku',skuCode:'MDG02'}]} as MarketProduct;
const health=product('health','สุขภาพ');
test('all Home product sections exclude upgrade products without changing source data',()=>{
 const home={featured:[upgrade,health],newProducts:[upgrade],popular:[upgrade],feed:[upgrade,health]} as MarketHome;
 const filtered=homeCategoryItems(home);assert.deepEqual(filtered.featured,[health]);assert.deepEqual(filtered.newProducts,[]);assert.deepEqual(filtered.popular,[]);assert.deepEqual(filtered.feed,[health]);assert.equal(home.featured.length,2);
});
test('saved category slug is exact, including unknown/empty results',()=>{
 assert.deepEqual(categoryPageItems([upgrade,health],'health'),[health]);assert.deepEqual(categoryPageItems([upgrade,health],'saved-upgrade-slug'),[]);assert.deepEqual(categoryPageItems([upgrade,health],'other'),[]);assert.deepEqual(categoryPageItems([upgrade,health]),[health]);
});
test('live category labels/counts and new saved categories survive display normalization',()=>{
 const live=[{slug:'health',nameTh:'ชื่อที่บันทึกจริง',nameEn:'Health',iconKey:null,isFeatured:true,_count:{products:3}},{slug:'saved-upgrade-slug',nameTh:'อัปเกรดตำแหน่ง',nameEn:null,iconKey:null,isFeatured:false}];
 const merged=mergeLiveCategories([{slug:'health',nameTh:'สุขภาพ',nameEn:'Health',iconKey:null}],live as never);assert.equal(merged.length,1);assert.equal(merged[0].nameTh,'ชื่อที่บันทึกจริง');assert.equal(merged[0]._count?.products,3);
});
test('MC SKU label comes only from actual mapped SKU; no ID or PV fabrication',()=>{
 assert.equal(upgradeSkuCode('existing-sku',[upgrade]),'MDG02');assert.equal(upgradeSkuCode('missing',[upgrade]),undefined);assert.equal(upgradeSkuCode(undefined,[upgrade]),undefined);assert.equal(upgradeSkuCode('existing-sku',[{...health,skus:upgrade.skus}]),undefined);
});
test('original navigation is retained and new live category is appended',()=>{
 const approved=[{slug:'health',nameTh:'สุขภาพ',nameEn:'Health',iconKey:null}];
 const created={slug:'new',nameTh:'หมวดใหม่',nameEn:'New',iconKey:null,isFeatured:false};
 assert.deepEqual(mergeLiveCategories(approved,[created]).map(row=>row.slug),['health','new']);
});
test('the canonical saved upgrade slug remains upgrade-only after label edits',()=>{
 const renamed=product('position-upgrade','ชื่อแสดงใหม่');
 assert.deepEqual(categoryPageItems([renamed,health]),[health]);
 assert.deepEqual(categoryPageItems([renamed,health],'position-upgrade'),[]);
});
