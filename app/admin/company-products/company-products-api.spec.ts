import assert from 'node:assert/strict';
import {afterEach,test} from 'node:test';
import {companyProductPrices,companyProductsRequest} from './company-products-api';
const originalFetch=globalThis.fetch;
afterEach(()=>{globalThis.fetch=originalFetch});
test('non-owner price changes never send the hidden supplier price',()=>{
 const form=new FormData();form.set('memberBasePrice','100.00');form.set('retailPrice','120.00');form.set('requestedPv','20');form.set('supplierPrice','99.00');
 assert.deepEqual(companyProductPrices(form,false),{memberBasePrice:'100.00',retailPrice:'120.00',requestedPv:'20'});
 assert.equal(companyProductPrices(form,true).supplierPrice,'99.00');
});
test('persists changes through the real API with credentials and no cache',async()=>{
 let observed:RequestInit|undefined;
 globalThis.fetch=async(path,options)=>{assert.equal(path,'/api/v1/admin/company-products/test');observed=options;return Response.json({id:'test'});};
 assert.deepEqual(await companyProductsRequest('/api/v1/admin/company-products/test','PATCH',{name:'Changed'}),{id:'test'});
 assert.equal(observed?.credentials,'include');assert.equal(observed?.cache,'no-store');assert.equal(observed?.method,'PATCH');assert.equal(observed?.body,JSON.stringify({name:'Changed'}));
});
test('uploads multipart images without overriding the browser boundary',async()=>{
 const body=new FormData();body.set('file',new Blob(['test'],{type:'image/png'}),'test.png');
 globalThis.fetch=async(_path,options)=>{assert.equal(options?.body,body);assert.equal(options?.headers,undefined);return Response.json([])};
 await companyProductsRequest('/api/v1/merchant/products/test/media','POST',body);
});
test('surfaces denied access and validation errors instead of treating them as saves',async()=>{
 globalThis.fetch=async()=>Response.json({},{status:403});await assert.rejects(()=>companyProductsRequest('/test','PATCH',{}),/ไม่มีสิทธิ์/);
 globalThis.fetch=async()=>Response.json({message:['Bad SKU','Bad price']},{status:400});await assert.rejects(()=>companyProductsRequest('/test','POST',{}),/กรุณาตรวจสอบข้อมูลสินค้าและกรอกช่องที่จำเป็นให้ครบ/);
});
test('requires OWNER-entered prices and never supplies a missing PV value',()=>{
 const form=new FormData();
 assert.throws(()=>companyProductPrices(form,false),/กรุณาระบุราคา/);
 form.set('memberBasePrice','100.00');form.set('retailPrice','120.00');
 assert.deepEqual(companyProductPrices(form,false),{memberBasePrice:'100.00',retailPrice:'120.00'});
 form.set('requestedPv','');assert.equal('requestedPv' in companyProductPrices(form,false),false);
 assert.throws(()=>companyProductPrices(form,true),/กรุณาระบุราคา/);
 form.set('supplierPrice','0');form.set('requestedPv','0');
 assert.equal(companyProductPrices(form,true).supplierPrice,'0');
 assert.equal(companyProductPrices(form,true).requestedPv,'0');
 form.set('retailPrice','NaN');assert.throws(()=>companyProductPrices(form,false));
});
