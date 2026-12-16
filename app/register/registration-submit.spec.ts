import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createRegistrationSubmission, registrationValidationError, type RegistrationInput, type RegistrationState} from './registration-submit';
import {readNewMemberSuccess,storeNewMemberSuccess} from './registration-success-state';

async function main() {
const valid: RegistrationInput = {
  displayName: 'Preview QA', phone: '0812345678', password: 'PreviewOnly1234',
  sponsorChoice: 'NONE',
};
const history = () => {
  const states: RegistrationState[] = [];
  return {states, update: (state: RegistrationState) => {states.push(state);}};
};
const response = (status: number,body:unknown={member:{memberCode:'MDGTEST1234'}}) => status===201?Response.json(body,{status}):new Response(null, {status});
const transport = (handler: (url: string, init?: RequestInit) => Promise<Response>) => handler as typeof fetch;

assert.equal(registrationValidationError({...valid, password: 'abcdef'}), null);
assert.equal(registrationValidationError({...valid, password: 'ABCDEF'}), null);
assert.equal(registrationValidationError({...valid, password: '123456'}), null);
assert.equal(registrationValidationError({...valid, password: 'x'.repeat(128)}), null);
assert.match(registrationValidationError({...valid, password: 'abcde'}) ?? '', /6–128/);
assert.match(registrationValidationError({...valid, password: 'x'.repeat(129)}) ?? '', /6–128/);
assert.equal(registrationValidationError(valid), null);
assert.equal(registrationValidationError({...valid, phone: '+66812345678'}), null);
assert.equal(registrationValidationError({...valid, email:'qa@example.test'}), null);
assert.match(registrationValidationError({...valid,phone:'0712345678'})??'',/เบอร์/);
assert.match(registrationValidationError({...valid,email:'invalid'})??'',/อีเมล/);

{
  const h = history();
  let requests = 0;
  const submit = createRegistrationSubmission(transport(async () => {requests++; return response(201);}), 'https://api.example.test');
  assert.deepEqual(await submit({...valid, password: 'abcde'}, h.update), {status:'error'});
  assert.deepEqual(h.states, ['submitting', 'error']);
  assert.equal(requests, 0);
}
{
  const h = history();
  const paths: string[] = [];
  const submit = createRegistrationSubmission(transport(async (url, init) => {
    paths.push(url);
    const body = JSON.parse(String(init?.body));
    assert.equal(body.phone, '0812345678');
    assert.equal(body.email, undefined);
    assert.equal(body.sponsorChoice, 'NONE');
    assert.equal(body.sponsorCode, undefined);
    assert.equal(body.role, undefined);
    return response(201);
  }), 'https://api.example.test');
  assert.deepEqual(await submit({...valid, password: 'abcdef'}, h.update), {status:'created',memberCode:'MDGTEST1234'});
  assert.deepEqual(h.states, ['submitting', 'success']);
  assert.deepEqual(paths, ['https://api.example.test/api/auth/register']);
}
{
  const h = history();
  let count = 0;
  const submit = createRegistrationSubmission(transport(async () => {count++; return response(400);}), 'https://api.example.test');
  assert.deepEqual(await submit(valid, h.update), {status:'error'});
  assert.deepEqual(h.states, ['submitting', 'error']);
  assert.equal(count, 1);
  assert.deepEqual(await submit(valid, h.update), {status:'error'});
  assert.equal(count, 2);
}
{
  const h = history();
  const submit = createRegistrationSubmission(transport(async () => {throw new TypeError('network unavailable');}), 'https://api.example.test');
  assert.deepEqual(await submit(valid, h.update), {status:'error'});
  assert.deepEqual(h.states, ['submitting', 'error']);
}
{
  const h = history();
  let complete!: (value: Response) => void;
  let count = 0;
  const submit = createRegistrationSubmission(transport(() => {count++; return new Promise(resolve => {complete = resolve;});}), 'https://api.example.test');
  const first = submit(valid, h.update);
  assert.deepEqual(await submit(valid, h.update), {status:'ignored'});
  assert.equal(count, 1);
  assert.deepEqual(h.states, ['submitting']);
  complete(response(400));
  assert.deepEqual(await first, {status:'error'});
  assert.deepEqual(h.states, ['submitting', 'error']);
}
{
  const h = history();
  let count = 0;
  const submit = createRegistrationSubmission(transport(async () => {count++; return response(201,{});}), 'https://api.example.test');
  assert.deepEqual(await submit(valid, h.update), {status:'error'});
  assert.deepEqual(h.states, ['submitting', 'error']);
  assert.equal(count,1);
}
{
  const values=new Map<string,string>();
  const storage={getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{values.set(key,value)},removeItem:(key:string)=>{values.delete(key)}};
  assert.equal(storeNewMemberSuccess(storage,'mdgtest1234',1000),true);
  assert.deepEqual(readNewMemberSuccess(storage,2000),{memberCode:'MDGTEST1234',createdAt:1000});
  assert.equal(readNewMemberSuccess(storage,1000+24*60*60*1000+1),null);
}
const root=fileURLToPath(new URL('.',import.meta.url));
const form=readFileSync(root+'new-registration-form.tsx','utf8');
const success=readFileSync(root+'registration-success.tsx','utf8');
assert.doesNotMatch(form,/\/api\/auth\/login/);
assert.match(form,/router\.replace\('\/register\/new\/success'\)/);
assert.match(success,/รหัสสมาชิกของคุณ/);
assert.match(success,/คัดลอกรหัสสมาชิก/);
assert.match(success,/href="\/login\?returnTo=%2Fme"/);
assert.doesNotMatch(success,/password|รหัสผ่านที่ตั้ง/);
console.log('New Member registration success, authoritative Member Code, no auto-login, refresh state and double-submit covered');

}
void main().catch(error => { console.error(error); process.exitCode = 1; });
