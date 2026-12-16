import assert from 'node:assert/strict';
import {adminApiUnavailable,adminRouteUnavailable} from './admin-release-readiness';
import {allowedAdminPage} from './admin-navigation';
import {proxyApi} from '../api/[...path]/proxy';
import {companyAdminRequest} from './company-admin-api';
(async()=>{
for(const path of ['/admin/orders','/admin/staff','/admin/business-positions','/admin/company-employees','/admin/company-workspace','/admin/legacy-import','/admin/wallet/withdrawals','/admin/commissions'])assert(adminRouteUnavailable(path));
for(const path of ['/admin','/admin/company-products','/admin/brands','/admin/product-categories'])assert.equal(adminRouteUnavailable(path),null);
assert.equal(allowedAdminPage('admin','/admin/company-employees',['PRODUCT_ADMIN']),false);assert.equal(allowedAdminPage('admin','/admin/company-workspace',['PRODUCT_ADMIN']),false);assert.equal(allowedAdminPage('employee','/admin/company-workspace',['COMPANY_ADMIN']),true);assert.equal(allowedAdminPage('owner','/admin/company-employees',['MERCHANT_OWNER']),true);
let forwarded=0;const fetcher=(async()=>{forwarded++;return Response.json({})}) as typeof fetch;
for(const path of ['/api/v1/admin/company-operations/orders','/api/v1/admin/company-operations/payments/fixture/verify','/api/v1/admin/withdrawals/export','/api/v1/admin/commissions','/api/v1/admin/company-employees','/api/v1/admin/legacy-members/imports'])for(const method of ['GET','POST','PATCH','DELETE']){assert(adminApiUnavailable(path));const r=await proxyApi(new Request('http://localhost:3147'+path,{method}),path,fetcher,'http://localhost:4107');assert.equal(r.status,503);assert.equal(r.headers.get('set-cookie'),null)}
assert.equal(forwarded,0);await assert.rejects(()=>companyAdminRequest('/api/v1/admin/company-operations/commissions'),/Backend/);assert.equal(forwarded,0);
for(const path of ['/api/auth/corporate-owner/login','/api/auth/me','/api/v1/admin/company-products','/api/v1/merchant/brands','/api/v1/merchant/categories'])assert.equal(adminApiUnavailable(path),null);
console.log('PASS restored route readiness; no unavailable or financial API forwarding; existing login/product paths unaffected');

})().catch(error=>{console.error(error);process.exitCode=1});
