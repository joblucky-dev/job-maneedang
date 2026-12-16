import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const source=(path:string)=>readFileSync(resolve(process.cwd(),path),'utf8');
const profile=source('src/app/me/profile/profile.tsx');
const dashboard=source('src/app/me/member-dashboard.tsx');
const loader=source('src/app/me/member-dashboard-loader.ts');
const copy=source('src/app/_i18n/settings-i18n.ts');
const css=source('src/app/member-dashboard.css');

assert.doesNotMatch(profile,/className="profile-summary"/,'the duplicate top profile summary card must stay removed');
assert.equal((profile.match(/<ProfileAvatar /g)??[]).length,1,'Profile Settings must render exactly one profile photo');
assert.doesNotMatch(profile,/<h2>\{name\}<\/h2>/,'Profile Settings must not repeat the member name above the editor');
assert.match(profile,/<ProfileAvatar src=\{image\}/,'the remaining editor photo must preserve authoritative and local-preview sources');
assert.match(profile,/URL\.createObjectURL\(file\)/,'selected photos must use a local blob preview');
assert.match(profile,/URL\.revokeObjectURL/,'local preview URLs must be released');
assert.match(profile,/\/api\/v1\/account\/profile-photo/,'the UI must use the authenticated profile-photo API');
assert.match(profile,/method:'POST'/,'saving must be an explicit mutation');
assert.match(profile,/credentials:'include'/,'the mutation must use the authenticated session');
assert.match(profile,/cache:'no-store'/,'authoritative photo state must not use a public cache');
assert.match(profile,/image\/jpeg,image\/png,image\/webp/,'only approved raster formats are offered');
assert.match(profile,/10\*1024\*1024/,'the existing 10 MB media limit must be enforced before upload');
assert.match(profile,/photoState==='uploading'\|\|photoState==='processing'/,'duplicate saves must be disabled');
assert.doesNotMatch(profile,/removePhoto|ลบรูปโปรไฟล์|Remove Profile Photo/,'Phase 7 must not expose profile-photo deletion');
assert.doesNotMatch(profile,/crop|Crop/,'Phase 7 must not expose crop controls');

assert.match(dashboard,/DashboardAvatar src=\{data\.avatarUrl\}/,'the private member dashboard must use the server photo');
assert.doesNotMatch(dashboard,/member-avatar[^\n]*<button/,'the dashboard avatar must not render the obsolete disabled photo overlay');
assert.match(loader,/avatarUrl:account\?\.profile\?\.avatarUrl\?\?null/,'the dashboard loader must use the account API result');
assert.match(loader,/cache:'no-store'/,'private member account data must remain no-store');

for(const text of ['บันทึกรูปโปรไฟล์','กำลังอัปโหลด','กำลังประมวลผลรูป','อัปเดตรูปโปรไฟล์เรียบร้อยแล้ว','Save Profile Photo','Uploading...','Processing Photo...','Profile photo updated'])assert.ok(copy.includes(text),`missing localized profile-photo copy: ${text}`);
assert.match(css,/\.profile-photo img\{[^}]*object-fit:cover/,'avatar rendering must preserve aspect ratio');
assert.match(css,/\.member-avatar\{[^}]*aspect-ratio:1[^}]*overflow:hidden/,'the dashboard avatar must stay circular and clip its real image');
assert.match(css,/\.profile-photo-actions button\{[^}]*min-height:44px/,'photo actions must meet the mobile touch target');
assert.match(css,/@media\(max-width:359px\)/,'the narrow 320 px layout must have an explicit compact rule');
assert.match(css,/\.member-profile-page>\.subpage-header\+\.profile-edit-card\{margin-top:10px\}/,'the editor must follow the page header with balanced spacing');

console.log('Member profile photo web contract: PASS');
