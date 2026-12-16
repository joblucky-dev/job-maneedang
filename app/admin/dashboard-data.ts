import {commissionCurrency} from './commissions/commission-presentation';
export type CommissionSummary={settledSalesThb:null;earnedThb:string;earnedPercent:null;pendingReviewThb:null;holdCount:number;rows:{sourceState:string}[]};
export function dashboardCommission(value:unknown):CommissionSummary{
 const v=value as {summary?:{accruedThb?:unknown;holdCount?:unknown};rows?:{status?:unknown}[]};
 if(!v||!Array.isArray(v.rows)||typeof v.summary?.accruedThb!=='string'||!/^(-?)\d+\.\d{2}$/.test(v.summary.accruedThb)||!Number.isSafeInteger(v.summary.holdCount)||Number(v.summary.holdCount)<0)throw new Error('Commission summary unavailable');
 return {settledSalesThb:null,earnedThb:v.summary.accruedThb,earnedPercent:null,pendingReviewThb:null,holdCount:Number(v.summary.holdCount),rows:v.rows.map(r=>({sourceState:typeof r.status==='string'?r.status:'UNKNOWN'}))};
}
export function dashboardMoney(value:string|null){return value===null?'NOT AVAILABLE':commissionCurrency(value)}
