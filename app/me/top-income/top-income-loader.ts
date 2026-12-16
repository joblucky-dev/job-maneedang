import {emptyIncomeRanking,type IncomeRanking,type IncomeRankingPeriod,type IncomeRankingTier,validatedOrigin} from '../member-dashboard-loader';

export type TopIncomeInitial={sessionState:'authenticated'|'anonymous'|'error';ranking:IncomeRanking};

export function normalizeTopIncomeFilters(period?:string,tier?:string):{period:IncomeRankingPeriod;tier:IncomeRankingTier}{
 const normalizedPeriod=period==='previous-month'?'previous-month':'current-month';
 const normalizedTier=['MB','MC','MD','ST','SST'].includes((tier??'').toUpperCase())?tier!.toUpperCase() as IncomeRankingTier:'ALL';
 return {period:normalizedPeriod,tier:normalizedTier};
}

export async function loadTopIncomeRanking(session:string|undefined,periodValue?:string,tierValue?:string,fetcher:typeof fetch=fetch,originValue=process.env.NEXT_PUBLIC_API_ORIGIN):Promise<TopIncomeInitial>{
 const {period,tier}=normalizeTopIncomeFilters(periodValue,tierValue);
 const fallback={...emptyIncomeRanking,period,tier};
 if(!session)return {sessionState:'anonymous',ranking:fallback};
 if(!originValue)return {sessionState:'error',ranking:fallback};
 try{
  const origin=validatedOrigin(originValue);
  const params=new URLSearchParams({period,tier});
  const response=await fetcher(`${origin}/api/v1/member/commerce/income-ranking?${params}`,{headers:{accept:'application/json',cookie:`mdg_session=${session}`},cache:'no-store'});
  if(response.status===401||response.status===403)return {sessionState:'anonymous',ranking:fallback};
  if(!response.ok)return {sessionState:'error',ranking:fallback};
  return {sessionState:'authenticated',ranking:await response.json() as IncomeRanking};
 }catch{return {sessionState:'error',ranking:fallback}}
}
