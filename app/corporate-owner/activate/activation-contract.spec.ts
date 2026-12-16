import assert from 'node:assert/strict';
import {consumeActivationFragment,submitActivation,activationEndpoint} from './activation-contract';
async function main(){
const token='A'.repeat(43);let cleared='';const history={replaceState:(_data:unknown,_unused:string,url:string)=>{cleared=url}};
assert.equal(consumeActivationFragment({hash:'#token='+token,pathname:'/corporate-owner/activate'},history),token);assert.equal(cleared,'/corporate-owner/activate');
for(const hash of ['','#token=short','#token='+token+'&extra=x','#token='+token+'&token='+token])assert.equal(consumeActivationFragment({hash,pathname:'/corporate-owner/activate'},history),'');
let calls=0;const fetcher:typeof fetch=async(input,init)=>{calls++;assert.equal(input,activationEndpoint);assert.equal(init?.method,'POST');assert.equal(init?.cache,'no-store');assert.equal(init?.credentials,'include');assert.deepEqual(JSON.parse(String(init?.body)),{token,password:'SyntheticPassword123'});return Response.json({activated:true})};
await assert.rejects(()=>submitActivation(fetcher,token,'SyntheticPassword123',false));assert.equal(calls,0);
await assert.rejects(()=>submitActivation(fetcher,'bad','SyntheticPassword123',true));assert.equal(calls,0);
await submitActivation(fetcher,token,'SyntheticPassword123',true);assert.equal(calls,1);
for(const status of [401,403,404,429,500])await assert.rejects(()=>submitActivation(async()=>Response.json({error:'rejected'},{status}),token,'SyntheticPassword123',true));
console.log('PASS activation fragment clearing, malformed-token denial, closed form, POST-only body and server-error denial');

}
void main().catch(error=>{console.error('FAIL activation contract: '+error.name);process.exitCode=1});
