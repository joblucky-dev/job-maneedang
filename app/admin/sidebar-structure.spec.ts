import assert from 'node:assert/strict';
import {allowedAdminPage} from './admin-navigation';
import {financeEntries,memberEntries,placeholderEntries} from './sidebar-structure';
assert.equal(memberEntries.length,7);
for(const item of memberEntries)assert.equal(allowedAdminPage('owner',item.href,['MERCHANT_OWNER']),true,item.href);
for(const item of financeEntries){
 assert.equal(allowedAdminPage('owner',item.href,['MERCHANT_OWNER']),true);
 for(const [access,roles] of [['employee',['COMPANY_ADMIN']],['admin',['ADMIN']],['admin',['SUPER_ADMIN']],['staff',['MERCHANT_STAFF']],['finance',['COMMISSION_ADMIN']],['signed-out',[]]] as const){
  assert.equal(allowedAdminPage(access,item.href,roles),false,`${access} ${item.href}`);
  assert.equal(allowedAdminPage(access,item.href+'/export',roles),false);
 }
}
assert.equal(new Set(placeholderEntries.map(x=>x.href)).size,placeholderEntries.length);
assert.equal(allowedAdminPage('employee','/admin',['COMPANY_ADMIN']),false);
assert.equal(allowedAdminPage('employee','/admin/company-workspace',['COMPANY_ADMIN']),true);
assert.equal(allowedAdminPage('owner','/admin/company-products',['MERCHANT_OWNER']),true);
console.log('PASS member routes, finance owner-only/direct/export paths, employee isolation');

for(const path of ['/admin/identity','/admin/marketplace','/admin/product-categories','/admin/brands','/admin/partner-shops','/admin/partner-shop-categories','/admin/seller-applications','/admin/media','/admin/pricing'])assert.equal(allowedAdminPage('owner',path,['MERCHANT_OWNER']),true,path);
