import assert from 'node:assert/strict';
import {probeMemberSession} from './session-contract';

const origin='https://api.example.test';
const calls:Array<{url:string;options:RequestInit|undefined}>=[];
const fetchStatus=(status:number):typeof fetch=>async(input,options)=>{
  calls.push({url:String(input),options});
  return new Response(null,{status});
};
async function main(){
  assert.equal(await probeMemberSession(fetchStatus(200),origin),'authenticated');
  assert.equal(await probeMemberSession(fetchStatus(401),origin),'anonymous');
  assert.equal(await probeMemberSession(fetchStatus(403),origin),'error');
  assert.equal(await probeMemberSession(fetchStatus(500),origin),'error');
  assert.equal(await probeMemberSession((async()=>{throw new Error('network')}) as typeof fetch,origin),'error');
  assert.equal(calls[0].url,`${origin}/api/auth/me`);
  assert.equal(await probeMemberSession(fetchStatus(401)),'anonymous');
  assert.equal(calls.at(-1)?.url,'/api/auth/me');
  for(const call of calls)assert.deepEqual(call.options,{credentials:'include',cache:'no-store'});
}
void main();
