'use client';

import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useTransition} from 'react';
import {formatCurrency,translate,type TranslationKey} from '../../_i18n/member-i18n';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {Icon} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';
import type {IncomeRankingItem,IncomeRankingPeriod,IncomeRankingTier} from '../member-dashboard-loader';
import type {TopIncomeInitial} from './top-income-loader';

function RankingAvatar({item}:{item:IncomeRankingItem}){return <span className="top-income-avatar">{item.avatarUrl?<img src={item.avatarUrl} alt=""/>:item.displayName.slice(0,1).toUpperCase()}</span>}

export function TopIncomeRanking({initial}:{initial:TopIncomeInitial}){
 const {locale}=useLocalePreference(),router=useRouter();
 const [isPending,startTransition]=useTransition();
 const t=(key:TranslationKey)=>translate(locale,key);
 const {ranking}=initial;
 const navigate=(period:IncomeRankingPeriod,tier:IncomeRankingTier)=>startTransition(()=>router.push(`/me/top-income?${new URLSearchParams({period,tier})}`));
 const podium=[2,1,3].map(rank=>ranking.items.find(item=>item.rank===rank)).filter((item):item is IncomeRankingItem=>Boolean(item));
 const list=ranking.items.filter(item=>item.rank>=4&&item.rank<=10);
 const ready=initial.sessionState==='authenticated'&&ranking.privacyStatus==='READY';
 return <main className="top-income-page" data-locale={locale}>
  <SubpageHeader title={t('ranking.title')} fallback="/me"/>
  <section className="top-income-filters" aria-label={`${t('ranking.period')} · ${t('ranking.tier')}`}>
   <label><Icon name="calendar"/><span>{t('ranking.period')}</span><select value={ranking.period} onChange={event=>navigate(event.target.value as IncomeRankingPeriod,ranking.tier)}><option value="current-month">{t('ranking.currentMonth')}</option><option value="previous-month">{t('ranking.previousMonth')}</option></select></label>
   <label><Icon name="trophy"/><span>{t('ranking.tier')}</span><select value={ranking.tier} onChange={event=>navigate(ranking.period,event.target.value as IncomeRankingTier)}><option value="ALL">{t('ranking.allTiers')}</option>{(['MB','MC','MD','ST','SST'] as const).map(tier=><option key={tier} value={tier}>{tier}</option>)}</select></label>
  </section>
  {isPending&&<p className="top-income-route-loading" role="status">{t('ranking.loading')}</p>}
  {initial.sessionState==='anonymous'?<section className="top-income-state"><Icon name="me"/><h2>{t('auth.signInRequired')}</h2><Link className="button" href="/login?returnTo=%2Fme%2Ftop-income">{t('auth.signIn')}</Link></section>:initial.sessionState==='error'?<section className="top-income-state" role="alert"><Icon name="info"/><h2>{t('ranking.error')}</h2><Link className="button" href={`/me/top-income?${new URLSearchParams({period:ranking.period,tier:ranking.tier})}`}>{t('ranking.retry')}</Link></section>:ranking.privacyStatus==='BLOCKED_NO_PROVABLE_CONSENT_POLICY'?<section className="top-income-state privacy-blocked"><Icon name="shield"/><h2>{t('ranking.privacyBlocked')}</h2><p>{t('ranking.privacyHint')}</p></section>:ready&&ranking.items.length===0?<section className="top-income-state"><Icon name="trophy"/><h2>{t('ranking.empty')}</h2></section>:<>
   <section className="top-income-podium" aria-label="Top 3">{podium.map(item=><article className={`podium-rank-${item.rank}`} key={item.memberCode}><span className="podium-medal">{item.rank}</span><RankingAvatar item={item}/><small>{item.memberCode}</small><h2>{item.displayName}</h2><b>{item.tier}</b><strong>{formatCurrency(item.confirmedIncome,locale)}</strong></article>)}</section>
   <section className="top-income-list" aria-label="4–10"><header><span>#</span><span>{t('ranking.member')}</span><span>{t('ranking.tier')}</span><span>{t('ranking.confirmedIncome')}</span></header>{list.map(item=><article key={item.memberCode}><b>{item.rank}</b><div><RankingAvatar item={item}/><span><small>{item.memberCode}</small><strong>{item.displayName}</strong></span></div><em>{item.tier}</em><strong>{formatCurrency(item.confirmedIncome,locale)}</strong></article>)}</section>
  </>}
  <aside className="top-income-policy"><Icon name="trophy"/><div><h2>{t('ranking.confirmedIncome')}</h2><ul><li>{t('ranking.settledOnly')}</li><li>{t('ranking.consentOnly')}</li><li>{t('ranking.tieRule')}</li></ul></div></aside>
 </main>;
}
