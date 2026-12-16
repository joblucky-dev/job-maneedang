import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import test from 'node:test';

const read=(path:string)=>readFileSync(resolve(process.cwd(),path),'utf8');
const catalog=read('src/app/_marketplace/real-catalog.tsx');
const cart=read('src/app/cart/page.tsx');
const checkout=read('src/app/checkout/page.tsx');
const orders=read('src/app/orders/order-center.tsx');
const wishlist=read('src/app/wishlist/page.tsx');
const css=read('src/app/product-buybar-regression.css');
const nav=read('src/app/_social/navigation-policy.ts');

test('real Product Detail reuses the approved four-action mobile purchase bar',()=>{
  for(const marker of ['product-sticky-bar commerce-four-actions','commerce-icon-action','เพิ่มลงตะกร้า','ซื้อเลย','void add(false)','void add(true)','previewChatHref'])assert.ok(catalog.includes(marker),marker);
  assert.match(css,/\.product-sticky-bar\.commerce-four-actions\{grid-template-columns:48px 48px minmax\(0,1fr\) minmax\(0,1fr\)/);
  assert.match(css,/env\(safe-area-inset-bottom\)/);
});

test('real purchase actions retain the server cart and checkout contracts',()=>{
  assert.match(catalog,/\/api\/v1\/cart\/items/);
  assert.match(catalog,/JSON\.stringify\(\{skuId:sku\.id,quantity\}\)/);
  assert.match(catalog,/router\.push\('\/checkout'\)/);
  assert.doesNotMatch(catalog,/mdg-preview-cart/);
});

test('approved commerce routes remain real-data routes',()=>{
  for(const marker of ['/api/v1/cart','REAL CART','href="/checkout"'])assert.ok(cart.includes(marker),marker);
  for(const marker of ['/api/v1/cart','/api/v1/member/commerce/orders',"paymentMethod:'COD'"])assert.ok(checkout.includes(marker),marker);
  assert.match(orders,/\/api\/v1\/member\/commerce\/orders/);
  assert.doesNotMatch(wishlist,/demo-data|DemoNotice|ProductGrid items=\{products/);
  assert.match(wishlist,/\/api\/v1\/member\/wishlist/);
});

test('the restored wishlist route is treated as nested Buyer Commerce UI',()=>{
  assert.match(nav,/\/\^\\\/wishlist\$\//);
  assert.ok(nav.includes("'/wishlist'"));
  assert.match(wishlist,/SubpageHeader title="รายการโปรด" fallback="\/me"/);
});

test('mobile commerce presentation keeps current price and PV rendering',()=>{
  assert.match(catalog,/money\(price\)/);
  assert.match(catalog,/sku\.pv/);
  assert.match(catalog,/activeDaysPotential/);
  assert.match(catalog,/detail-image/);
});
