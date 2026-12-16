import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {resolve} from 'node:path';
const root=resolve(process.cwd(),'src/app/shops');const read=(path:string)=>readFileSync(resolve(root,path),'utf8');
const cards=read('partner-package-cards.tsx');assert.match(cards,/previewPackages/);assert.match(cards,/990฿/);assert.match(cards,/9,990฿/);assert.match(cards,/href="\/shops\/apply"/);assert.match(cards,/partner-package-grid/);assert.match(cards,/\/partner\/mdg-partner-shop\.svg/);assert.match(cards,/tierTh:'สแตนดาด'/);
const detail=read('packages/[code]/partner-package-detail.tsx');assert.match(detail,/getPartnerPackage/);assert.match(detail,/Package Configuration/);
const apply=read('packages/[code]/apply/partner-package-application.tsx');assert.match(apply,/packageId:pkg.id/);assert.match(apply,/createPartnerPackageOrder/);assert.doesNotMatch(apply,/COD|KEX/);
const order=read('package-orders/[id]/partner-package-order-page.tsx');for(const status of ['WAITING_FOR_IT','CONTACTED','INSTALLATION_SCHEDULED','INSTALLING','TRAINING','ACTIVE'])assert.ok(order.includes(status));assert.doesNotMatch(order,/payment_success/);
console.log('Partner Shop package flow contract: PASS');
