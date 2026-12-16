import {validatedOrigin} from '../member-dashboard-loader';

export type WithdrawalBank={id:string;bankCode:string;accountHolderName:string;accountNumberMasked:string;status:'VERIFIED';isPrimary:true};
export type WithdrawalInitial={
 sessionState:'authenticated'|'anonymous'|'error';
 availableBalance:number|null;
 currency:'THB';
 reasons:string[];
 payoutImplemented:boolean;
 bank:WithdrawalBank|null;
 history:never[];
 dataAuthority:'WITHDRAWAL_NOT_IMPLEMENTED';
};

const empty=(sessionState:WithdrawalInitial['sessionState']):WithdrawalInitial=>({sessionState,availableBalance:null,currency:'THB',reasons:[],payoutImplemented:false,bank:null,history:[],dataAuthority:'WITHDRAWAL_NOT_IMPLEMENTED'});
const object=(value:unknown):value is Record<string,unknown>=>Boolean(value)&&typeof value==='object'&&!Array.isArray(value);

/**
 * Read-only withdrawal foundation. The backend explicitly reports payoutImplemented=false,
 * so this loader never creates a withdrawal and never derives history from generic ledger rows.
 */
export async function loadWithdrawalFoundation(session:string|undefined,fetcher:typeof fetch=fetch,originValue=process.env.NEXT_PUBLIC_API_ORIGIN):Promise<WithdrawalInitial>{
 if(!session)return empty('anonymous');
 if(!originValue)return empty('error');
 try{
  const origin=validatedOrigin(originValue),headers={accept:'application/json',cookie:`mdg_session=${session}`};
  const get=(path:string)=>fetcher(`${origin}${path}`,{headers,cache:'no-store'});
  const [accountResponse,walletResponse,eligibilityResponse]=await Promise.all([get('/api/v1/account'),get('/api/v1/member/commerce/wallet-balances'),get('/api/v1/account/withdrawal-eligibility')]);
  if([accountResponse,walletResponse,eligibilityResponse].some(response=>response.status===401||response.status===403))return empty('anonymous');
  if(!accountResponse.ok||!walletResponse.ok||!eligibilityResponse.ok)return empty('error');
  const account=await accountResponse.json() as unknown,wallets=await walletResponse.json() as unknown,eligibility=await eligibilityResponse.json() as unknown;
  if(!object(account)||!Array.isArray(wallets)||!object(eligibility))return empty('error');
  const wallet=wallets.find(row=>object(row)&&row.type==='COMMISSION'&&row.currency==='THB');
  const rawBalance=wallet&&object(wallet)?wallet.currentBalance:undefined;
  const availableBalance=typeof rawBalance==='string'||typeof rawBalance==='number'?Number(rawBalance):null;
  const reasons=Array.isArray(eligibility.reasons)?eligibility.reasons.filter((reason):reason is string=>typeof reason==='string'):[];
  const banks=Array.isArray(account.banks)?account.banks:[];
  const rawBank=banks.find(row=>object(row)&&row.status==='VERIFIED'&&row.isPrimary===true);
  const bank=rawBank&&object(rawBank)&&typeof rawBank.id==='string'&&typeof rawBank.bankCode==='string'&&typeof rawBank.accountHolderName==='string'&&typeof rawBank.accountNumberMasked==='string'?{id:rawBank.id,bankCode:rawBank.bankCode,accountHolderName:rawBank.accountHolderName,accountNumberMasked:rawBank.accountNumberMasked,status:'VERIFIED' as const,isPrimary:true as const}:null;
  return {sessionState:'authenticated',availableBalance:availableBalance!==null&&Number.isFinite(availableBalance)?availableBalance:null,currency:'THB',reasons,payoutImplemented:eligibility.payoutImplemented===true,bank,history:[],dataAuthority:'WITHDRAWAL_NOT_IMPLEMENTED'};
 }catch{return empty('error')}
}
