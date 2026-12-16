import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const read=(path:string)=>readFileSync(resolve(process.cwd(),path),'utf8');
const component=read('src/app/me/team/team-preview.tsx');
const translations=read('src/app/_i18n/member-i18n.ts');
const css=read('src/app/member-dashboard.css');

for(const endpoint of ['/api/v1/member/team/summary','/api/v1/member/team/direct','/api/v1/member/team/unilevel','/api/v1/member/team/binary','/api/v1/member/team/search'])assert.ok(component.includes(endpoint),`missing real network endpoint ${endpoint}`);
for(const tab of ["'direct','unilevel','binary'",'team.direct','team.unilevel','team.binary'])assert.ok(component.includes(tab),`missing approved team navigation ${tab}`);
assert.doesNotMatch(component,/previewMode|DEMO \/ PREVIEW|ทีมซ้าย.*tabs|ทีมขวา.*tabs/);
assert.doesNotMatch(component,/phone|email|nationalId|address|bank|kyc/i);
assert.match(component,/PositionIcon/);
assert.match(component,/weakLeg:null|<b>—<\/b>/);
assert.match(css,/\.network-position\{/);
for(const value of ['MC','MD','ST','SST'])assert.match(css,new RegExp(`network-position-${value.toLowerCase()}`));
assert.match(css,/network-position-st[^}]*background/);assert.match(css,/network-position-sst[^}]*background/);
assert.doesNotMatch(css,/network-position[^}]*glow|network-position[^}]*blur/i);
assert.match(css,/min-height:44px/);assert.match(css,/overflow-x:auto/);
for(const text of ['แนะนำโดยตรง','ผังยูนิเลเวล','ผังไบนารี','ยังไม่มีสมาชิกในสายแนะนำ','ยังไม่มีสมาชิกในโครงสร้างไบนารี','Direct Referrals','Unilevel Tree','Binary Tree','No Members'])assert.ok(translations.includes(text),`missing TH/EN network text ${text}`);
assert.match(component,/role="dialog"/);assert.match(component,/aria-modal="true"/);
console.log('Phase 8 read-only Team UI, privacy, i18n and responsive contracts passed');
