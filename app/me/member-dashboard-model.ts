export type ActiveTone='normal'|'warning'|'urgent'|'inactive';
export type ActiveState={daysRemaining:number;active:boolean;tone:ActiveTone};

function calendarDay(value:Date,timeZone:string){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(value);
  const read=(type:Intl.DateTimeFormatPartTypes)=>Number(parts.find(part=>part.type===type)?.value);
  return Date.UTC(read('year'),read('month')-1,read('day'));
}

export function calculateActiveState(activeUntil:string|Date|null,now=new Date(),timeZone='Asia/Bangkok'):ActiveState{
  if(!activeUntil)return {daysRemaining:0,active:false,tone:'inactive'};
  const expiry=new Date(activeUntil);
  if(Number.isNaN(expiry.getTime()))return {daysRemaining:0,active:false,tone:'inactive'};
  const days=Math.max(0,Math.ceil((calendarDay(expiry,timeZone)-calendarDay(now,timeZone))/86_400_000));
  const active=expiry.getTime()>=now.getTime();
  if(!active)return {daysRemaining:0,active:false,tone:'inactive'};
  return {daysRemaining:days,active:true,tone:days>30?'normal':days>7?'warning':'urgent'};
}

export const incomeCategories=['personal','retail','pairing','matching','unilevel','referral'] as const;

export const orderStatusItems=['toPay','preparing','toReceive','completed','refundCancelled'] as const;
export type OrderStatusItem=(typeof orderStatusItems)[number];
export function memberOrderBucket(order:{status:string;paymentMethod?:string}):OrderStatusItem{
  if(['CANCELLED','REFUNDED','RETURNED'].includes(order.status))return 'refundCancelled';
  if(['DELIVERED','COMPLETED'].includes(order.status))return 'completed';
  if(order.status==='SHIPPED')return 'toReceive';
  if(['PAID','SETTLED','PROCESSING'].includes(order.status)||order.paymentMethod==='COD')return 'preparing';
  return 'toPay';
}

export const rankCandidatePolicies={
  ST_CANDIDATE:{qualifiedPv:5_000,candidateWeakLegPv:200_000,buildWeakLegPv:250_000,cycleDays:180,requiredMdLeft:1,requiredMdRight:1,allSaleEligible:false},
  SST_CANDIDATE:{qualifiedPv:10_000,candidateWeakLegPv:400_000,buildWeakLegPv:500_000,cycleDays:180,allSaleEligible:false},
} as const;

export type VerificationState='UNVERIFIED'|'PENDING'|'VERIFIED'|'REJECTED'|'MANUAL_REVIEW';
export type WithdrawalState={canCreate:boolean;reason:'kyc'|'bank'|'development'|'ready';actionHref:'/me/settings/identity'|'/me/settings/bank'|'/me/wallet/withdraw'};

export function resolveWithdrawalState(kyc:VerificationState,bank:VerificationState,payoutImplemented:boolean):WithdrawalState{
  if(kyc!=='VERIFIED')return {canCreate:false,reason:'kyc',actionHref:'/me/settings/identity'};
  if(bank!=='VERIFIED')return {canCreate:false,reason:'bank',actionHref:'/me/settings/bank'};
  return {canCreate:payoutImplemented,reason:payoutImplemented?'ready':'development',actionHref:'/me/wallet/withdraw'};
}
