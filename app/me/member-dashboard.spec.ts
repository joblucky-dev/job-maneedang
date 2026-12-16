import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {formatCurrency,formatMemberDate,resolveLocale,translate,type TranslationKey} from '../_i18n/member-i18n.js';
import {calculateActiveState,incomeCategories,memberOrderBucket,orderStatusItems,rankCandidatePolicies,resolveWithdrawalState} from './member-dashboard-model.js';

const now=new Date('2026-09-16T12:00:00+07:00');
assert.deepEqual(calculateActiveState('2026-09-30T23:59:59+07:00',now),{daysRemaining:14,active:true,tone:'warning'});
assert.deepEqual(calculateActiveState('2026-09-10T23:59:59+07:00',now),{daysRemaining:0,active:false,tone:'inactive'});
assert.equal(calculateActiveState('2026-09-20T23:59:59+07:00',now).tone,'urgent');
assert.equal(calculateActiveState('2026-11-20T23:59:59+07:00',now).tone,'normal');
assert.equal(incomeCategories.length,6);
assert.deepEqual(incomeCategories,['personal','retail','pairing','matching','unilevel','referral']);
assert.deepEqual(resolveWithdrawalState('UNVERIFIED','UNVERIFIED',false),{canCreate:false,reason:'kyc',actionHref:'/me/settings/identity'});
assert.deepEqual(resolveWithdrawalState('VERIFIED','PENDING',false),{canCreate:false,reason:'bank',actionHref:'/me/settings/bank'});
assert.deepEqual(resolveWithdrawalState('VERIFIED','VERIFIED',false),{canCreate:false,reason:'development',actionHref:'/me/wallet/withdraw'});
assert.deepEqual(resolveWithdrawalState('VERIFIED','VERIFIED',true),{canCreate:true,reason:'ready',actionHref:'/me/wallet/withdraw'});
assert.equal(memberOrderBucket({status:'PENDING_PAYMENT',paymentMethod:'COD'}),'preparing');
assert.equal(memberOrderBucket({status:'PENDING_PAYMENT',paymentMethod:'QR_PAYMENT_GATEWAY'}),'toPay');
assert.equal(orderStatusItems.length,5);
assert.deepEqual(rankCandidatePolicies.ST_CANDIDATE,{qualifiedPv:5000,candidateWeakLegPv:200000,buildWeakLegPv:250000,cycleDays:180,requiredMdLeft:1,requiredMdRight:1,allSaleEligible:false});
assert.deepEqual(rankCandidatePolicies.SST_CANDIDATE,{qualifiedPv:10000,candidateWeakLegPv:400000,buildWeakLegPv:500000,cycleDays:180,allSaleEligible:false});
assert.equal(translate('th','income.total'),'รายได้รวมทั้งหมด');
assert.equal(translate('en','income.total'),'Total Earnings');
assert.equal(translate('th','allSale.noData'),'ไม่พบข้อมูล');
assert.equal(translate('en','allSale.noData'),'No Data');
assert.equal(translate('th','ranking.title'),'TOP 10 รายได้เด่น');
assert.equal(translate('en','ranking.title'),'TOP 10 Earners');
assert.equal(translate('th','reward.title'),'แต้มสะสม');
for(const [key,thai,english] of [
  ['income.personal','โบนัสส่วนตัว','Personal Bonus'],['income.retail','รายได้ขายปลีก','Retail Earnings'],
  ['income.pairing','โบนัสจับคู่','Pairing Bonus'],['income.matching','โบนัสแมทชิ่ง','Matching Bonus'],
  ['income.unilevel','โบนัสยูนิเลเวล','Uni-level Bonus'],['income.referral','โบนัสแนะนำ','Referral Bonus'],
  ['wallet.manage','จัดการกระเป๋า','Manage Wallet'],['wallet.availableToWithdraw','พร้อมถอน','Available to Withdraw'],
  ['wallet.withdrawal','ถอนเงิน','Withdraw'],['wallet.history','ดูประวัติรายการ','Transaction History'],
  ['wallet.verifyIdentity','ยืนยันตัวตนก่อนถอนเงิน','Verify your identity before withdrawing'],
  ['wallet.verifyBank','ยืนยันบัญชีธนาคารก่อนถอนเงิน','Verify your bank account before withdrawing'],
  ['wallet.withdrawalDevelopment','ระบบถอนเงินอยู่ระหว่างการพัฒนา','Withdrawal is currently being developed'],['upgrade.stCandidate','ว่าที่ ST','ST Candidate'],
] as const){assert.equal(translate('th',key),thai);assert.equal(translate('en',key),english)}
assert.equal(translate('th','missing.key' as TranslationKey),'missing.key');
assert.equal(resolveLocale('en','th-TH'),'en');
assert.equal(resolveLocale(null,'en-US'),'en');
assert.equal(resolveLocale(null,'zh-CN'),'th');
assert.match(formatCurrency(12450,'th'),/12,450\.00/);
assert.match(formatCurrency(12450,'en'),/THB.*12,450\.00/);
assert.match(formatCurrency(9999999,'th'),/9,999,999\.00/);
assert.match(formatMemberDate('2026-09-30T23:59:59+07:00','th'),/30\/09\/2026/);
assert.match(formatMemberDate('2026-09-30T23:59:59+07:00','en'),/30 Sept? 2026/);

const component=readFileSync(resolve(process.cwd(),'src/app/me/member-dashboard.tsx'),'utf8');
const page=readFileSync(resolve(process.cwd(),'src/app/me/page.tsx'),'utf8');
const loader=readFileSync(resolve(process.cwd(),'src/app/me/member-dashboard-loader.ts'),'utf8');
const model=readFileSync(resolve(process.cwd(),'src/app/me/member-dashboard-model.ts'),'utf8');
const css=readFileSync(resolve(process.cwd(),'src/app/member-dashboard.css'),'utf8');
const localePreference=readFileSync(resolve(process.cwd(),'src/app/_i18n/locale-preference.ts'),'utf8');
for(const marker of ['data.income.total','incomeCategories.map','data.wallets.purchase','data.wallets.commission','href={`/me/upgrade/${card.rank}`}','rank:\'mc\'','rank:\'md\'','rank:\'st\'','rank:\'sst\'','aria-label={t(\'member.avatarAlt\'','/me/settings'])assert.ok(component.includes(marker),`missing member dashboard contract: ${marker}`);
assert.doesNotMatch(component,/\/checkout\?upgrade=/,'position cards must never navigate directly to checkout');
const upgradeSelection=readFileSync(resolve(process.cwd(),'src/app/me/upgrade/position-upgrade-selection.tsx'),'utf8');
for(const marker of ['upgradePositions','mc','md','st','sst','position-upgrade-search','position-upgrade-empty','position-upgrade-summary','POSITION_UPGRADE'])assert.ok(upgradeSelection.includes(marker),`missing position upgrade selection contract: ${marker}`);
assert.match(upgradeSelection,/\/me\/upgrade\/\$\{position\}\/cart/);assert.doesNotMatch(upgradeSelection,/href=["']\/cart["']/);assert.doesNotMatch(upgradeSelection,/checkout/);
for(const marker of ['member-contact','contact.${team}','contact.line','contact.phone'])assert.ok(component.includes(marker),`missing contact channel contract: ${marker}`);
for(const marker of ['purchase-wallet','commission-wallet','withdraw-button','wallet.availableToWithdraw','wallet.history'])assert.ok(component.includes(marker),`missing wallet UX contract: ${marker}`);
assert.equal((component.match(/wallet\.pending/g)??[]).length,0,'Pending belongs in Total Earnings only');
for(const endpoint of ['/api/auth/me','/api/v1/account','wallet-balances','withdrawal-eligibility','orders/summary','team/summary','reward-points','income-ranking'])assert.ok(loader.includes(endpoint),`missing protected initial endpoint: ${endpoint}`);
assert.match(loader,/Promise\.all\(/);assert.match(loader,/cache:'no-store'/);assert.doesNotMatch(loader,/memberId/);
assert.match(page,/loadCurrentMemberDashboard/);assert.match(component,/initial\?:MemberDashboardInitial/);
assert.doesNotMatch(component,/probeMemberSession|auth\.checking|useEffect\(/);
for(const marker of ['PENDING_LEGACY_ACTIVATION','legacy.pendingStatus','legacy.oldPosition','legacy.requiredPv','legacy.status','/register/legacy/activation'])assert.ok(component.includes(marker),`missing pending Legacy login state: ${marker}`);
for(const marker of ['member-auth-entry member-auth-direct','MemberLoginForm','surface="me"','returnTo="/me"'])assert.ok(component.includes(marker),`missing direct unauthenticated /me login contract: ${marker}`);
assert.doesNotMatch(component,/<Link[^>]+href="\/login\?returnTo=/,'guest /me must not render the retired intermediate login gate');
assert.equal(translate('th','legacy.pendingTitle'),'รอเปิดสิทธิ์เข้าสู่ธุรกิจ');assert.equal(translate('th','legacy.status'),'สถานะ');
for(const marker of ['/me/settings/identity','/me/settings/bank','/me/wallet/withdraw'])assert.ok(model.includes(marker),`missing withdrawal eligibility route: ${marker}`);
assert.match(component,/href="\/me\/wallet\/withdrawals"/,'income-wallet history must remain accessible regardless of KYC or balance');
assert.doesNotMatch(component,/className="withdraw-button"[^>]*disabled/,'withdraw must guide the member instead of becoming a dead button');
for(const marker of ['upgradeCards','upgrade-rank-card','upgrade.stComplete','upgrade.sstComplete','upgrade.allSale','upgrade.selectRank','upgrade-rank-accent','upgrade-rank-arrow'])assert.ok(component.includes(marker),`missing rank card UI contract: ${marker}`);
assert.ok(component.includes('name="back"'),'rank CTA must reuse the system back chevron');
assert.equal(translate('th','upgrade.sstTagline'),'สู่ผู้นำเงินล้าน');
assert.equal(translate('th','upgrade.dailyIncome'),'โบนัสจับคู่');
assert.equal(translate('en','upgrade.dailyIncome'),'Maximum pairing income');
assert.match(css,/\.member-upgrade-grid\{[^}]*align-items:stretch/);
assert.match(css,/\.upgrade-rank-cta\{[^}]*margin-top:auto/);
assert.doesNotMatch(component,/benefit-chips|member\.benefitPrice|member\.benefitShare|member\.benefitPv|member\.benefitReward/);
assert.equal((component.match(/className="wallet-card/g)??[]).length,2);
assert.equal((component.match(/className="withdraw-button"/g)??[]).length,1);
assert.match(component,/commission-wallet[^]*withdraw-button/);
assert.doesNotMatch(component,/purchase-wallet[^]*withdraw-button[^]*commission-wallet/);
assert.doesNotMatch(component,/personalWallet|Personal Bonus Wallet|กระเป๋าโบนัสส่วนตัว/);
assert.doesNotMatch(component,/ST Package|All Sale.*onClick/);
for(const marker of ['all-sale-panel','All Sale (ST)','All Sale (SST)','<strong>5%</strong>','<strong>10%</strong>','data-authority="unavailable"','<b>—</b>'])assert.ok(component.includes(marker),`missing All Sale data-gap contract: ${marker}`);
assert.match(component,/member-demo-badge/);
assert.match(component,/useLocalePreference/);
assert.match(localePreference,/useSyncExternalStore/);
assert.match(localePreference,/window\.dispatchEvent\(new CustomEvent\(LOCALE_CHANGE_EVENT/);
assert.match(localePreference,/window\.addEventListener\(LOCALE_CHANGE_EVENT,onChange\)/);
assert.doesNotMatch(component,/My Earnings|Total Earnings|Retail Earnings|Pairing Bonus|Matching Bonus|Uni-level Bonus|Referral Bonus|My Wallets|Purchase Wallet|Commission Wallet/);
assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(css,/\.income-grid\{[^}]*grid-auto-rows:1fr/);
assert.doesNotMatch(css,/\.income-tile:last-child\{[^}]*grid-column:1\/-1/);
assert.doesNotMatch(css,/\.income-grid\{grid-template-columns:repeat\(3/);
assert.match(css,/\.member-wallet-grid\{[^}]*align-items:stretch/);
assert.match(css,/\.wallet-card\{[^}]*height:100%/);
assert.match(css,/width:min\(100%,1060px\)/);
assert.match(css,/margin-inline:auto/);
assert.doesNotMatch(css,/overflow-x:\s*visible/);
const profile=component.indexOf('member-profile-card'),orders=component.indexOf('member-orders'),highlights=component.indexOf('member-highlight-grid'),allSale=component.indexOf('all-sale-panel'),income=component.indexOf('income-panel'),wallets=component.indexOf('member-wallet-grid'),team=component.indexOf('member-team'),upgrade=component.indexOf('member-upgrade'),tools=component.indexOf('member-tools');
assert.ok(profile<orders&&orders<highlights&&highlights<allSale&&allSale<income&&income<wallets&&wallets<team&&team<upgrade&&upgrade<tools,'member hub order must remain Profile, Orders, Highlights, All Sale, Earnings, Wallets, Team, Upgrade, Menu');
for(const marker of ['member-reward-card','member-ranking-card','rewardPoints.balance','incomeRanking.items.slice(0,3)','href="/me/top-income"','BLOCKED_NO_PROVABLE_CONSENT_POLICY'])assert.ok(component.includes(marker),`missing points/ranking summary contract: ${marker}`);
assert.doesNotMatch(component,/1,250|250,430|189,200|154,700/,'reference mock values must never be embedded');
assert.doesNotMatch(component,/member-pagebar/);
assert.doesNotMatch(component,/aria-label=\{t\('member.settings'\)\}/);
assert.match(component,/href="\/orders"/);assert.match(component,/href="\/me\/team"/);
assert.match(component,/href="\/me\/profile"/);
assert.match(component,/symbol:'SST'/);
assert.doesNotMatch(component,/\['\/checkout','feed','tools.orders'/);
const orderCenter=readFileSync(resolve(process.cwd(),'src/app/orders/order-center.tsx'),'utf8');assert.match(orderCenter,/orderStatusItems\.map/);assert.match(orderCenter,/role="tablist"/);assert.match(orderCenter,/role="tab"/);assert.match(orderCenter,/aria-selected/);assert.match(orderCenter,/ArrowRight/);assert.match(orderCenter,/ArrowLeft/);assert.match(orderCenter,/scrollIntoView/);assert.match(orderCenter,/orders.empty/);
for(const marker of [/\.order-tabs\{[^}]*position:sticky/,/\.order-tabs\{[^}]*overflow-x:auto/,/scrollbar-width:none/,/\.order-tabs>a\{[^}]*min-height:48px/,/\.order-tabs>a\{[^}]*border:0/,/\.order-tabs>a\{[^}]*background:transparent/,/\.order-tabs>a\.active::after\{background:var\(--blue\)\}/])assert.match(css,marker);
const earningsDetail=readFileSync(resolve(process.cwd(),'src/app/me/earnings/[type]/preview.tsx'),'utf8');assert.match(earningsDetail,/earnings\.privacy/);assert.doesNotMatch(earningsDetail,/phone|email|address|nationalId|bank/i);
const teamPreview=readFileSync(resolve(process.cwd(),'src/app/me/team/team-preview.tsx'),'utf8');assert.match(teamPreview,/role="tablist"/);assert.doesNotMatch(teamPreview,/DEMO \/ PREVIEW|previewMode/);
console.log('Member dashboard active-day, i18n, finance-boundary and responsive contract tests passed');

for(const value of ["https://lin.ee/6oorUAp","0621295633","https://lin.ee/5LjXFl8","0614822646"]) assert.ok(component.includes(value));
assert.ok(component.includes('href={`tel:${phone}`}'));
assert.ok(!component.includes("contact.unconfigured"));
