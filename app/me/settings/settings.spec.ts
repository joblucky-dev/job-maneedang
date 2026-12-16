import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {settingsText} from '../../_i18n/settings-i18n.js';
import {adminIdentityText} from '../../_i18n/admin-identity-i18n.js';
import {CURRENT_SESSION_LOGOUT_MARKER,clearCurrentSessionLogoutMarker,currentSessionWasLoggedOut,markCurrentSessionLoggedOut,revokeCurrentSession} from '../../_auth/current-session-logout.js';

const component=readFileSync(resolve(process.cwd(),'src/app/me/settings/settings-preview.tsx'),'utf8');
const personal=readFileSync(resolve(process.cwd(),'src/app/me/settings/personal-information.tsx'),'utf8');
const security=readFileSync(resolve(process.cwd(),'src/app/me/settings/security-settings.tsx'),'utf8');
const css=readFileSync(resolve(process.cwd(),'src/app/settings.css'),'utf8');
const schema=readFileSync(resolve(process.cwd(),'../../packages/database/prisma/schema.prisma'),'utf8');
const banks=readFileSync(resolve(process.cwd(),'src/app/me/settings/bank-accounts.tsx'),'utf8');
const addresses=readFileSync(resolve(process.cwd(),'src/app/me/settings/shipping-addresses.tsx'),'utf8');
const managementCss=readFileSync(resolve(process.cwd(),'src/app/member-settings-management.css'),'utf8');
const adminQueue=readFileSync(resolve(process.cwd(),'src/app/admin/identity/review-preview.tsx'),'utf8');
const adminDetail=readFileSync(resolve(process.cwd(),'src/app/admin/identity/[id]/identity-detail.tsx'),'utf8');
const adminController=readFileSync(resolve(process.cwd(),'../api/src/account/account.controller.ts'),'utf8');
const boundary=readFileSync(resolve(process.cwd(),'src/app/_auth/current-session-boundary.tsx'),'utf8');
const layout=readFileSync(resolve(process.cwd(),'src/app/layout.tsx'),'utf8');
const login=readFileSync(resolve(process.cwd(),'src/app/_auth/member-login-form.tsx'),'utf8');

for(const locale of ['th','en'] as const){
 for(const key of ['settings.title','settings.identity','settings.bank','settings.privacy','settings.logout','settings.logoutDialogTitle','settings.logoutDialogDescription','settings.logoutCancel','settings.logoutConfirmAction','settings.loggingOut','settings.logoutError','profile.displayName','profile.email','profile.mobile','profile.birthDate','profile.bio','identity.firstName','identity.lastName','identity.confirmLock','identity.contactAdmin','security.password','security.sessions','security.logoutOthers','security.2fa','security.notAvailable'] as const)assert.ok(settingsText(locale,key));
}
for(const route of ['profile','identity','addresses','bank','security','notifications','language','privacy','help'])assert.match(component,new RegExp(`key==='${route}'`));
assert.match(component,/setLocale\('th'\)/);assert.match(component,/setLocale\('en'\)/);assert.doesNotMatch(component,/\bmemberId\b/);assert.match(schema,/nationalIdLookupHash\s+String\s+@unique/);assert.match(schema,/accountNumberCiphertext/);assert.match(schema,/ConsentRecord/);
assert.match(component,/<PersonalInformation\/>/);assert.match(component,/<SecuritySettings\/>/);assert.match(component,/title="profile\.title" real/);assert.match(component,/title="security\.title" real/);
assert.match(component,/revokeCurrentSession\(\)/);assert.match(component,/markCurrentSessionLoggedOut\(window\.sessionStorage\)/);assert.match(component,/window\.location\.replace\('\/me'\)/);assert.match(component,/logoutInFlight\.current/);assert.match(component,/role="dialog"/);assert.match(component,/aria-modal="true"/);assert.match(component,/settings\.logoutDialogTitle/);assert.match(component,/settings\.logoutCancel/);assert.match(component,/aria-busy=\{logoutState==='loading'\}/);assert.match(component,/settings\.logoutError/);assert.doesNotMatch(component,/window\.confirm/);
assert.match(boundary,/event\.persisted&&currentSessionWasLoggedOut/);assert.match(boundary,/window\.location\.replace\('\/me'\)/);assert.match(layout,/<CurrentSessionBoundary\/>/);assert.match(login,/clearCurrentSessionLogoutMarker\(window\.sessionStorage\)/);assert.match(css,/\.logout-confirm-card[^}]*width:min\(100%,420px\)/);assert.match(css,/\.logout-confirm-card button[^}]*min-height:48px/);
assert.match(personal,/\/api\/v1\/account/);assert.match(personal,/\/api\/v1\/account\/profile/);assert.match(personal,/method:'PATCH'/);assert.match(personal,/\/api\/v1\/account\/identity/);assert.match(personal,/method:'POST'/);assert.match(personal,/cache:'no-store'/);assert.match(personal,/onChange=/);assert.match(personal,/await load\(\)/);for(const field of ['legalFirstName','legalLastName','nationalId','dateOfBirth','mobile','email'])assert.match(personal,new RegExp(`name="${field}"`));assert.match(personal,/summary\.identity\.locked/);assert.match(personal,/nationalIdMasked/);assert.match(personal,/identity\.confirmLock/);assert.match(personal,/identity\.contactAdmin/);assert.doesNotMatch(personal,/1-2345-XXXXX-67-X|memberCode|position|kycStatus|wallet|memberId/);assert.doesNotMatch(personal,/dangerouslySetInnerHTML/);
assert.match(security,/\/api\/v1\/account\/password/);assert.match(security,/\/api\/v1\/account\/sessions/);assert.match(security,/sessions\/revoke-others/);assert.match(security,/window\.confirm/);assert.match(security,/security-disabled-card/);assert.doesNotMatch(security,/\/2fa|otp.*fetch|raw token|refresh token/i);
assert.match(css,/\.security-action-card[^}]*min-height:76px/);assert.match(css,/\.security-action-card[^}]*background:var\(--mdg-red/);assert.match(css,/\.security-action-card b\{color:#fff/);assert.match(css,/\.security-action-card strong\{color:#fff/);assert.match(css,/\.security-disabled-card/);assert.match(css,/@media\(max-width:359px\)/);
assert.match(component,/<ShippingAddresses\/>/);assert.match(component,/<BankAccounts\/>/);assert.doesNotMatch(component,/DEMO Bank|เขตตัวอย่าง|10xxx/);
assert.match(banks,/\/api\/v1\/account\/banks/);assert.match(banks,/\/api\/v1\/account\/bank-master/);assert.match(banks,/accountNumberMasked/);assert.doesNotMatch(banks,/accountNumberCiphertext/);assert.match(banks,/method:'POST'/);assert.match(banks,/method:'PATCH'/);assert.doesNotMatch(banks,/BANK MASTER DATA GAP|bank\.masterGapCode|method:'DELETE'/);
assert.match(addresses,/\/api\/v1\/account\/addresses/);assert.match(addresses,/method:editing\?'PUT':'POST'/);assert.match(addresses,/method:'DELETE'/);assert.match(addresses,/\/default/);assert.match(addresses,/addresses\/search/);assert.match(addresses,/cache:'no-store'/);assert.match(addresses,/role="combobox"/);assert.match(addresses,/address\.changeArea/);assert.match(addresses,/address\.noResults/);assert.match(addresses,/chooseArea/);assert.doesNotMatch(addresses,/memberId/);
assert.match(managementCss,/min-height:44px/);assert.match(managementCss,/@media\(max-width:359px\)/);assert.match(managementCss,/overflow-wrap:anywhere/);
for(const locale of ['th','en'] as const)for(const key of ['title','correction','correctionReason','confirm','verifiedBlocked','history','underReview'] as const)assert.ok(adminIdentityText(locale,key));
assert.match(adminQueue,/\/api\/v1\/admin\/identity\/queue/);assert.match(adminQueue,/cache:'no-store'/);assert.match(adminQueue,/member\.memberCode/);assert.match(adminQueue,/nationalIdMasked/);assert.doesNotMatch(adminQueue,/MDG-DEMO|DEMO Bank|XXXXX-67-X/);
assert.match(adminDetail,/\/api\/v1\/admin\/identity\/kyc\//);assert.match(adminDetail,/\/correction/);assert.match(adminDetail,/expectedUpdatedAt/);assert.match(adminDetail,/step==='confirm'/);assert.match(adminDetail,/changedFields/);assert.match(adminDetail,/verifiedCorrectionBlocked/);assert.match(adminDetail,/nationalIdMasked/);assert.doesNotMatch(adminDetail,/dangerouslySetInnerHTML|nationalIdCiphertext|nationalIdLookupHash/);
assert.match(adminController,/@Controller\('v1\/admin\/identity'\) @Roles\(RoleCode\.ADMIN,RoleCode\.SUPER_ADMIN\)/);assert.match(adminController,/@Patch\('kyc\/:id\/correction'\)/);assert.match(css,/\.admin-kyc-primary[^}]*min-height:44px/);assert.match(css,/@media\(max-width:520px\)/);

const storageValues=new Map<string,string>();
const storage={getItem:(key:string)=>storageValues.get(key)??null,setItem:(key:string,value:string)=>void storageValues.set(key,value),removeItem:(key:string)=>void storageValues.delete(key)};
markCurrentSessionLoggedOut(storage);
assert.equal(storageValues.get(CURRENT_SESSION_LOGOUT_MARKER),'1');
assert.equal(currentSessionWasLoggedOut(storage),true);
clearCurrentSessionLogoutMarker(storage);
assert.equal(currentSessionWasLoggedOut(storage),false);

async function verifyCurrentSessionLogout(){
 let logoutRequests=0;
 await revokeCurrentSession((async(input,options)=>{logoutRequests+=1;assert.equal(input,'/api/auth/logout');assert.deepEqual(options,{method:'POST',credentials:'include',cache:'no-store'});return new Response(null,{status:204})}) as typeof fetch);
 assert.equal(logoutRequests,1);
 await assert.rejects(()=>revokeCurrentSession((async()=>new Response(null,{status:500})) as typeof fetch));
}

verifyCurrentSessionLogout()
 .then(()=>console.log('Member settings personal-information and security contracts passed'))
 .catch((error)=>{console.error(error);process.exitCode=1;});
