import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadSellerCenter,parseSellerCenter} from './seller-center-loader';

const origin='https://api.example.test';
const application={id:'application',businessName:'Real Store',businessPhone:'0812345678',businessEmail:null,publicDescription:null,status:'APPROVED',reviewReason:null,partnerId:'partner'};
const shop={id:'partner',publicSlug:'authoritative-store-slug',publicStoreName:'Real Store',businessName:'Real Store',status:'ACTIVE',approvalStatus:'APPROVED',_count:{products:2,orderItems:3}};

async function main(){
 let calls=0;
 const anonymous=await loadSellerCenter(undefined,(async()=>{calls+=1;return new Response()}) as typeof fetch,origin);
 assert.equal(anonymous.sessionState,'anonymous');assert.equal(calls,0);

 let request:RequestInit|undefined;
 const approved=await loadSellerCenter('current-member-session',(async(_input,options)=>{calls+=1;request=options;return Response.json({application,shop,canManage:true,issue:null})}) as typeof fetch,origin);
 assert.equal(calls,1);assert.equal(approved.sessionState,'authenticated');assert.equal(approved.data?.shop?.publicSlug,'authoritative-store-slug');
 assert.equal(request?.cache,'no-store');assert.equal(new Headers(request?.headers).get('cookie'),'mdg_session=current-member-session');

 const noApplication=parseSellerCenter({application:null,shop:null,canManage:false,issue:null});
 assert.deepEqual(noApplication,{application:null,shop:null,canManage:false,issue:null});
 const pending=parseSellerCenter({application:{...application,status:'PENDING_REVIEW',partnerId:null},shop:null,canManage:false,issue:null});
 assert.equal(pending?.application?.status,'PENDING_REVIEW');
 const provisioning=parseSellerCenter({application,shop:null,canManage:false,issue:'STORE_MISSING'});
 assert.equal(provisioning?.issue,'STORE_MISSING');
 assert.equal(parseSellerCenter({application,shop:{...shop,_count:null},canManage:true,issue:null}),null,'malformed management data must fail closed instead of crashing');
 assert.equal(parseSellerCenter({application,shop,canManage:true,issue:'STORE_OWNERSHIP_INVALID'}),null,'management cannot be enabled when an issue exists');

 const page=readFileSync(new URL('./page.tsx',import.meta.url),'utf8');
 const component=readFileSync(new URL('./seller-center.tsx',import.meta.url),'utf8');
 const managementPage=readFileSync(new URL('../../merchant/page.tsx',import.meta.url),'utf8');
 const managementComponent=readFileSync(new URL('../../merchant/seller-management.tsx',import.meta.url),'utf8');
 const managementError=readFileSync(new URL('../../merchant/error.tsx',import.meta.url),'utf8');
 const managementLoading=readFileSync(new URL('../../merchant/loading.tsx',import.meta.url),'utf8');
 assert.match(page,/loadCurrentSellerCenter/);assert.doesNotMatch(page,/useEffect|กำลังโหลด/);
 assert.match(managementPage,/loadCurrentSellerCenter/);assert.doesNotMatch(managementPage,/useEffect|กำลังโหลด/);
 assert.doesNotMatch(component,/useEffect/,'server initial data must not be fetched again on mount');
 assert.match(component,/data\.shop\.publicSlug/,'store link must use the authoritative Store publicSlug');
 assert.doesNotMatch(component,/brandSlug|qa-product-media-brand/);
 assert.match(managementComponent,/shop\.publicSlug/,'management must link to the authoritative public Store identifier');
 assert.doesNotMatch(managementComponent,/brandSlug|qa-product-media-brand|useEffect|fetch\(/,'management must render validated server data without a client-first fetch');
 for(const route of ['/merchant/brands','/merchant/products','/merchant/warehouses','/merchant/orders'])assert.ok(managementComponent.includes(`href="${route}"`),`${route} must retain its existing Seller Center route`);
 for(const kind of ['brand','products','warehouse','orders'])assert.ok(managementComponent.includes(`SellerMenuIcon kind="${kind}"`),`${kind} menu must include its visual icon`);
 for(const key of ['seller.brandsDetail','seller.productsDetail','seller.warehousesDetail','seller.ordersDetail'])assert.ok(managementComponent.includes(`t('${key}')`),`${key} must provide the menu description`);
 assert.match(managementComponent,/seller-menu-arrow/,'each menu keeps a clear arrow action');
 assert.match(managementError,/\breset\b/,'unexpected merchant errors must be recoverable inside the application shell');
 assert.doesNotMatch(managementError,/\.message|\.stack/,'the user-facing error state must not expose exception details');
 assert.match(managementLoading,/role="status"/,'navigation must retain a safe accessible loading state');
}
void main();
