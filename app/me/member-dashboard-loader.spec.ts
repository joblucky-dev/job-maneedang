import assert from 'node:assert/strict';
import {loadMemberDashboard} from './member-dashboard-loader';
import {formatCurrency} from '../_i18n/member-i18n';

const origin='https://api.example.test';
const paths=['/api/auth/me','/api/v1/account','/api/v1/member/commerce/wallet-balances','/api/v1/account/withdrawal-eligibility','/api/v1/member/commerce/orders/summary','/api/v1/member/team/summary','/api/v1/member/commerce/reward-points','/api/v1/member/commerce/income-ranking'];
async function main(){
 const noSessionCalls:string[]=[];
 const anonymous=await loadMemberDashboard(undefined,(async input=>{noSessionCalls.push(String(input));return new Response()}) as typeof fetch,origin);
 assert.equal(anonymous.sessionState,'anonymous');assert.equal(noSessionCalls.length,0);

 let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve});
 const calls:Array<{url:string;options:RequestInit|undefined}>=[];
 const fetcher=(async(input,options)=>{const url=String(input);calls.push({url,options});await gate;
  if(url.endsWith('/api/auth/me'))return Response.json({accountStatus:'ACTIVE',displayName:'Authorized Member',memberCode:'MDG0001',commerceTier:'MB',activeUntil:null});
  if(url.endsWith('/api/v1/account'))return Response.json({profile:{displayName:'Authorized Member'}});
  if(url.endsWith('/wallet-balances'))return Response.json([{type:'PURCHASE',currency:'THB',currentBalance:'25.00'},{type:'COMMISSION',currency:'THB',currentBalance:'0.00',availableBalance:'0.00',pendingBalance:'0.00',totalBalance:'0.00'}]);
  if(url.endsWith('/withdrawal-eligibility'))return Response.json({reasons:['KYC_NOT_VERIFIED'],payoutImplemented:false});
  if(url.endsWith('/orders/summary'))return Response.json({TO_PAY:1,PREPARING:2});
  if(url.endsWith('/reward-points'))return Response.json({balance:null,status:'UNAVAILABLE_NO_AUTHORITATIVE_SOURCE'});
  if(url.includes('/income-ranking'))return Response.json({period:'current-month',tier:'ALL',periodStart:'2026-09-30T17:00:00.000Z',periodEnd:'2026-10-31T17:00:00.000Z',items:[],privacyStatus:'BLOCKED_NO_PROVABLE_CONSENT_POLICY',dataAuthority:'SETTLED_COMMISSION'});
  return Response.json({members:4,direct:2,left:1,right:1});
 }) as typeof fetch;
 const pending=loadMemberDashboard('session-for-current-user',fetcher,origin);
 await Promise.resolve();
 assert.equal(calls.length,8,'auth and independent member requests must start in parallel');
 assert.deepEqual(calls.map(call=>new URL(call.url).pathname),paths);
 assert.ok(calls.every(call=>call.options?.cache==='no-store'));
 assert.ok(calls.every(call=>new Headers(call.options?.headers).get('cookie')==='mdg_session=session-for-current-user'));
 assert.ok(calls.every(call=>!call.url.includes('memberId')),'member identity must come only from the protected session');
 release();const result=await pending;
 assert.equal(result.sessionState,'authenticated');assert.equal(result.accountStatus,'ACTIVE');assert.equal(result.memberCode,'MDG0001');assert.equal(result.data.name,'Authorized Member');assert.equal(result.data.rank,'MB','position must come from the authenticated Server response');assert.equal(result.data.activeUntil,null);assert.equal(result.data.wallets.purchase,25);assert.equal(result.data.wallets.commission,0);assert.match(formatCurrency(result.data.wallets.purchase,'th'),/฿25\.00/);assert.match(formatCurrency(result.data.wallets.commission,'th'),/฿0\.00/);assert.equal(result.data.income.total,0);assert.equal(result.data.income.available,0);assert.equal(result.data.income.pending,0);assert.match(formatCurrency(result.data.income.total,'th'),/฿0\.00/);assert.equal(result.data.income.categories.personal,null,'missing Phase 9 commission category source must stay unavailable');assert.equal(result.orderCounts.toPay,1);assert.equal(result.teamCounts.members,4);assert.equal(result.withdrawal.kyc,'UNVERIFIED');assert.equal(result.rewardPoints.balance,null);assert.equal(result.incomeRanking.privacyStatus,'BLOCKED_NO_PROVABLE_CONSENT_POLICY');

 const denied=await loadMemberDashboard('other-session',(async input=>String(input).endsWith('/api/auth/me')?new Response(null,{status:401}):Response.json({profile:{displayName:'Must Not Leak'}})) as typeof fetch,origin);
 assert.equal(denied.sessionState,'anonymous');assert.equal(denied.data.name,'');

 const pendingLegacy=await loadMemberDashboard('legacy-session',(async input=>String(input).endsWith('/api/auth/me')?Response.json({accountStatus:'PENDING_LEGACY_ACTIVATION',displayName:'Legacy Member',memberCode:'OLD001',legacyActivation:{oldPosition:'MD',requiredPv:'200.00'}}):new Response(null,{status:401})) as typeof fetch,origin);
 assert.equal(pendingLegacy.sessionState,'authenticated');assert.equal(pendingLegacy.accountStatus,'PENDING_LEGACY_ACTIVATION');assert.equal(pendingLegacy.memberCode,'OLD001');assert.deepEqual(pendingLegacy.legacyActivation,{oldPosition:'MD',requiredPv:'200.00'});assert.equal(pendingLegacy.data.name,'Legacy Member');assert.equal(pendingLegacy.data.wallets.purchase,null);

 const walletUnavailable=await loadMemberDashboard('wallet-error',(async input=>{
  const url=String(input);
  if(url.endsWith('/api/auth/me'))return Response.json({accountStatus:'ACTIVE',displayName:'Authorized Member',memberCode:'MDG_TEST',commerceTier:'MB',activeUntil:null});
  if(url.endsWith('/api/v1/account'))return Response.json({profile:{displayName:'Authorized Member'}});
  if(url.endsWith('/wallet-balances'))return new Response(null,{status:503});
  if(url.endsWith('/withdrawal-eligibility'))return Response.json({reasons:['NO_AVAILABLE_COMMISSION'],payoutImplemented:false});
  return new Response(null,{status:503});
 }) as typeof fetch,origin);
 assert.equal(walletUnavailable.data.wallets.purchase,null);
 assert.equal(walletUnavailable.data.wallets.commission,null);
 assert.equal(walletUnavailable.data.income.total,null,'API failure must not be converted to financial zero');
 assert.equal(walletUnavailable.data.income.available,null);
 assert.equal(walletUnavailable.data.income.pending,null);
}
void main();
