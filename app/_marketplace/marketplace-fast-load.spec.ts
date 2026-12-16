import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const read=(path:string)=>readFileSync(resolve(process.cwd(),'src/app',path),'utf8');
const catalog=read('_marketplace/real-catalog.tsx');
for(const page of ['page.tsx','categories/page.tsx','category/[slug]/page.tsx','thai-goods/page.tsx','thai-goods/[region]/page.tsx','search/page.tsx','product/[slug]/page.tsx','store/[slug]/page.tsx']){
 const source=read(page);
 assert.match(source,/marketplaceServerGet/ ,`${page} must load initial Marketplace data on the server`);
 assert.match(source,/initial(?:Data|Page|Categories)/,`${page} must pass initial data to its interactive client`);
}
assert.match(catalog,/initialPath\.current===path/,'initial data must suppress the duplicate mount request');
assert.match(catalog,/useCatalog<MarketHome>\('\/home',initialData\)/,'Home must hydrate from server data');
assert.match(read('_marketplace/marketplace-server.ts'),/mdg_session/,'server fetch must forward only the MDG session');
assert.match(read('_marketplace/marketplace-server.ts'),/cache:'no-store'/,'member-sensitive responses must not use a shared cache');
console.log('Marketplace initial server render and no-duplicate-fetch contracts passed');
