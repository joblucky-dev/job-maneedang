import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {usePagedCatalog} from './catalog-pagination';
import {clearMarketplaceRequestStateForTests,type MarketPage,type MarketProduct} from './marketplace-api';
import {categoryPageItems} from './category-visibility';

// jsdom is a test-only external tool; it is not a Production dependency.
const {JSDOM}=createRequire(`${process.env.WORK3_TEST_ROOT}/package.json`)('jsdom');
const normalize=(path:string,page:MarketPage)=>({...page,items:categoryPageItems(page.items,new URL(path,'https://example.invalid').searchParams.get('category')||undefined)});
const product=(id:string,category='health')=>({id,category:{slug:category,nameTh:category}} as MarketProduct);
const page=(ids:string[],nextCursor:string|null)=>({items:ids.map(id=>product(id)),nextCursor});
const tick=()=>new Promise<void>(resolve=>setTimeout(resolve,0));

test('pagination appends once, retries without loss, resets filters, and excludes upgrades',async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.invalid'});
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const previousFetch=globalThis.fetch;const root=createRoot(document.getElementById('root')!);
 let result!:ReturnType<typeof usePagedCatalog>;let calls:string[]=[];let fail=false;
 let pendingResolve:((response:Response)=>void)|undefined;
 let defer=false;
 function Harness({path}:{path:string}){result=usePagedCatalog(path,page(['a','b'],'b'),normalize);return React.createElement('div',null,result.data?.items.map(row=>row.id).join(','));}
 try{
  clearMarketplaceRequestStateForTests();
  globalThis.fetch=(async(input)=>{
   const url=String(input);calls.push(url);
   if(defer)return new Promise<Response>(resolve=>{pendingResolve=resolve});
   if(fail)return new Response('temporary error',{status:503});
   if(url.includes('category=home'))return Response.json({items:[product('home-1','home')],nextCursor:null});
   return Response.json({items:[product('b'),product('c'),product('upgrade','position-upgrade')],nextCursor:'c'});
  }) as typeof fetch;
  await act(async()=>{root.render(React.createElement(Harness,{path:'/search?category=health&limit=48'}));});
  assert.equal(calls.length,0,'SSR first page is reused');
  await act(async()=>{await Promise.all([result.loadMore(),result.loadMore()]);});
  assert.equal(calls.length,1,'double click sends one request');
  assert.match(calls[0],/category=health&limit=48&cursor=b$/);
  assert.deepEqual(result.data?.items.map(row=>row.id),['a','b','c']);
  fail=true;
  await act(async()=>{await result.loadMore();});
  assert.equal(result.moreError,true);assert.deepEqual(result.data?.items.map(row=>row.id),['a','b','c']);
  fail=false;defer=true;
  await act(async()=>{void result.loadMore();await tick();});
  assert.equal(result.moreLoading,true);
  defer=false;
  await act(async()=>{root.render(React.createElement(Harness,{path:'/search?category=home&limit=48'}));await tick();});
  await act(async()=>{pendingResolve!(Response.json(page(['late-health'],null)));await tick();});
  assert.deepEqual(result.data?.items.map(row=>row.id),['home-1'],'late response cannot cross filter scope');
  assert.equal(result.data?.nextCursor,null);assert.equal(result.moreLoading,false);
  const lastCount=calls.length;await act(async()=>{await result.loadMore();});assert.equal(calls.length,lastCount,'last page does not request again');
 }finally{await act(async()=>root.unmount());globalThis.fetch=previousFetch;clearMarketplaceRequestStateForTests();dom.window.close();}
});

test('unchanged cursor is surfaced as retryable error and keeps current products',async()=>{
 const dom=new JSDOM('<div id="root"></div>');Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const root=createRoot(document.getElementById('root')!),previousFetch=globalThis.fetch;
 let result!:ReturnType<typeof usePagedCatalog>;
 function Harness(){result=usePagedCatalog('/search?limit=48',page(['a'],'a'),normalize);return null;}
 try{
  clearMarketplaceRequestStateForTests();globalThis.fetch=(async()=>Response.json(page(['a'],'a'))) as typeof fetch;
  await act(async()=>root.render(React.createElement(Harness)));
  await act(async()=>{await result.loadMore();});
  assert.equal(result.moreError,true);assert.equal(result.moreLoading,false);assert.deepEqual(result.data?.items.map(row=>row.id),['a']);
 }finally{await act(async()=>root.unmount());globalThis.fetch=previousFetch;clearMarketplaceRequestStateForTests();dom.window.close();}
});
