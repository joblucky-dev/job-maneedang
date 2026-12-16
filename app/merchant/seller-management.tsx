'use client';

import Link from 'next/link';
import {translate,type TranslationKey} from '../_i18n/member-i18n';
import {useLocalePreference} from '../_i18n/locale-preference';
import {SubpageHeader} from '../_social/subpage-header';
import type {SellerCenterInitial} from '../me/seller/seller-center-loader';

type SellerMenuKind='brand'|'products'|'warehouse'|'orders';

function SellerMenuIcon({kind}:{kind:SellerMenuKind}){
 if(kind==='brand')return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4.5a13.5 13.5 0 1 0 0 27 13.5 13.5 0 0 0 0-27Z"/><path d="m24 11 3.1 6.2 6.9 1-5 4.8 1.2 6.8-6.2-3.2-6.2 3.2L19 23l-5-4.8 6.9-1L24 11Z" className="seller-menu-icon-cutout"/><path d="m14.5 28-2 15 8.2-5.2L24 43l3.3-5.2 8.2 5.2-2-15"/></svg>;
 if(kind==='products')return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 15h26l-2.2 27H13.2L11 15Z"/><path d="M17 16v-4a7 7 0 0 1 14 0v4M18 26c1.6 4 10.4 4 12 0" className="seller-menu-icon-line"/></svg>;
 if(kind==='warehouse')return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="m5 20 19-13 19 13v23H5V20Z"/><path d="M14 23h9v8h-9zm11 0h9v8h-9zM19 33h10v10H19z" className="seller-menu-icon-cutout"/></svg>;
 return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 5h27v26H8V5Z"/><path d="M14 12h15M14 18h12M14 24h9" className="seller-menu-icon-line"/><path d="M27 28h12l-2 9H29l-2-9Zm3 13a2 2 0 1 1-4 0m12 0a2 2 0 1 1-4 0"/></svg>;
}

function ChevronIcon(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>}

export default function SellerManagement({initial}:{initial:SellerCenterInitial}){
 const {locale}=useLocalePreference();
 const t=(key:TranslationKey)=>translate(locale,key);
 const data=initial.data,application=data?.application,shop=data?.shop;
 const approved=initial.sessionState==='authenticated'&&application?.status==='APPROVED';
 const issueKey=data?.issue==='STORE_OWNERSHIP_INVALID'?'seller.ownershipGap':data?.issue==='SELLER_PERMISSION_MISSING'?'seller.permissionGap':data?.issue==='STORE_UNAVAILABLE'?'seller.storeUnavailable':'seller.storeMissing';
 return <><SubpageHeader title={t('seller.title')} fallback="/me/seller"/><main className="member-subpage seller-management-page"><header className="seller-management-heading"><div><span>SELLER CENTER · REAL DATA</span><h1>{t('seller.title')}</h1><p>{t('seller.managementSubtitle')}</p></div>{shop&&data?.canManage&&<Link className="button" href="/merchant/products/new">+ {t('seller.addProduct')}</Link>}</header>
  {initial.sessionState==='anonymous'&&<section className="member-empty"><h2>{t('auth.signInRequired')}</h2><Link className="button" href="/login?returnTo=%2Fmerchant">{t('auth.signIn')}</Link></section>}
  {initial.sessionState==='denied'&&<section className="member-empty" role="alert"><h2>{t('seller.denied')}</h2><p>{t('seller.deniedHint')}</p></section>}
  {initial.sessionState==='error'&&<section className="member-empty" role="alert"><h2>{t('seller.loadError')}</h2><p>{t('seller.tryAgain')}</p><Link className="button" href="/merchant">{t('auth.retry')}</Link></section>}
  {approved&&(!data?.canManage||!shop)&&<section className="member-empty seller-state" role="alert"><span className="seller-status approved">APPROVED</span><h2>{t('seller.provisioning')}</h2><p>{t(issueKey)}</p></section>}
  {initial.sessionState==='authenticated'&&!approved&&!shop&&<section className="member-empty"><h2>{application?.status==='PENDING_REVIEW'?t('seller.pending'):t('seller.noApprovedStore')}</h2><p>{application?.status??t('seller.application')}</p><Link className="button" href="/me/seller">{t('seller.backToApplication')}</Link></section>}
  {shop&&data?.canManage&&<><section className="panel seller-management-store"><span className="seller-status approved">{shop.approvalStatus}</span><h2>{shop.publicStoreName??shop.businessName}</h2><div className="seller-shop-action"><p>{shop.status} · {shop.approvalStatus}</p><Link className="button" href={`/store/${shop.publicSlug}`}>{t('seller.viewStore')}</Link></div></section><section className="metrics seller-management-metrics"><div><span>{t('seller.products')}</span><b>{shop._count.products}</b></div><div><span>{t('seller.orderLines')}</span><b>{shop._count.orderItems}</b></div></section><section className="seller-management-cards" aria-label={t('seller.title')}>
   <article className="seller-menu-card seller-menu-card--brand"><Link href="/merchant/brands"><span className="seller-menu-icon"><SellerMenuIcon kind="brand"/></span><span className="seller-menu-copy"><strong>{t('seller.brands')}</strong><span>{t('seller.manageBrands')}</span><small>{t('seller.brandsDetail')}</small></span><span className="seller-menu-arrow"><ChevronIcon/></span></Link></article>
   <article className="seller-menu-card seller-menu-card--products"><Link href="/merchant/products"><span className="seller-menu-icon"><SellerMenuIcon kind="products"/></span><span className="seller-menu-copy"><strong>{t('seller.myProducts')}</strong><span>{t('seller.manageProducts')}</span><small>{t('seller.productsDetail')}</small></span><span className="seller-menu-arrow"><ChevronIcon/></span></Link></article>
   <article className="seller-menu-card seller-menu-card--warehouse"><Link href="/merchant/warehouses"><span className="seller-menu-icon"><SellerMenuIcon kind="warehouse"/></span><span className="seller-menu-copy"><strong>{t('seller.warehouses')}</strong><span>{t('seller.manageWarehouses')}</span><small>{t('seller.warehousesDetail')}</small></span><span className="seller-menu-arrow"><ChevronIcon/></span></Link></article>
   <article className="seller-menu-card seller-menu-card--orders"><Link href="/merchant/orders"><span className="seller-menu-icon"><SellerMenuIcon kind="orders"/></span><span className="seller-menu-copy"><strong>{t('seller.orders')}</strong><span>{t('seller.manageOrders')}</span><small>{t('seller.ordersDetail')}</small></span><span className="seller-menu-arrow"><ChevronIcon/></span></Link></article>
  </section></>}
 </main></>;
}
