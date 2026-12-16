'use client';

import Link from 'next/link';
import {formatCurrency} from '../../_i18n/member-i18n';
import {withdrawalText,type WithdrawalKey} from '../../_i18n/withdrawal-i18n';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {Icon} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';
import type {WithdrawalInitial} from './withdrawal-loader';

function State({initial}:{initial:WithdrawalInitial}){
 const {locale}=useLocalePreference(),t=(key:WithdrawalKey)=>withdrawalText(locale,key);
 if(initial.sessionState==='anonymous')return <section className="withdrawal-state"><Icon name="shield"/><h2>{t('withdrawal.signIn')}</h2><Link className="button" href="/login?returnTo=%2Fme%2Fwallet%2Fwithdraw">{locale==='th'?'เข้าสู่ระบบ':'Sign In'}</Link></section>;
 if(initial.sessionState==='error')return <section className="withdrawal-state" role="alert"><Icon name="info"/><h2>{t('withdrawal.error')}</h2><Link className="button" href="/me/wallet/withdraw">{t('withdrawal.retry')}</Link></section>;
 return null;
}

function FinancialPrivacy({t}:{t:(key:WithdrawalKey)=>string}){return <p className="withdrawal-privacy"><Icon name="shield"/>{t('withdrawal.noPublicCache')}</p>}

export function WithdrawalGate({initial}:{initial:WithdrawalInitial}){
 const {locale}=useLocalePreference(),t=(key:WithdrawalKey)=>withdrawalText(locale,key);
 const unavailable=initial.sessionState!=='authenticated';
 const setup=initial.reasons.includes('KYC_NOT_VERIFIED')?{title:'withdrawal.kycTitle' as const,hint:'withdrawal.kycHint' as const,action:'withdrawal.kycAction' as const,href:'/me/settings/identity'}:initial.reasons.includes('BANK_NOT_VERIFIED')?{title:'withdrawal.bankTitle' as const,hint:'withdrawal.bankHint' as const,action:'withdrawal.bankAction' as const,href:'/me/settings/bank'}:null;
 return <main className="withdrawal-page"><SubpageHeader title={t('withdrawal.title')} fallback="/me"/>{unavailable?<State initial={initial}/>:<>
  <section className="withdrawal-balance-card"><span>{t('withdrawal.available')}</span><strong>{initial.availableBalance===null?'—':formatCurrency(initial.availableBalance,locale)}</strong><small>{t('withdrawal.realData')}</small></section>
  {initial.bank&&<section className="withdrawal-bank-card"><Icon name="wallet"/><div><small>{t('withdrawal.payoutAccount')}</small><b>{initial.bank.bankCode}</b><span>{initial.bank.accountHolderName}</span><span>{initial.bank.accountNumberMasked}</span></div></section>}
  {setup?<section className="withdrawal-state withdrawal-requirement"><Icon name="shield"/><h2>{t(setup.title)}</h2><p>{t(setup.hint)}</p><Link className="button" href={setup.href}>{t(setup.action)}</Link></section>:<section className="withdrawal-state withdrawal-blocked"><Icon name="wallet"/><h2>{t('withdrawal.unavailableTitle')}</h2><p>{t('withdrawal.unavailableHint')}</p>{!initial.bank&&<small>{t('withdrawal.noVerifiedBank')}</small>}</section>}
  <Link className="withdrawal-history-link" href="/me/wallet/withdrawals"><Icon name="calendar"/>{t('withdrawal.viewHistory')}<span aria-hidden>›</span></Link>
  <FinancialPrivacy t={t}/>
 </>}</main>;
}

export function WithdrawalHistory({initial}:{initial:WithdrawalInitial}){
 const {locale}=useLocalePreference(),t=(key:WithdrawalKey)=>withdrawalText(locale,key);
 return <main className="withdrawal-page"><SubpageHeader title={t('withdrawal.history')} fallback="/me"/>{initial.sessionState!=='authenticated'?<State initial={initial}/>:<><section className="withdrawal-history-head"><h1>{t('withdrawal.history')}</h1><span>{t('withdrawal.realData')}</span></section><section className="withdrawal-state withdrawal-empty"><Icon name="calendar"/><h2>{t('withdrawal.emptyTitle')}</h2><p>{t('withdrawal.emptyHint')}</p><Link className="button secondary" href="/me">{t('withdrawal.backWallet')}</Link></section><FinancialPrivacy t={t}/></>}</main>;
}

export function WithdrawalDetail({initial}:{initial:WithdrawalInitial}){
 const {locale}=useLocalePreference(),t=(key:WithdrawalKey)=>withdrawalText(locale,key);
 return <main className="withdrawal-page"><SubpageHeader title={t('withdrawal.detail')} fallback="/me/wallet/withdrawals"/>{initial.sessionState!=='authenticated'?<State initial={initial}/>:<section className="withdrawal-state withdrawal-empty"><Icon name="info"/><h2>{t('withdrawal.notFoundTitle')}</h2><p>{t('withdrawal.notFoundHint')}</p><Link className="button secondary" href="/me/wallet/withdrawals">{t('withdrawal.history')}</Link></section>}</main>;
}

export function WithdrawalReceipt({initial}:{initial:WithdrawalInitial}){
 const {locale}=useLocalePreference(),t=(key:WithdrawalKey)=>withdrawalText(locale,key);
 return <main className="withdrawal-page"><SubpageHeader title={t('withdrawal.receipt')} fallback="/me/wallet/withdrawals"/>{initial.sessionState!=='authenticated'?<State initial={initial}/>:<section className="withdrawal-state withdrawal-receipt-unavailable"><Icon name="packageCheck"/><h2>{t('withdrawal.receiptUnavailableTitle')}</h2><p>{t('withdrawal.receiptUnavailableHint')}</p><strong>{t('withdrawal.pendingNoReceipt')}</strong><Link className="button secondary" href="/me/wallet/withdrawals">{t('withdrawal.history')}</Link></section>}</main>;
}
