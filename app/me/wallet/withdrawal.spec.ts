import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {loadWithdrawalFoundation} from './withdrawal-loader';
import {withdrawalText} from '../../_i18n/withdrawal-i18n';

async function main(){
 const origin='https://api.example.test';
 let calls=0;
 const anonymous=await loadWithdrawalFoundation(undefined,(async()=>{calls+=1;return new Response()}) as typeof fetch,origin);
 assert.equal(anonymous.sessionState,'anonymous');assert.equal(calls,0);

 const requests:Array<{url:string;options?:RequestInit}>=[];
 const initial=await loadWithdrawalFoundation('member-session',(async(input,options)=>{
  const url=String(input);requests.push({url,options});
  if(url.endsWith('/api/v1/account'))return Response.json({banks:[{id:'bank-1',bankCode:'KBANK',accountHolderName:'Authorized Member',accountNumberMasked:'••••••7890',status:'VERIFIED',isPrimary:true}]});
  if(url.endsWith('/wallet-balances'))return Response.json([{type:'COMMISSION',currency:'THB',currentBalance:'875.50'}]);
  if(url.endsWith('/withdrawal-eligibility'))return Response.json({eligible:true,reasons:[],payoutImplemented:false});
  return new Response(null,{status:404});
 }) as typeof fetch,origin);
 assert.equal(initial.sessionState,'authenticated');assert.equal(initial.availableBalance,875.5);assert.equal(initial.bank?.accountNumberMasked,'••••••7890');assert.equal(initial.payoutImplemented,false);assert.deepEqual(initial.history,[]);assert.equal(initial.dataAuthority,'WITHDRAWAL_NOT_IMPLEMENTED');
 assert.equal(requests.length,3);for(const request of requests){assert.equal(request.options?.cache,'no-store');assert.equal(new Headers(request.options?.headers).get('cookie'),'mdg_session=member-session')}

 const noKyc=await loadWithdrawalFoundation('member',(async input=>String(input).endsWith('/api/v1/account')?Response.json({banks:[]}):String(input).endsWith('/wallet-balances')?Response.json([{type:'COMMISSION',currency:'THB',currentBalance:'0.00'}]):Response.json({reasons:['KYC_NOT_VERIFIED','BANK_NOT_VERIFIED','NO_AVAILABLE_COMMISSION'],payoutImplemented:false})) as typeof fetch,origin);
 assert.deepEqual(noKyc.reasons,['KYC_NOT_VERIFIED','BANK_NOT_VERIFIED','NO_AVAILABLE_COMMISSION']);assert.equal(noKyc.availableBalance,0);

 assert.equal(withdrawalText('th','withdrawal.emptyTitle'),'ยังไม่มีประวัติการถอนเงิน');
 assert.equal(withdrawalText('en','withdrawal.receipt'),'Withdrawal Receipt');

 const component=readFileSync(resolve(process.cwd(),'src/app/me/wallet/withdrawal-pages.tsx'),'utf8');
 const loader=readFileSync(resolve(process.cwd(),'src/app/me/wallet/withdrawal-loader.ts'),'utf8');
 const schema=readFileSync(resolve(process.cwd(),'../../packages/database/prisma/schema.prisma'),'utf8');
 const css=readFileSync(resolve(process.cwd(),'src/app/member-dashboard.css'),'utf8');
 for(const marker of ['KYC_NOT_VERIFIED','BANK_NOT_VERIFIED','/me/settings/identity','/me/settings/bank','/me/wallet/withdrawals','withdrawal.emptyTitle','withdrawal.receiptUnavailableTitle'])assert.ok(component.includes(marker),`missing safe withdrawal contract: ${marker}`);
 for(const marker of ['/api/v1/account','wallet-balances','withdrawal-eligibility',"cache:'no-store'",'WITHDRAWAL_NOT_IMPLEMENTED'])assert.ok(loader.includes(marker),`missing server withdrawal foundation: ${marker}`);
 assert.doesNotMatch(component,/fetch\(|useEffect|POST|fee\s*=|netAmount|createWithdrawal/,'client must not create or calculate a withdrawal');
 assert.doesNotMatch(loader,/\/withdrawals|WITHDRAWAL_RESERVED|WITHDRAWAL_PAID/,'generic ledger entries must not be presented as authoritative withdrawal history');
 assert.doesNotMatch(schema,/model\s+Withdrawal\b/,'schema gap remains fail-closed until Owner approves a design and migration');
 assert.match(css,/\.withdrawal-page\{[^}]*width:min\(100%,720px\)/);assert.match(css,/@media\(max-width:430px\)/);assert.doesNotMatch(css,/overflow-x:\s*visible/);
 const routeFiles=['withdraw/page.tsx','withdrawals/page.tsx','withdrawals/[reference]/page.tsx','withdrawals/[reference]/receipt/page.tsx'];
 for(const file of routeFiles){const source=readFileSync(resolve(process.cwd(),'src/app/me/wallet',file),'utf8');assert.match(source,/loadCurrentWithdrawalFoundation/);assert.doesNotMatch(source,/mock|demo|hardcode/i)}
 console.log('Withdrawal safety gate, real read-only data, navigation, empty/detail/receipt and responsive contracts passed');
}
void main();
