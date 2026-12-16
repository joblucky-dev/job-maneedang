import type {IconName} from '../_social/icons';
export type SidebarEntry={id:string;th:string;en:string;href:string;icon:IconName};
export const memberEntries:SidebarEntry[]=[
 {id:'member-management',th:'สมาชิก / CRM',en:'Member management',href:'/admin/members',icon:'users'},
 {id:'legacy-import',th:'นำเข้าสมาชิกเก่า',en:'Import legacy members',href:'/admin/legacy-import',icon:'users'},
 {id:'legacy-activation',th:'เปิดสิทธิ์สมาชิกเดิม',en:'Activate legacy members',href:'/admin/members/activate',icon:'userPlus'},
 {id:'add-days',th:'เติมวัน',en:'Add days',href:'/admin/members/add-days',icon:'calendar'},
 {id:'add-points',th:'เติมแต้ม',en:'Add points',href:'/admin/members/add-points',icon:'trophy'},
 {id:'add-pv',th:'เติม PV',en:'Add PV',href:'/admin/members/add-pv',icon:'plus'},
 {id:'add-rank',th:'เติมตำแหน่ง',en:'Assign position',href:'/admin/members/grant-tier',icon:'stCandidate'},
];
export const financeEntries:SidebarEntry[]=[
 {id:'income',th:'ภาพรวมรายได้',en:'Income overview',href:'/admin/finance/income',icon:'feed'},
 {id:'costs',th:'ต้นทุนสินค้าและค่าใช้จ่าย',en:'Product costs and expenses',href:'/admin/finance/costs',icon:'packageCheck'},
 {id:'profit-loss',th:'กำไร / ขาดทุน',en:'Profit / loss',href:'/admin/finance/profit-loss',icon:'feed'},
 {id:'commissions',th:'ตรวจคอมมิชั่น',en:'Commission review',href:'/admin/commissions',icon:'unilevelSteps'},
 {id:'personal',th:'โบนัสส่วนตัว 10%',en:'Personal bonus 10%',href:'/admin/commissions/personal',icon:'me'},
 {id:'referral',th:'โบนัสแนะนำ',en:'Referral bonus',href:'/admin/commissions/referral',icon:'users'},
 {id:'pairing',th:'โบนัสจับคู่',en:'Pairing bonus',href:'/admin/commissions/pairing',icon:'users'},
 {id:'unilevel',th:'โบนัสยูนิ',en:'Unilevel bonus',href:'/admin/commissions/unilevel',icon:'groupThree'},
 {id:'receipts',th:'ยอดรับชำระ / INET',en:'Receipts / INET',href:'/admin/finance/receipts',icon:'card'},
 {id:'payout-history',th:'ประวัติคอมมิชชันและการจ่ายเงิน',en:'Commission and payout history',href:'/admin/finance/payout-history',icon:'calendar'},
 {id:'withdrawals',th:'Wallet / ถอนเงิน',en:'Wallet / withdrawals',href:'/admin/wallet/withdrawals',icon:'wallet'},
 {id:'transfers',th:'รายการโอน',en:'Transfer history',href:'/admin/wallet/history',icon:'bank'},
 {id:'reports',th:'รายงานการเงิน',en:'Financial reports',href:'/admin/finance/reports',icon:'feed'},
];
export const placeholderEntries=[...memberEntries.filter(x=>x.href.startsWith('/admin/members/')),...financeEntries.filter(x=>x.href.startsWith('/admin/finance/')||x.href.startsWith('/admin/commissions/'))];
export function isCompanyFinancePath(path:string){return ['/admin/finance','/admin/wallet','/admin/commissions'].some(root=>path===root||path.startsWith(root+'/'))}
