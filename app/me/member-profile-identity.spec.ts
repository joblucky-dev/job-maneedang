import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const component=readFileSync(resolve(process.cwd(),'src/app/me/member-dashboard.tsx'),'utf8');
const loader=readFileSync(resolve(process.cwd(),'src/app/me/member-dashboard-loader.ts'),'utf8');
const css=readFileSync(resolve(process.cwd(),'src/app/member-dashboard.css'),'utf8');

assert.match(component,/memberCode=previewMode\?null:initial\?\.memberCode\?\?null/,'member code must come from the protected dashboard payload');
assert.match(component,/memberCode&&<p className="member-code">\{memberCode\}<\/p>/,'the /me profile card must render the persisted member code');
assert.match(component,/data\.rank==='MB'/,'the MB visual treatment must be based on the authoritative tier value');
assert.match(loader,/rank:auth\?\.commerceTier\?\?emptyMemberData\.rank/,'position must come from the authenticated Server response');
assert.match(loader,/activeUntil:auth\?\.activeUntil\?\?null/,'activation state must come from the authenticated Server response');
assert.doesNotMatch(loader,/rank:auth\?\.commerceTier\?\?'MB'/,'the client must not fabricate MB when the Server omits position');
assert.match(css,/\.member-rank\.is-mb\{color:#667085\}/,'MB must use the approved gray treatment');

console.log('Member code, authoritative position, and MB visual contract tests passed');
