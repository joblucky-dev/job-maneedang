import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {loadTopIncomeRanking,normalizeTopIncomeFilters} from './top-income-loader';

async function main(){
 const origin='https://api.example.test';
 assert.deepEqual(normalizeTopIncomeFilters('previous-month','st'),{period:'previous-month',tier:'ST'});
 assert.deepEqual(normalizeTopIncomeFilters('tampered','owner'),{period:'current-month',tier:'ALL'});

 const noSessionCalls:string[]=[];
 const anonymous=await loadTopIncomeRanking(undefined,undefined,undefined,(async input=>{noSessionCalls.push(String(input));return new Response()}) as typeof fetch,origin);
 assert.equal(anonymous.sessionState,'anonymous');assert.equal(noSessionCalls.length,0);

 const calls:Array<{url:string;options?:RequestInit}>=[];
 const blocked=await loadTopIncomeRanking('member-session','current-month','ALL',(async(input,options)=>{calls.push({url:String(input),options});return Response.json({period:'current-month',tier:'ALL',periodStart:'2026-09-30T17:00:00.000Z',periodEnd:'2026-10-31T17:00:00.000Z',items:[],privacyStatus:'BLOCKED_NO_PROVABLE_CONSENT_POLICY',dataAuthority:'SETTLED_COMMISSION'})}) as typeof fetch,origin);
 assert.equal(blocked.sessionState,'authenticated');assert.equal(blocked.ranking.items.length,0);assert.equal(blocked.ranking.privacyStatus,'BLOCKED_NO_PROVABLE_CONSENT_POLICY');
 assert.equal(calls.length,1);assert.equal(new URL(calls[0]!.url).pathname,'/api/v1/member/commerce/income-ranking');assert.equal(new URL(calls[0]!.url).searchParams.get('period'),'current-month');assert.equal(new URL(calls[0]!.url).searchParams.get('tier'),'ALL');assert.equal(calls[0]!.options?.cache,'no-store');assert.equal(new Headers(calls[0]!.options?.headers).get('cookie'),'mdg_session=member-session');

 const denied=await loadTopIncomeRanking('invalid',undefined,undefined,(async()=>new Response(null,{status:401})) as typeof fetch,origin);assert.equal(denied.sessionState,'anonymous');
 const failed=await loadTopIncomeRanking('member',undefined,undefined,(async()=>new Response(null,{status:500})) as typeof fetch,origin);assert.equal(failed.sessionState,'error');

 const component=readFileSync(resolve(process.cwd(),'src/app/me/top-income/top-income-ranking.tsx'),'utf8');
 const css=readFileSync(resolve(process.cwd(),'src/app/member-dashboard.css'),'utf8');
 for(const marker of ['top-income-podium','podium-rank-${item.rank}','item.rank>=4&&item.rank<=10','ranking.confirmedIncome','BLOCKED_NO_PROVABLE_CONSENT_POLICY','ranking.privacyHint','ranking.items.find'])assert.ok(component.includes(marker),`missing TOP 10 UI contract: ${marker}`);
 assert.doesNotMatch(component,/sort\(|reduce\(|confirmedIncome\s*[+*]/,'client must render server ranking without calculating income or rank');
 assert.doesNotMatch(component,/มณีแดง ใจดี|250,430|189,200|154,700/,'reference members and values must not be hardcoded');
 assert.match(css,/\.member-highlight-grid\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/\.top-income-podium\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(max-width:420px\)/);
 assert.doesNotMatch(css,/overflow-x:\s*visible/);
 console.log('TOP 10 income loader, privacy, empty/error and responsive contracts passed');
}
void main();
