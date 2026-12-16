'use client';

import Link from 'next/link';
import {useMemo,useState} from 'react';
import {previewMode} from '../_preview/demo-data';
import {formatCurrency,formatMemberDate,translate,type TranslationKey} from '../_i18n/member-i18n';
import {useLocalePreference} from '../_i18n/locale-preference';
import {calculateActiveState,incomeCategories,orderStatusItems,resolveWithdrawalState,type OrderStatusItem,type VerificationState} from './member-dashboard-model';
import {UpgradeBenefitIcon} from './upgrade-benefit-icon';
import './upgrade-cards.css';
import {Icon,type IconName} from '../_social/icons';
import {MemberLoginForm} from '../_auth/member-login-form';
import {emptyIncomeRanking,emptyMemberData,emptyOrderCounts,emptyRewardPoints,emptyTeamCounts,type MemberDashboardData,type MemberDashboardInitial} from './member-dashboard-loader';

type IncomeKey=(typeof incomeCategories)[number];
const demoData:MemberDashboardData={
  name:'มณีแดง ใจดี',avatarUrl:null,rank:'MB',activeUntil:'2026-09-30T23:59:59+07:00',
  income:{total:12450,available:8700,pending:3750,categories:{personal:null,retail:4200,pairing:3200,matching:2100,unilevel:1750,referral:1200}},
  wallets:{purchase:3250,commission:8700},withdrawal:{kyc:'VERIFIED',bank:'VERIFIED',payoutImplemented:false},
};
const incomeIcons:Record<IncomeKey,IconName>={personal:'me',retail:'shop',pairing:'users',matching:'groupThree',unilevel:'unilevelSteps',referral:'share'};
const incomeLabels:Record<IncomeKey,TranslationKey>={personal:'income.personal',retail:'income.retail',pairing:'income.pairing',matching:'income.matching',unilevel:'income.unilevel',referral:'income.referral'};
const orderLabels:Record<OrderStatusItem,TranslationKey>={toPay:'orders.toPay',preparing:'orders.preparing',toReceive:'orders.toReceive',completed:'orders.completed',refundCancelled:'orders.refundCancelled'};
const orderIcons:Record<OrderStatusItem,IconName>={toPay:'wallet',preparing:'shop',toReceive:'send',completed:'packageCheck',refundCancelled:'handMoney'};
function DashboardAvatar({src,initials,alt}:{src:string|null;initials:string;alt:string}){const [failed,setFailed]=useState(false);return src&&!failed?<img src={src} alt={alt} onError={()=>setFailed(true)}/>:<span>{initials}</span>}

const upgradeCards=[
  {rank:'mc',tone:'green',symbol:'MC',accentIcon:'leaf',benefits:[['income.personal','10%'],['upgrade.referral','50%'],['upgrade.pairing','50%'],['upgrade.dailyIncome','upgrade.mcDaily']]},
  {rank:'md',tone:'blue',symbol:'MD',accentIcon:'unilevelSteps',benefits:[['income.personal','10%'],['upgrade.referral','80%'],['upgrade.pairing','50%'],['upgrade.matching','20%'],['upgrade.uni','80%'],['upgrade.dailyIncome','upgrade.mdDaily']]},
  {rank:'st',tone:'red',symbol:'ST',accentIcon:'stCandidate',benefits:[['income.personal','10%'],['upgrade.referral','80%'],['upgrade.pairing','50%'],['upgrade.matching','20%'],['upgrade.uni','80%'],['upgrade.stComplete',''],['upgrade.allSale','5%'],['upgrade.dailyIncome','upgrade.stDaily']]},
  {rank:'sst',tone:'gold',symbol:'SST',accentIcon:'sstCandidate',benefits:[['income.personal','10%'],['upgrade.referral','80%'],['upgrade.pairing','50%'],['upgrade.matching','20%'],['upgrade.uni','80%'],['upgrade.sstComplete',''],['upgrade.allSale','10%'],['upgrade.dailyIncome','upgrade.sstDaily']]},
] as const;

export default function MemberDashboard({initial}:{initial?:MemberDashboardInitial}){
  const sessionState=previewMode?'authenticated':initial?.sessionState??'error';
  const data=previewMode?demoData:initial?.data??emptyMemberData;
  const {locale}=useLocalePreference();
  const t=(key:TranslationKey,values:Record<string,string|number>={})=>translate(locale,key,values);
  const displayName=data.name||t('member.fallbackName');
  const memberCode=previewMode?null:initial?.memberCode??null;
  const active=useMemo(()=>calculateActiveState(data.activeUntil),[data.activeUntil]);
  const amount=(value:number|null)=>value===null?'—':formatCurrency(value,locale);
  const initials=displayName.split(/\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase();
  const orderCounts=previewMode?{toPay:1,preparing:2,toReceive:3,completed:0,refundCancelled:0}:initial?.orderCounts??emptyOrderCounts;
  const rewardPoints=initial?.rewardPoints??emptyRewardPoints;
  const incomeRanking=initial?.incomeRanking??emptyIncomeRanking;
  const teamCounts=previewMode?{members:24,direct:6,left:12,right:12}:initial?.teamCounts??emptyTeamCounts;
  const withdrawalEligibility=previewMode?data.withdrawal:initial?.withdrawal??emptyMemberData.withdrawal;
  const withdrawal=resolveWithdrawalState(withdrawalEligibility.kyc,withdrawalEligibility.bank,withdrawalEligibility.payoutImplemented);
  const withdrawalReason=withdrawal.reason==='kyc'?t('wallet.verifyIdentity'):withdrawal.reason==='bank'?t('wallet.verifyBank'):withdrawal.reason==='development'?t('wallet.withdrawalDevelopment'):t('wallet.availableToWithdraw');

  if(!previewMode&&sessionState!=='authenticated')return sessionState==='anonymous'?<main className="member-dashboard member-auth-entry member-auth-direct" data-locale={locale}>
    <MemberLoginForm surface="me" returnTo="/me"/>
  </main>:<main className="member-dashboard member-auth-entry" data-locale={locale}>
    <section className="member-panel member-login-card member-login-error" role="alert">
      <h1>{t('auth.accountError')}</h1>
      <Link className="button member-login-primary" href="/me">{t('auth.retry')}</Link>
    </section>
  </main>;
  if(!previewMode&&initial?.accountStatus==='PENDING_LEGACY_ACTIVATION')return <main className="member-dashboard" data-locale={locale}>
    <section className="member-panel legacy-pending-card" aria-labelledby="legacy-pending-title">
      <span className="member-demo-badge">{t('legacy.pendingStatus')}</span>
      <h1 id="legacy-pending-title">{t('legacy.pendingTitle')}</h1>
      <p>{t('legacy.pendingHint')}</p>
      <dl>
        <div><dt>{t('legacy.memberCode')}</dt><dd>{initial.memberCode??'—'}</dd></div>
        <div><dt>{t('legacy.oldPosition')}</dt><dd>{initial.legacyActivation?.oldPosition??'—'}</dd></div>
        <div><dt>{t('legacy.requiredPv')}</dt><dd>{initial.legacyActivation?`${Number(initial.legacyActivation.requiredPv).toLocaleString(locale==='th'?'th-TH':'en-US')} PV`:'—'}</dd></div>
        <div><dt>{t('legacy.status')}</dt><dd>{t('legacy.pendingStatus')}</dd></div>
      </dl>
      <Link className="button" href="/register/legacy/activation">{t('legacy.activate')}</Link>
    </section>
  </main>;
  return <>
    <main className="member-dashboard" data-locale={locale}>
      <section className="member-profile-card" aria-labelledby="member-name">
        <div className="member-avatar" aria-label={t('member.avatarAlt',{name:displayName})}><DashboardAvatar src={data.avatarUrl} initials={initials} alt={t('member.avatarAlt',{name:displayName})}/></div>
        <div className="member-identity">
            <span className="member-demo-badge">{previewMode?t('member.demo'):'PREVIEW / REAL DATA'}</span>
          <h2 id="member-name">{displayName}</h2>
          {memberCode&&<p className="member-code">{memberCode}</p>}
          <div className="member-status-line"><b className={`member-rank${data.rank==='MB'?' is-mb':''}`}>{t('member.rank',{rank:data.rank})}</b><span className={`active-status ${active.tone}`}>{active.active?t('member.active'):t('member.inactive')}</span></div>
          {data.activeUntil?<p className={`active-summary ${active.tone}`}><strong>{active.active?t('member.daysRemaining',{days:active.daysRemaining}):t('member.inactive')}</strong><span>{t('member.activeUntil',{date:formatMemberDate(data.activeUntil,locale)})}</span>{active.active&&active.daysRemaining<=7&&<em>{t('member.expiring')}</em>}</p>:<p className="active-summary inactive">{t('member.unavailable')}</p>}
        </div>
        <Link className="profile-chevron" href="/me/profile" aria-label={t('member.details')}>›</Link>
      </section>

      <section className="member-panel member-orders" aria-labelledby="orders-heading"><header><h2 id="orders-heading">{t('orders.title')}</h2><Link className="panel-link" href="/orders">{t('orders.viewAll')} ›</Link></header><div className="order-status-grid">{orderStatusItems.map(status=><Link href={`/orders?status=${status}`} key={status} aria-label={t(orderLabels[status])}><i aria-hidden="true"><Icon name={orderIcons[status]}/>{orderCounts[status]!==null&&orderCounts[status]!>0&&<em>{orderCounts[status]}</em>}</i><span>{t(orderLabels[status])}</span></Link>)}</div></section>

      <section className="member-highlight-grid" aria-label={`${t('reward.title')} · ${t('ranking.shortTitle')}`}>
        <article className="member-reward-card" data-authority={rewardPoints.status==='READY'?'real':'unavailable'}><header><span><Icon name="stCandidate"/>{t('reward.title')}</span><button type="button" disabled={rewardPoints.status!=='READY'}>{t('reward.details')} ›</button></header><strong>{rewardPoints.balance===null?'—':rewardPoints.balance.toLocaleString(locale==='th'?'th-TH':'en-US')} {rewardPoints.balance===null?'':locale==='th'?'คะแนน':'points'}</strong>{rewardPoints.balance===null&&<small>{t('reward.unavailable')}</small>}<button type="button" className="reward-redeem" disabled={rewardPoints.status!=='READY'}>{t('reward.redeem')} <span aria-hidden="true">→</span></button></article>
        <article className="member-ranking-card" data-privacy={incomeRanking.privacyStatus}><header><span><Icon name="trophy"/>{t('ranking.shortTitle')}</span><Link href="/me/top-income">{t('ranking.viewAll')} ›</Link></header><small>{t('ranking.monthly')}</small>{incomeRanking.items.length?<ol>{incomeRanking.items.slice(0,3).map(item=><li key={item.memberCode}><span className="ranking-mini-avatar">{item.avatarUrl?<img src={item.avatarUrl} alt=""/>:item.displayName.slice(0,1)}</span><b>{item.rank}</b><span>{item.displayName}</span></li>)}</ol>:<div className="ranking-mini-empty"><Icon name="shield"/><span>{incomeRanking.privacyStatus==='BLOCKED_NO_PROVABLE_CONSENT_POLICY'?t('ranking.privacyBlocked'):t('ranking.empty')}</span></div>}</article>
      </section>

      <section className="member-panel all-sale-panel" aria-labelledby="all-sale-heading"><header><h2 id="all-sale-heading">{t('allSale.title')}</h2></header><div className="all-sale-grid"><article data-authority="unavailable"><span>All Sale (ST)</span><strong>5%</strong><div><small>{t('allSale.balance')}</small><b>—</b></div><em>{t('allSale.noData')}</em></article><article data-authority="unavailable"><span>All Sale (SST)</span><strong>10%</strong><div><small>{t('allSale.balance')}</small><b>—</b></div><em>{t('allSale.noData')}</em></article></div></section>

      <section className="member-panel income-panel" aria-labelledby="income-heading">
          <header><div><span className="panel-kicker">{previewMode?t('member.demo'):'PREVIEW / REAL DATA'}</span><h2 id="income-heading">{t('income.title')}</h2></div><button type="button" className="panel-link" disabled>{t('income.details')} ›</button></header>
        <div className="income-total"><span>{t('income.total')}</span><b>{amount(data.income.total)}</b>{previewMode&&<small>{t('income.source')}</small>}<div className="income-split"><span className="income-available">{t('income.available')} <b>{amount(data.income.available)}</b></span><span className="income-pending">{t('income.pending')} <b>{amount(data.income.pending)}</b></span></div></div>
          <div className="income-grid">{incomeCategories.map(category=>data.income.categories[category]===null?<article className="income-tile" key={category} aria-disabled="true"><i aria-hidden="true"><Icon name={incomeIcons[category]}/></i><span>{t(incomeLabels[category])}<b>—</b></span></article>:<Link href={`/me/earnings/${category}`} className="income-tile" key={category} aria-label={t(incomeLabels[category])}><i aria-hidden="true"><Icon name={incomeIcons[category]}/></i><span>{t(incomeLabels[category])}<b>{amount(data.income.categories[category])}</b></span><em aria-hidden="true">›</em></Link>)}</div>
      </section>

      <section className="member-panel" aria-labelledby="wallet-heading">
        <header><h2 id="wallet-heading">{t('wallet.title')}</h2><button type="button" className="panel-link" disabled>{t('wallet.manage')}</button></header>
        <div className="member-wallet-grid">
          <article className="wallet-card purchase-wallet"><i aria-hidden="true"><Icon name="cart"/></i><span>{t('wallet.purchase')}</span><b>{amount(data.wallets.purchase)}</b><small>{data.wallets.purchase===null?t('wallet.unavailable'):t('wallet.purchaseHint')}</small><button type="button" className="wallet-history" disabled>{t('wallet.history')} ›</button></article>
          <article className="wallet-card commission-wallet"><i aria-hidden="true"><Icon name="shop"/></i><span>{t('wallet.commission')}</span><div className="commission-balances"><p><small>{t('wallet.availableToWithdraw')}</small><b>{amount(data.wallets.commission)}</b></p></div><Link className="withdraw-button" aria-describedby="withdraw-reason" href={withdrawal.actionHref}>{t('wallet.withdrawal')}</Link><p id="withdraw-reason" className="withdraw-reason">{withdrawalReason}</p><Link className="wallet-history" href="/me/wallet/withdrawals">{t('wallet.history')} ›</Link></article>
        </div>
      </section>

      <section className="member-panel member-team" aria-labelledby="team-heading"><header><h2 id="team-heading">{t('team.title')}</h2><Link className="panel-link" href="/me/team">{t('team.view')} ›</Link></header><div className="team-summary-grid">{([['team.members','members'],['team.direct','direct'],['team.left','left'],['team.right','right']] as const).map(([label,key])=><div key={label}><span>{t(label)}</span><b>{teamCounts[key]===null?'—':t('team.people',{count:teamCounts[key]!})}</b>{previewMode&&<small>DEMO</small>}</div>)}</div></section>

      <section className="member-panel member-upgrade" aria-labelledby="upgrade-heading">
          <header><div><h2 id="upgrade-heading">👑 {t('upgrade.title')}</h2><p>{t('upgrade.heroSubtitle')}</p><p>{t('upgrade.heroHint')}</p></div><span>{previewMode?t('member.demo'):'PREVIEW / REAL DATA'}</span></header>
        <div className="member-upgrade-grid">{upgradeCards.map(card=>{
          const rank=card.rank.toUpperCase();
          return <Link href={`/me/upgrade/${card.rank}`} className={`upgrade-rank-card upgrade-rank-${card.tone}`} style={{height:'auto',minHeight:0}} aria-label={t('upgrade.open',{rank})} key={card.rank}>
            <div className="upgrade-rank-heading"><span className="upgrade-rank-emblem" aria-hidden="true">{card.symbol}</span><div><b>{card.rank==='st'||card.rank==='sst'?t(`upgrade.${card.rank}Candidate` as TranslationKey):rank}</b><small>{t(`upgrade.${card.rank}Tagline` as TranslationKey)}</small></div><i className="upgrade-rank-accent" aria-hidden="true"><Icon name={card.accentIcon as IconName}/></i></div>
            <ul>{card.benefits.map(([label,value])=><li key={label} className={label==='income.personal'?'upgrade-personal-benefit':undefined}><span className="upgrade-benefit-label"><UpgradeBenefitIcon benefit={label}/><span>{t(label as TranslationKey)}</span></span>{value&&<strong>{value.startsWith('upgrade.')?t(value as TranslationKey):value}</strong>}</li>)}</ul>
            <span className="upgrade-rank-cta">{t('upgrade.selectRank',{rank})} <Icon className="upgrade-rank-arrow" name="back"/></span>
          </Link>;
        })}</div>
      </section>

      <section className="member-panel member-tools" aria-labelledby="tools-heading"><header><h2 id="tools-heading">{t('tools.title')}</h2></header><div><Link href="/me/seller"><i aria-hidden="true"><Icon name="shop"/></i><span><b>{t('tools.seller')}</b><small>{t('tools.sellerHint')}</small></span><em aria-hidden="true">›</em></Link>{([['/me/settings','settings','tools.settings','tools.settingsHint'],['/wishlist','heart','tools.wishlist','tools.wishlistHint'],['/cart','cart','tools.cart','tools.cartHint']] as const).map(([href,icon,label,hint])=><Link href={href} key={href}><i aria-hidden="true"><Icon name={icon}/></i><span><b>{t(label as TranslationKey)}</b><small>{t(hint as TranslationKey)}</small></span><em aria-hidden="true">›</em></Link>)}</div></section>

      <section className="member-panel member-contact" aria-labelledby="contact-heading"><header><div><h2 id="contact-heading">{t('contact.title')}</h2><p>{t('contact.subtitle')}</p></div></header><div className="member-contact-grid">{([['admin','chat','https://lin.ee/6oorUAp','0621295633'],['it','laptop','https://lin.ee/5LjXFl8','0614822646']] as const).map(([team,icon,lineUrl,phone])=><article key={team}><i aria-hidden="true"><Icon name={icon}/></i><div><b>{t(`contact.${team}` as TranslationKey)}</b><small>{t(`contact.${team}Hint` as TranslationKey)}</small></div><div className="member-contact-actions"><a href={lineUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t(`contact.${team}` as TranslationKey)} LINE`}><Icon name="chat"/>{t('contact.line')}</a><a href={`tel:${phone}`} aria-label={`${t(`contact.${team}` as TranslationKey)} ${phone}`}><Icon name="phone"/>{t('contact.phone')}</a></div></article>)}</div></section>
    </main>
  </>;
}
