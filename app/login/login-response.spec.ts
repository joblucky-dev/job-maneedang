import assert from 'node:assert/strict';
import {classifyLoginFailure,loginErrorMessage} from './login-response';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

assert.equal(classifyLoginFailure(401),'credentials');
for(const status of [0,400,403,429,500,502,503])
  assert.equal(classifyLoginFailure(status),'service');
assert.match(loginErrorMessage('credentials'),/ตรวจข้อมูล/);
assert.match(loginErrorMessage('service'),/ขัดข้องชั่วคราว/);
const loginPage=readFileSync(resolve(process.cwd(),'src/app/login/page.tsx'),'utf8');
const recoveryPage=readFileSync(resolve(process.cwd(),'src/app/forgot-password/page.tsx'),'utf8');
const sharedLogin=readFileSync(resolve(process.cwd(),'src/app/_auth/member-login-form.tsx'),'utf8');
for(const marker of ['OfficialMdgLogo','BackButton','MemberLoginForm','auth-login-page'])assert.ok(loginPage.includes(marker));
for(const marker of ['memberCode','/forgot-password','/register','safeReturnTo','router.replace(destination)','window.location.replace(destination)'])assert.ok(sharedLogin.includes(marker));
assert.doesNotMatch(sharedLogin,/router\.refresh\(\)/,'login must not race navigation with a refresh of the previous route');
assert.doesNotMatch(sharedLogin,/name="phone"|type="tel"|name="email"|type="email"|body:\s*JSON\.stringify\(\{phone/);
const loginCss=readFileSync(resolve(process.cwd(),'src/app/login-flow.css'),'utf8');
for(const marker of ['.auth-login-page','.member-direct-login-card','min-height:50px','var(--mdg-red)'])assert.ok(loginCss.includes(marker),`missing login mobile UI contract: ${marker}`);
for(const marker of ['memberCode','/api/auth/forgot-password','auth.recoveryNeutral','auth.recoveryUnavailable'])assert.ok(recoveryPage.includes(marker));
assert.doesNotMatch(recoveryPage,/name="email"|name="phone"|type="email"|type="tel"/);
console.log('Login response classification contracts passed');

