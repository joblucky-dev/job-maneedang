import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {allowedAdminPage} from '../admin-navigation';
import {ProductRows,OrderRows,ContactRows,ShopRows} from './workspace-tables';
import {workspaceSections,workspaceEndpoint,allowedWorkspaceSection,type WorkspaceProduct,type WorkspaceOrder} from './workspace-policy';
for(const roles of [['COMPANY_ADMIN'],['COMPANY_ADMIN','SUPER_ADMIN'],['COMPANY_ADMIN','MERCHANT_OWNER'],['COMPANY_ADMIN','COMMISSION_ADMIN']]){
 assert.equal(allowedAdminPage('employee','/admin/company-workspace',roles),true);
 for(const path of ['/admin','/admin/orders','/admin/company-products','/admin/commissions','/admin/wallet','/admin/staff','/admin/company-employees','/admin/pricing','/admin/identity','/admin/company-workspace/export','/admin/company-workspace-other'])assert.equal(allowedAdminPage('admin',path,roles),false,path);
}
assert.equal(allowedAdminPage('owner','/admin/company-employees',['MERCHANT_OWNER']),true);
assert.equal(allowedAdminPage('staff','/admin/company-employees',['MERCHANT_MANAGER']),false);
assert.equal(workspaceEndpoint('shipping'),'/api/v1/company-workspace/orders');
for(const forbidden of ['revenue','profit','commission','settlement','payout','banking','reports','finance']){assert.equal(allowedWorkspaceSection(forbidden),false);assert.ok(!JSON.stringify(workspaceSections).includes(forbidden))}
const noop=()=>{};
// Poisoned legacy payloads must not render extra financial/foreign nested fields.
const product={id:'test',name:'Visible product',retailPrice:'120.00',memberBasePrice:'100.00',approvalStatus:'DRAFT',publicationStatus:'UNPUBLISHED',skus:[],supplierPrice:'918273.41',revenue:'FINANCIAL_SENTINEL',payments:[{amount:'818273.42'}]} as WorkspaceProduct;
const order={id:'test',orderNumber:'TEST-ORDER',buyerName:'Visible customer',buyerEmail:'test@example.invalid',fulfillmentStatus:'SHIPPED',deliveryAddress:{addressLine1:'Visible address',bankAccount:'FINANCIAL_SENTINEL'},items:[{id:'item',productName:'Visible product',skuCode:'TEST-SKU',quantity:2,total:'FINANCIAL_SENTINEL'}],total:'818273.42',paymentStatus:'PAID',banking:'FINANCIAL_SENTINEL'} as unknown as WorkspaceOrder;
const html=renderToStaticMarkup(<><ProductRows rows={[product]} onEdit={noop} onAction={noop} onManage={noop}/><OrderRows rows={[order]} onShip={noop}/><ContactRows rows={[{id:'test',buyerName:'Visible customer',buyerEmail:'test@example.invalid'}]}/><ShopRows rows={[{id:'test',nameTh:'Visible shop'}]} onEdit={noop}/></>);
assert.match(html,/Visible product/);assert.match(html,/120.00/);assert.match(html,/100.00/);assert.match(html,/TEST-ORDER/);assert.match(html,/Visible customer/);assert.match(html,/Visible shop/);assert.match(html,/Visible address/);
assert.doesNotMatch(html,/FINANCIAL_SENTINEL|918273|818273|PAID|supplierPrice|revenue|banking/);
console.log('PASS company employee UI: route isolation, sections, sale prices and poisoned-payload financial leakage');
