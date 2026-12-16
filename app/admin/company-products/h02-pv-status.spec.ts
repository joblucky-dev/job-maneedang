import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';
import {ProductReviewStatus,productPvIssues,type ReviewProduct} from './product-review-status';
import {displayApprovedPv} from '../../_marketplace/approved-pv';
import {companyProductsRequest} from './company-products-api';
const {JSDOM}=createRequire(`${process.env.WORK3_TEST_ROOT}/package.json`)('jsdom');
const product:ReviewProduct={memberBasePrice:'85',requestedPv:'20',approvalStatus:'UNDER_REVIEW',publicationStatus:'UNPUBLISHED',skus:[{skuCode:'H02',memberBasePrice:'85',requestedPv:'10',pvReadiness:{approvedPv:null,reason:'NO_APPROVED_SKU_PV_RULE',policyVersion:'active-policy'}}]};
test('identifies the product-level 85/20 blocker separately from valid SKU 85/10',()=>{
 assert.deepEqual(productPvIssues(product),['ข้อมูลระดับสินค้า: ราคาสมาชิก 85 บาท / PV ที่เสนอ 20 ไม่ผ่านขั้นต่ำ 5 บาทต่อ PV']);
 assert.deepEqual(productPvIssues({...product,requestedPv:'10'}),[]);
 const html=renderToStaticMarkup(React.createElement(ProductReviewStatus,{product,canReview:false,busy:false,onRevision:()=>{throw Error('must not revise')}}));
 assert.match(html,/ยังไม่มีกฎ PV ของ SKU ที่ผ่านอนุมัติ/);assert.match(html,/รอผู้ตรวจสินค้าที่ได้รับสิทธิ์/);assert.doesNotMatch(html,/<button/);
});
test('requires a reason and sends only the existing revision action, never auto-approves',async()=>{
 const dom=new JSDOM('<div id="root"></div>');Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const root=createRoot(document.getElementById('root')!);const notes:string[]=[];
 try{
  await act(async()=>root.render(React.createElement(ProductReviewStatus,{product,canReview:true,busy:false,onRevision:note=>notes.push(note)})));
  const input=document.querySelector('input')!,button=document.querySelector('button')!;assert.equal(button.disabled,true);
  // Use React's change handler through a genuine DOM input event.
  await act(async()=>{Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype,'value')!.set!.call(input,'แก้ PV ระดับสินค้าเป็น 10');input.dispatchEvent(new dom.window.Event('input',{bubbles:true}));});
  assert.equal(button.disabled,false);
  await act(async()=>button.click());
  assert.deepEqual(notes,['แก้ PV ระดับสินค้าเป็น 10']);
  await act(async()=>root.render(React.createElement(ProductReviewStatus,{product,canReview:true,busy:true,onRevision:note=>notes.push(note)})));
  assert.equal(document.querySelector('button')!.disabled,true);
 }finally{await act(async()=>root.unmount());dom.window.close();}
});
test('card/detail PV uses approved server value; explicit unapproved null never shows stale or requested PV',()=>{
 assert.equal(displayApprovedPv({available:true,approvedPv:10,pv:null}),10);
 assert.equal(displayApprovedPv({available:true,approvedPv:null,pv:20,safetyStatus:'SAFE'}),null);
 assert.equal(displayApprovedPv({available:false,approvedPv:10,pv:10,safetyStatus:'SAFE'}),null);
 assert.equal(displayApprovedPv({pv:10,safetyStatus:'SAFE'}),10,'supports the previous API during rolling deployment');
 assert.equal(displayApprovedPv({pv:20,safetyStatus:'INVALID'}),null);
});
test('review lock and PV validation failures explain the required correction in Thai',async()=>{
 const original=globalThis.fetch;
 try{for(const [message,pattern] of [['Product is locked for review',/ส่งกลับแก้ไข/],['Product SKU is locked for review',/ส่งกลับแก้ไข/],['Product PV must not exceed member price / 5; save as draft and correct PV before approval or publication',/ขั้นต่ำ 5 บาทต่อ PV/]] as const){globalThis.fetch=async()=>Response.json({message},{status:400});await assert.rejects(()=>companyProductsRequest('/test','PATCH',{}),pattern);}}
 finally{globalThis.fetch=original;}
});
