import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const read=(path:string)=>readFileSync(resolve(process.cwd(),path),'utf8');
const dashboard=read('src/app/me/member-dashboard.tsx');
const phase6g=read('src/app/phase6g.css');
const icons=read('src/app/_social/icons.tsx');
const product=read('src/app/product/[slug]/product-preview.tsx');
const feed=read('src/app/feed/page.tsx');
const socialPreview=read('src/app/_social/social-preview.tsx');
const chrome=read('src/app/_social/app-chrome.tsx');
const global=[read('src/app/social.css'),read('src/app/social-phase6b.css'),read('src/app/marketplace-revision1.css'),read('src/app/product-buybar-regression.css')].join('\n');
const profile=read('src/app/me/profile/profile.tsx');
const navPolicy=read('src/app/_social/navigation-policy.ts');
const categories=read('src/app/categories/page.tsx')+read('src/app/categories/categories-preview.tsx');
const home=read('src/app/_preview/storefront.tsx');
const homePage=read('src/app/page.tsx')+read('src/app/_marketplace/real-catalog.tsx');
const orders=read('src/app/orders/order-center.tsx');
const shops=read('src/app/shops/partner-shops-preview.tsx');
const socialI18n=read('src/app/_i18n/social-i18n.ts');

// Earnings values remain readable for seven-digit balances and icons match policy.
for(const marker of ['grid-template-columns:minmax(0,1fr) minmax(0,1fr)','font-variant-numeric:tabular-nums','white-space:nowrap','text-align:right','clamp('])assert.ok(phase6g.includes(marker),`missing large-number layout: ${marker}`);
assert.match(dashboard,/matching:'groupThree'/);assert.match(dashboard,/unilevel:'unilevelSteps'/);
assert.doesNotMatch(dashboard,/matching:'check'|unilevel:'feed'/);
assert.match(icons,/groupThree:/);assert.match(icons,/unilevelSteps:/);assert.match(icons,/data-steps="5"/);

// Product actions preserve one cart path and synchronously reject repeated taps.
for(const marker of ['actionLock.current','writeCart()','selected','quantity','referralToken','/checkout?intent=buy-now','aria-busy','actionBusy!==null'])assert.ok(product.includes(marker),`missing buy-bar contract: ${marker}`);
assert.match(product,/if\(actionLock\.current\|\|actionBusy\|\|!sku\.stock\)return/);
assert.match(global,/\.product-sticky-bar\{[^}]*env\(safe-area-inset-bottom\)/);

// Preserve runtime-measured Feed sticky stack; Stories and composer stay in flow.
for(const marker of ['ResizeObserver','--app-header-height','CommunityStories','feed-tabs','className="composer"'])assert.ok(feed.includes(marker)||socialPreview.includes(marker)||global.includes(marker)||chrome.includes(marker),`missing feed runtime contract: ${marker}`);
assert.match(global,/\.feed-shell>\.sticky-tabs\{[^}]*position:sticky/);
assert.doesNotMatch(global,/\.community-stories\{[^}]*position:sticky/);
assert.doesNotMatch(global,/\.post-composer\{[^}]*position:sticky/);

// Existing Phase 6F remediations remain intact and follow the shared 10 MB media policy.
assert.doesNotMatch(profile,/type="url"|https:\/\//);assert.match(profile,/type="file"/);assert.match(profile,/image\/jpeg/);assert.match(profile,/10\*1024\*1024/);
for(const route of ["'/categories'","'/product/[slug]'","'/orders'","'/me/profile'","'/chat'","'/friends'","'/notifications'","'/shops/[slug]'"])assert.ok(navPolicy.includes(route),`missing Back policy: ${route}`);
assert.match(categories,/SubpageHeader/);assert.match(categories,/category-grid/);
assert.match(homePage,/PromotionHero/);assert.doesNotMatch(homePage,/Community Stories|DEMO BRANDS/);
assert.match(dashboard,/refundCancelled:'handMoney'/);assert.match(orders,/role="tablist"/);assert.match(orders,/scrollIntoView/);
assert.match(shops,/partnerCategories/);assert.match(socialI18n,/Massage & Spa/);assert.match(chrome,/language-popover/);assert.doesNotMatch(chrome,/bottom-sheet|sheet-backdrop/);

console.log('Phase 6G UX consolidation contracts passed');
