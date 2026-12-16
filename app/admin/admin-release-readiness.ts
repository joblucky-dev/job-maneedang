/** Readiness of this narrowly scoped candidate. No role or financial gate is changed. */
export const ADMIN_RESTORE_RELEASE='admin-v2-product-restore';
const unavailableRoutes:Record<string,string>={
 '/admin/orders':'หน้าคำสั่งซื้อเดิมพร้อมแล้ว แต่ Company Operations API ยังไม่อยู่ใน Release นี้',
 '/admin/staff':'หน้าพนักงานเดิมพร้อมแล้ว แต่ API มอบหมายสิทธิ์บริษัทยังไม่อยู่ใน Release นี้',
 '/admin/business-positions':'หน้าตำแหน่งเดิมพร้อมแล้ว แต่ Backend และขอบเขตเปลี่ยนตำแหน่งยังไม่เปิดใน Release นี้',
 '/admin/company-employees':'หน้าการอนุมัติเดิมพร้อมแล้ว ต้องตรวจ Backend และ COMPANY_ADMIN schema ก่อนเปิดใช้งาน',
 '/admin/company-workspace':'พื้นที่ทำงานเดิมพร้อมแล้ว แต่ Company Employee API ยังไม่อยู่ใน Release นี้',
};
export function adminRouteUnavailable(path:string){const key=Object.keys(unavailableRoutes).find(root=>path===root||path.startsWith(root+'/'));return key?unavailableRoutes[key]:null}
export function adminApiUnavailable(path:string){
 const pathname=path.split('?')[0]!;
 return /^\/api\/v1\/admin\/(?:company-operations|company-employees|company-workspace|business-positions|withdrawals|wallet|commissions)(?:\/|$)/.test(pathname)?'Backend ส่วนนี้ยังไม่พร้อมใน Release ปัจจุบัน การทำงานยังปิดอยู่':null;
}

/** Web-only release: company category API and SQL await separate approval. */
export const COMPANY_CATEGORY_CREATION_AVAILABLE=true;
