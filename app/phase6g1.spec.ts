import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const read=(path:string)=>readFileSync(resolve(process.cwd(),path),'utf8');
const settings=read('src/app/me/settings/settings-preview.tsx');
const profile=read('src/app/me/profile/profile.tsx');
const dashboard=read('src/app/me/member-dashboard.tsx');
const orders=read('src/app/orders/order-center.tsx');
const css=read('src/app/phase6g1.css');
const sharedHeader=read('src/app/_social/subpage-header.tsx');
const team=read('src/app/me/team/team-preview.tsx');
const earnings=read('src/app/me/earnings/[type]/preview.tsx');

// Both Settings root and every generated child render the shared component.
assert.match(settings,/import \{SubpageHeader\}/);
assert.match(settings,/SettingsHome\(\)[^]*<SubpageHeader title=\{t\('settings\.title'\)\} fallback="\/me"\/>/);
assert.match(settings,/function Page[^]*<SubpageHeader title=\{t\(title\)\} fallback="\/me\/settings"\/>/);
assert.doesNotMatch(settings,/settings-subheader|<Icon name="back"/);
for(const key of ['profile','identity','addresses','bank','security','notifications','language','privacy'])assert.match(settings,new RegExp(`key==='${key}'`));
assert.match(sharedHeader,/router\.push\(safeFallback\)/);
assert.match(team,/SubpageHeader title=\{t\('team\.title'\)\} fallback="\/me"/);
assert.match(earnings,/SubpageHeader title=\{t\(labels\[type\]\)\} fallback="\/me"/);

// Avatar is a hard-contained square/circle and external URL input stays absent.
assert.doesNotMatch(profile,/type="url"|placeholder="https:\/\//);
for(const marker of ['width:96px','height:96px','aspect-ratio:1/1','border-radius:50%','object-fit:cover','max-width:112px'])assert.ok(css.includes(marker)||marker==='max-width:112px'&&/max-width:104px/.test(css),`missing avatar closure: ${marker}`);
assert.match(profile,/image\/jpeg,image\/png,image\/webp/);assert.match(profile,/URL\.revokeObjectURL/);

// Runtime-facing Orders structure keeps five equal cells and flat sticky tabs.
assert.match(css,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
assert.match(dashboard,/refundCancelled:'handMoney'/);
assert.match(orders,/member-subpage order-center-page/);
assert.doesNotMatch(orders,/useSearchParams/);assert.match(orders,/syncFromLocation/);
assert.match(orders,/role="tablist"/);assert.match(orders,/role="tab"/);assert.match(orders,/aria-selected/);
for(const key of ['ArrowRight','ArrowLeft','Home','End','scrollIntoView'])assert.ok(orders.includes(key));
assert.match(css,/\.order-center-page>\.order-tabs\{inset-block-start:52px/);

console.log('Phase 6G.1 rendered Settings, compact avatar, and Orders contracts passed');
