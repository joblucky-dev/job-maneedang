import assert from 'node:assert/strict';
import {allowedAdminPage} from '../admin-navigation';
import {proxyApi} from '../../api/[...path]/proxy';

const web='https://web.test', api='https://api.test';
const path='/api/v1/admin/company-upgrade-packages';
async function main(){
 assert(allowedAdminPage('owner','/admin/upgrade-packages',['MERCHANT_OWNER']));
 for(const [access,roles] of [['admin',['ADMIN']],['admin',['SUPER_ADMIN']],['employee',['COMPANY_ADMIN']],['staff',['MERCHANT_MANAGER']],['finance',['FINANCE_ADMIN']],['unauthorized',['MEMBER']]] as const)assert(!allowedAdminPage(access,'/admin/upgrade-packages',roles));
 assert(!allowedAdminPage('employee','/admin/wallet/withdrawals',['COMPANY_ADMIN']));
 let called=0;
 for(const route of [path,`${path}/11111111-1111-4111-8111-111111111111/revisions`])for(const status of [201,400,401,403,409]){
  const body=JSON.stringify({price:'2760',pv:'500'});
  const fetcher:typeof fetch=async(_input,init)=>{called++;assert.equal(new Headers(init?.headers).get('origin'),api);assert.equal(new Headers(init?.headers).get('cookie'),'mdg_session=fixture');assert.equal(Buffer.from(init?.body as ArrayBuffer).toString(),body);return Response.json({status},{status})};
  const request=new Request(web+route,{method:'POST',headers:{origin:web,host:'web.test',cookie:'mdg_session=fixture; unneeded=drop','content-type':'application/json'},body});
  const response=await proxyApi(request,route,fetcher,api,{upstreamOrigin:api});assert.equal(response.status,status);
 }
 assert.equal(called,10);
 for(const route of [path,`${path}/11111111-1111-4111-8111-111111111111/revisions`]){
  const response=await proxyApi(new Request(web+route,{method:'POST',headers:{origin:'https://evil.test',host:'web.test'},body:'{}'}),route,async()=>{throw Error('must not forward')},api,{upstreamOrigin:api});assert.equal(response.status,400);
 }
 let observed='';
 await proxyApi(new Request(web+'/api/v1/admin/unrelated',{method:'POST',headers:{origin:web,host:'web.test'},body:'{}'}),'/api/v1/admin/unrelated',async(_url,init)=>{observed=new Headers(init?.headers).get('origin')!;return Response.json({})},api,{upstreamOrigin:api});assert.equal(observed,web);
 console.log('Package BFF: 10 status/body/cookie cases, 2 cross-origin denials, unrelated origin unchanged; navigation role boundaries PASS');
}
void main();
