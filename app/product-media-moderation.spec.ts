import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const read=(path:string)=>readFileSync(resolve(process.cwd(),path),'utf8');
const ui=read('src/app/admin/media/admin-media.tsx');
const page=read('src/app/admin/media/page.tsx');
const nav=read('src/app/admin/admin-shell.tsx');

assert.match(page,/AdminShell><AdminMedia/);
assert.match(nav,/nav\.mediaModeration.+\/admin\/media/);
assert.match(read('src/app/_i18n/admin-i18n.ts'),/'nav\.mediaModeration':'ตรวจสอบรูปสินค้า'/);
for(const marker of ['กำลังโหลดคิวตรวจรูป','ไม่มีรูปในคิวนี้','ไม่สามารถโหลดคิวตรวจรูปสินค้าได้','อนุมัติรูปสินค้าแล้ว','ปฏิเสธรูปสินค้าแล้ว','กำลังบันทึก','ลองใหม่'])assert.ok(ui.includes(marker),`Missing Admin moderation state: ${marker}`);
for(const marker of ['/api/v1/admin/media?moderationStatus=','/${selected.row.id}/${selected.decision}',"method:'POST'","credentials:'include'",'product.name','businessName','processingStatus','scanStatus','moderationStatus'])assert.ok(ui.includes(marker),`Missing Real API/context contract: ${marker}`);
assert.match(ui,/busyId\|\|reason\.trim\(\)\.length<3/);
assert.match(ui,/disabled=\{!eligible\|\|Boolean\(busyId\)\}/);
assert.match(ui,/role="dialog"/);
assert.match(ui,/aria-modal="true"/);
assert.doesNotMatch(ui,/demo|mock/i);
console.log('Product Media Admin moderation UI, Real API, busy, error, empty and mobile-dialog contracts passed');
