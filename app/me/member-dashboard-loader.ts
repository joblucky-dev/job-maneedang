export type VerificationState='UNVERIFIED'|'PENDING'|'VERIFIED'|'REJECTED';
export type OrderCounts={toPay:number|null;preparing:number|null;toReceive:number|null;completed:number|null;refundCancelled:number|null};
export type TeamCounts={members:number|null;direct:number|null;left:number|null;right:number|null};
export type RewardPoints={balance:number|null;status:'READY'|'UNAVAILABLE_NO_AUTHORITATIVE_SOURCE'};
export type IncomeRankingPeriod='current-month'|'previous-month';
export type IncomeRankingTier='ALL'|'MB'|'MC'|'MD'|'ST'|'SST';
export type IncomeRankingItem={rank:number;memberCode:string;displayName:string;avatarUrl:string|null;tier:Exclude<IncomeRankingTier,'ALL'>;confirmedIncome:number};
export type IncomeRanking={period:IncomeRankingPeriod;tier:IncomeRankingTier;periodStart:string|null;periodEnd:string|null;items:IncomeRankingItem[];privacyStatus:'READY'|'BLOCKED_NO_PROVABLE_CONSENT_POLICY';dataAuthority:'SETTLED_COMMISSION'};
export type MemberDashboardData={
 name:string;avatarUrl:string|null;rank:string;activeUntil:string|null;
 income:{total:number|null;available:number|null;pending:number|null;categories:{personal:number|null;retail:number|null;pairing:number|null;matching:number|null;unilevel:number|null;referral:number|null}};
 wallets:{purchase:number|null;commission:number|null};
 withdrawal:{kyc:VerificationState;bank:VerificationState;payoutImplemented:boolean};
};
export type MemberDashboardInitial={
 sessionState:'authenticated'|'anonymous'|'error';
 accountStatus:'ACTIVE'|'PENDING_LEGACY_ACTIVATION'|null;
 memberCode:string|null;
 legacyActivation:{oldPosition:string;requiredPv:string}|null;
 data:MemberDashboardData;
 orderCounts:OrderCounts;
 teamCounts:TeamCounts;
 withdrawal:MemberDashboardData['withdrawal'];
 rewardPoints:RewardPoints;
 incomeRanking:IncomeRanking;
};

export const emptyMemberData:MemberDashboardData={name:'',avatarUrl:null,rank:'—',activeUntil:null,income:{total:null,available:null,pending:null,categories:{personal:null,retail:null,pairing:null,matching:null,unilevel:null,referral:null}},wallets:{purchase:null,commission:null},withdrawal:{kyc:'UNVERIFIED',bank:'UNVERIFIED',payoutImplemented:false}};
export const emptyOrderCounts:OrderCounts={toPay:null,preparing:null,toReceive:null,completed:null,refundCancelled:null};
export const emptyTeamCounts:TeamCounts={members:null,direct:null,left:null,right:null};
export const emptyRewardPoints:RewardPoints={balance:null,status:'UNAVAILABLE_NO_AUTHORITATIVE_SOURCE'};
export const emptyIncomeRanking:IncomeRanking={period:'current-month',tier:'ALL',periodStart:null,periodEnd:null,items:[],privacyStatus:'BLOCKED_NO_PROVABLE_CONSENT_POLICY',dataAuthority:'SETTLED_COMMISSION'};
const emptyInitial=(sessionState:MemberDashboardInitial['sessionState']):MemberDashboardInitial=>({sessionState,accountStatus:null,memberCode:null,legacyActivation:null,data:emptyMemberData,orderCounts:emptyOrderCounts,teamCounts:emptyTeamCounts,withdrawal:emptyMemberData.withdrawal,rewardPoints:emptyRewardPoints,incomeRanking:emptyIncomeRanking});

export function validatedOrigin(value:string){
 const url=new URL(value);
 if(url.username||url.password||url.search||url.hash||url.pathname!=='/' ||
   (url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))))throw new Error('Invalid API upstream origin');
 return url.origin;
}
async function json<T>(response:Response){return response.ok?response.json() as Promise<T>:null}

/** Load member-owned dashboard data in parallel. Every endpoint remains protected by the API session guard. */
export async function loadMemberDashboard(session:string|undefined,fetcher:typeof fetch=fetch,originValue=process.env.NEXT_PUBLIC_API_ORIGIN):Promise<MemberDashboardInitial>{
 if(!session)return emptyInitial('anonymous');
 if(!originValue)return emptyInitial('error');
 const origin=validatedOrigin(originValue),headers={accept:'application/json',cookie:`mdg_session=${session}`};
 const get=(path:string)=>fetcher(`${origin}${path}`,{headers,cache:'no-store'});
 try{
  const [authResponse,accountResponse,walletResponse,eligibilityResponse,ordersResponse,teamResponse,rewardResponse,rankingResponse]=await Promise.all([
   get('/api/auth/me'),get('/api/v1/account'),get('/api/v1/member/commerce/wallet-balances'),get('/api/v1/account/withdrawal-eligibility'),get('/api/v1/member/commerce/orders/summary'),get('/api/v1/member/team/summary'),get('/api/v1/member/commerce/reward-points'),get('/api/v1/member/commerce/income-ranking?period=current-month&tier=ALL'),
  ]);
  if(authResponse.status===401||authResponse.status===403)return emptyInitial('anonymous');
  if(!authResponse.ok)return emptyInitial('error');
  const auth=await json<{accountStatus:'ACTIVE'|'PENDING_LEGACY_ACTIVATION';displayName:string;memberCode:string|null;commerceTier?:Exclude<IncomeRankingTier,'ALL'>;activeUntil?:string|null;legacyActivation?:{oldPosition:string;requiredPv:string}}>(authResponse);
  if(auth?.accountStatus==='PENDING_LEGACY_ACTIVATION')return {...emptyInitial('authenticated'),accountStatus:auth.accountStatus,memberCode:auth.memberCode,legacyActivation:auth.legacyActivation??null,data:{...emptyMemberData,name:auth.displayName}};
  if(accountResponse.status===401||accountResponse.status===403)return emptyInitial('anonymous');
  if(!accountResponse.ok)return emptyInitial('error');
  const account=await json<{profile?:{displayName?:string|null;avatarUrl?:string|null}}>(accountResponse);
  const wallets=await json<Array<{type:'PURCHASE'|'COMMISSION';currentBalance:string;currency:string;availableBalance?:string;pendingBalance?:string;totalBalance?:string}>>(walletResponse);
  const eligibility=await json<{reasons?:string[];payoutImplemented?:boolean}>(eligibilityResponse);
  const orders=await json<Record<string,number>>(ordersResponse);
  const team=await json<TeamCounts>(teamResponse);
  const rewardPoints=await json<RewardPoints>(rewardResponse);
  const incomeRanking=await json<IncomeRanking>(rankingResponse);
  const amount=(value:string|undefined)=>value!==undefined&&Number.isFinite(Number(value))?Number(value):null;
  const purchase=wallets?.find(wallet=>wallet.type==='PURCHASE'&&wallet.currency==='THB');
  const commission=wallets?.find(wallet=>wallet.type==='COMMISSION'&&wallet.currency==='THB');
  const reasons=eligibility?.reasons??[];
  const withdrawal={kyc:(reasons.includes('KYC_NOT_VERIFIED')?'UNVERIFIED':'VERIFIED') as VerificationState,bank:(reasons.includes('BANK_NOT_VERIFIED')?'UNVERIFIED':'VERIFIED') as VerificationState,payoutImplemented:Boolean(eligibility?.payoutImplemented)};
  const authoritativeIncome=commission?.availableBalance!==undefined&&commission.pendingBalance!==undefined&&commission.totalBalance!==undefined?{total:amount(commission.totalBalance),available:amount(commission.availableBalance),pending:amount(commission.pendingBalance)}:null;
  const data:MemberDashboardData={...emptyMemberData,name:account?.profile?.displayName?.trim()??'',avatarUrl:account?.profile?.avatarUrl??null,rank:auth?.commerceTier??emptyMemberData.rank,activeUntil:auth?.activeUntil??null,income:{...emptyMemberData.income,...(authoritativeIncome??{})},wallets:{purchase:amount(purchase?.currentBalance),commission:amount(commission?.currentBalance)},withdrawal};
  return {sessionState:'authenticated',accountStatus:'ACTIVE',memberCode:auth?.memberCode??null,legacyActivation:null,data,withdrawal,orderCounts:orders?{toPay:orders.TO_PAY??0,preparing:orders.PREPARING??0,toReceive:orders.TO_RECEIVE??0,completed:orders.COMPLETED??0,refundCancelled:orders.REFUND_CANCELLED??0}:emptyOrderCounts,teamCounts:team??emptyTeamCounts,rewardPoints:rewardPoints??emptyRewardPoints,incomeRanking:incomeRanking??emptyIncomeRanking};
 }catch{return emptyInitial('error')}
}
