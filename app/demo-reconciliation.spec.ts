import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read=(path:string)=>readFileSync(new URL(path,import.meta.url),'utf8');

test('approved Demo store route accepts real public slugs and keeps the Demo presentation',()=>{
 const route=read('./store/[slug]/page.tsx');const real=read('./store/[slug]/real-store.tsx');const demo=read('./store/[slug]/store-preview.tsx');
 assert.match(route,/dynamicParams=true/);assert.match(route,/previewMode.*RealStore/);assert.match(real,/marketplaceGet<Storefront>/);assert.match(real,/seller-store-profile/);assert.match(real,/RealProductGrid/);assert.match(demo,/seller-store-profile/);
});

test('product detail keeps approved store and purchase actions',()=>{
 const product=read('./_marketplace/real-catalog.tsx');assert.match(product,/t\('viewStore'\)/);assert.match(product,/href=\{storeSlug\?`\/store\/\$\{storeSlug\}`:'\/shops'\}/);assert.match(product,/commerce-four-actions/);assert.match(product,/t\('addToCart'\)/);assert.match(product,/t\('buyNow'\)/);
});

test('real checkout keeps the approved pre-submit structure and remains fail closed',()=>{
 const checkout=read('./checkout/real-checkout-v2.tsx');const summary=checkout.indexOf('สรุปคำสั่งซื้อ');const cta=checkout.indexOf('ยืนยันการสั่งซื้อ');assert.match(checkout,/วิธีรับสินค้า/);assert.match(checkout,/เลือกวิธีการชำระเงิน/);assert.match(checkout,/ชื่อผู้รับ/);assert.match(checkout,/ค้นหาตำบล/);assert.match(checkout,/ระบบจะเติมอำเภอ จังหวัด และรหัสไปรษณีย์อัตโนมัติ/);assert.ok(summary>=0&&cta>summary);assert.match(checkout,/disabled aria-disabled="true"/);
});

test('mobile back navigation and seller shop action remain available',()=>{
 const store=read('./store/[slug]/real-store.tsx');const seller=read('./merchant/seller-management.tsx');assert.match(store,/SubpageHeader/);assert.match(store,/fallback="\/"/);assert.match(seller,/SubpageHeader/);assert.match(seller,/href=\{`\/store\/\$\{shop\.publicSlug\}`\}/);assert.match(seller,/className="button"/);
});
