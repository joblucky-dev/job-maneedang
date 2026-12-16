import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {marketplaceText} from './marketplace-i18n.js';

for(const [key,thai,english] of [
 ['memberPrice','ราคาตามสิทธิ์สมาชิก','Member Price'],
 ['days','วัน','days'],
 ['available','พร้อมจำหน่าย','Available'],
 ['cart','ตะกร้าสินค้า','Cart'],
 ['productDetails','รายละเอียดสินค้า','Product Details'],
] as const){assert.equal(marketplaceText('th',key),thai);assert.equal(marketplaceText('en',key),english)}
assert.equal(marketplaceText('en','found',{count:3}),'3 items found');
assert.equal(marketplaceText('th','availableCount',{count:4}),'พร้อมจำหน่าย 4 ชิ้น');

const catalog=readFileSync(resolve(process.cwd(),'src/app/_marketplace/real-catalog.tsx'),'utf8');
const cart=readFileSync(resolve(process.cwd(),'src/app/cart/page.tsx'),'utf8');
for(const source of [catalog,cart])assert.match(source,/marketplaceText/);
for(const staticPhrase of ['ราคาตามสิทธิ์สมาชิก','พร้อมจำหน่าย ${sku.stockAvailable}','รายละเอียดสินค้า</h2>','เพิ่มลงตะกร้า</button>'])assert.doesNotMatch(catalog,new RegExp(staticPhrase.replace(/[${}]/g,'\\$&')),`static UI must use locale dictionary: ${staticPhrase}`);
console.log('Marketplace static UI i18n contract passed');
