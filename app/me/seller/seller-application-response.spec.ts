import assert from 'node:assert/strict';
import {readOptionalSellerApplication,sellerApplicationResponseState} from './seller-application-response';

async function main(){
  assert.equal(sellerApplicationResponseState(200),'ready');
  assert.equal(sellerApplicationResponseState(401),'anonymous');
  assert.equal(sellerApplicationResponseState(403),'error');
  assert.equal(sellerApplicationResponseState(500),'error');
  const empty = new Response(null, {status: 200});
  assert.equal(await readOptionalSellerApplication(empty), null, 'empty successful response means no application');
  assert.equal(await readOptionalSellerApplication(new Response('null', {status: 200})), null);
  assert.deepEqual(await readOptionalSellerApplication(new Response('{"status":"DRAFT"}', {status: 200})), {status: 'DRAFT'});
  await assert.rejects(readOptionalSellerApplication(new Response('failure', {status: 500})));
  await assert.rejects(readOptionalSellerApplication(new Response('invalid JSON', {status: 200})));
}
void main();
