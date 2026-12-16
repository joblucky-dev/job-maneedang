import assert from 'node:assert/strict';
import {allowedAdminPage} from './admin-navigation';
assert.equal(allowedAdminPage('owner','/admin/legacy-import',['MERCHANT_OWNER']),true);
for(const access of ['admin','staff','finance','employee','unauthorized'])assert.equal(allowedAdminPage(access,'/admin/legacy-import',[]),false);
assert.equal(allowedAdminPage('importer','/admin/legacy-import',[],true),false);
for(const path of ['/admin/commissions','/admin/wallet','/admin/company-products','/admin/staff'])assert.equal(allowedAdminPage('importer',path,[],true),false);
assert.equal(allowedAdminPage('staff','/admin/company-products',['MERCHANT_STAFF'],true),false);
assert.equal(allowedAdminPage('employee','/admin/company-workspace',['COMPANY_ADMIN']),true);
console.log('PASS import navigation requires Corporate OWNER; delegated product access gives no benefit rights');

for(const path of ['/admin/promotions','/admin/broadcast']){
 assert.equal(allowedAdminPage('owner',path,['MERCHANT_OWNER']),true);
 assert.equal(allowedAdminPage('employee',path,['COMPANY_ADMIN']),true);
 for(const access of ['admin','staff','finance','unauthorized','signed-out','loading','error','importer'])assert.equal(allowedAdminPage(access,path,[],true),false);
 assert.equal(allowedAdminPage('employee',path,[]),false);
}
for(const path of ['/admin/wallet','/admin/commissions'])assert.equal(allowedAdminPage('employee',path,['COMPANY_ADMIN']),false);
console.log('PASS marketing placeholders OWNER/Company Admin only; finance isolation unchanged');

for(const path of ['/admin/promotions','/admin/broadcast']){
 for(const role of ['ADMIN','SUPER_ADMIN'])assert.equal(allowedAdminPage('admin',path,[role]),true);
 for(const role of ['PRODUCT_ADMIN','PARTNER_ADMIN'])assert.equal(allowedAdminPage('admin',path,[role]),false);
}
console.log('PASS platform Admin/Super Admin marketing placeholders; scoped admins remain denied');

for(const path of ['/admin/members','/admin/members/add-days','/admin/members/add-points','/admin/members/add-pv','/admin/members/grant-tier','/admin/members/activate']){
 assert.equal(allowedAdminPage('owner',path,['MERCHANT_OWNER']),true);
 for(const access of ['admin','staff','finance','employee','importer','signed-out'])assert.equal(allowedAdminPage(access,path,['ADMIN','SUPER_ADMIN','MERCHANT_MANAGER','COMPANY_ADMIN'],true),false);
}

// Seller navigation always uses persisted Company assignment capability, never central roles.
for(const access of ['owner','employee','seller-reviewer','admin','staff','unauthorized']){
 for(const path of ['/admin/seller-products','/admin/seller-products/example']){
  assert.equal(allowedAdminPage(access,path,['ADMIN','SUPER_ADMIN','COMPANY_ADMIN']),false);
  assert.equal(allowedAdminPage(access,path,[],false,false,false,true),true);
 }
}
assert.equal(allowedAdminPage('seller-reviewer','/admin/wallet',[],false,false,false,true),false);
console.log('PASS Seller direct URL requires server capability and grants no finance access');
