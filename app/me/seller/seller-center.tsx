'use client';

import Link from 'next/link';
import {useState} from 'react';
import {translate,type TranslationKey} from '../../_i18n/member-i18n';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {SubpageHeader} from '../../_social/subpage-header';
import {parseSellerCenter,type SellerApplication,type SellerCenterData,type SellerCenterInitial} from './seller-center-loader';

type FormMode='edit'|'review';

export default function SellerCenter({initial}:{initial:SellerCenterInitial}){
 const {locale}=useLocalePreference();
 const t=(key:TranslationKey)=>translate(locale,key);
 const [sessionState,setSessionState]=useState(initial.sessionState);
 const [data,setData]=useState<SellerCenterData|null>(initial.data);
 const application=data?.application??null;
 const [businessName,setBusinessName]=useState(application?.businessName??'');
 const [businessPhone,setBusinessPhone]=useState(application?.businessPhone??'');
 const [businessEmail,setBusinessEmail]=useState(application?.businessEmail??'');
 const [description,setDescription]=useState(application?.publicDescription??'');
 const [consent,setConsent]=useState(false);
 const [mode,setMode]=useState<FormMode>('edit');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');

 const readError=async(response:Response,fallback:string)=>{try{const value=await response.json() as {message?:string};return value.message||fallback}catch{return fallback}};
 const reload=async()=>{setBusy(true);setMessage('');try{const response=await fetch('/api/v1/seller/center',{credentials:'include',cache:'no-store'});if(response.status===401){setSessionState('anonymous');setData(null);return}if(response.status===403){setSessionState('denied');setData(null);return}if(!response.ok)throw new Error();const next=parseSellerCenter(await response.json());if(!next)throw new Error();setData(next);setSessionState('authenticated')}catch{setSessionState('error');setData(null)}finally{setBusy(false)}};
 const saveDraft=async(event:React.FormEvent)=>{event.preventDefault();if(busy)return;setBusy(true);setMessage('');try{const response=await fetch('/api/v1/seller/application',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({businessName,businessPhone,businessEmail:businessEmail||undefined,publicDescription:description||undefined})});if(!response.ok){setMessage(await readError(response,t('seller.saveError')));return}const next=await response.json() as SellerApplication;setData({application:{...next,businessEmail:next.businessEmail??null,publicDescription:next.publicDescription??null,reviewReason:next.reviewReason??null,partnerId:next.partnerId??null},shop:null,canManage:false,issue:null});setMode('review');setMessage(t('seller.draftSaved'))}catch{setMessage(t('seller.saveError'))}finally{setBusy(false)}};
 const submit=async()=>{const current=data?.application;if(!current||current.status!=='DRAFT'||!consent||busy)return;setBusy(true);setMessage('');try{const response=await fetch(`/api/v1/seller/application/${current.id}/submit`,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({termsVersion:'seller-core-v1',privacyVersion:'privacy-v1',consent:true})});if(!response.ok){setMessage(await readError(response,t('seller.submitError')));return}const next=await response.json() as SellerApplication;setData({application:{...next,businessEmail:next.businessEmail??null,publicDescription:next.publicDescription??null,reviewReason:next.reviewReason??null,partnerId:next.partnerId??null},shop:null,canManage:false,issue:null});setMessage(t('seller.submitted'))}catch{setMessage(t('seller.submitError'))}finally{setBusy(false)}};
 const editable=sessionState==='authenticated'&&(!application||application.status==='DRAFT'||application.status==='REJECTED');

 return <><SubpageHeader title={t('seller.title')} fallback="/me"/><main className="member-subpage seller-center-page"><header><span>PREVIEW / REAL DATA</span><h1>{t('seller.title')}</h1><p>{t('seller.subtitle')}</p></header>
  {sessionState==='anonymous'&&<section className="member-empty"><h2>{t('auth.signInRequired')}</h2><Link className="button" href="/login?returnTo=%2Fme%2Fseller">{t('auth.signIn')}</Link></section>}
  {sessionState==='denied'&&<section className="member-empty" role="alert"><h2>{t('seller.denied')}</h2><p>{t('seller.deniedHint')}</p></section>}
  {sessionState==='error'&&<section className="member-empty" role="alert"><h2>{t('seller.loadError')}</h2><p>{t('seller.tryAgain')}</p><button type="button" className="button" disabled={busy} onClick={()=>void reload()}>{t('auth.retry')}</button></section>}
  {sessionState==='authenticated'&&application?.status==='PENDING_REVIEW'&&<section className="member-empty seller-state"><span className="seller-status pending">PENDING_REVIEW</span><h2>{t('seller.pending')}</h2><p>{t('seller.pendingHint')}</p></section>}
  {sessionState==='authenticated'&&application?.status==='SUSPENDED'&&<section className="member-empty seller-state" role="alert"><span className="seller-status suspended">SUSPENDED</span><h2>{t('seller.suspended')}</h2><p>{t('seller.contact')}</p></section>}
  {sessionState==='authenticated'&&application?.status==='APPROVED'&&data?.canManage&&data.shop&&<section className="panel seller-approved-card"><span className="seller-status approved">APPROVED</span><h2>{t('seller.myStore')}</h2><p>{data.shop.publicStoreName??data.shop.businessName}</p><div className="seller-approved-actions"><Link href={`/store/${data.shop.publicSlug}`}>{t('seller.viewStore')}</Link><Link className="button" href="/merchant">{t('seller.manageStore')}</Link></div></section>}
  {sessionState==='authenticated'&&application?.status==='APPROVED'&&(!data?.canManage||!data.shop)&&<section className="member-empty seller-state" role="alert"><span className="seller-status approved">APPROVED</span><h2>{t('seller.provisioning')}</h2><p>{t(data?.issue==='STORE_OWNERSHIP_INVALID'?'seller.ownershipGap':data?.issue==='SELLER_PERMISSION_MISSING'?'seller.permissionGap':data?.issue==='STORE_UNAVAILABLE'?'seller.storeUnavailable':'seller.storeMissing')}</p></section>}
  {editable&&mode==='edit'&&<form className="panel form-grid seller-application-form" onSubmit={saveDraft}><h2 className="wide">{application?.status==='REJECTED'?t('seller.reapply'):t('seller.application')}</h2>{application?.status==='REJECTED'&&<p className="wide seller-review-reason" role="alert">{t('seller.rejectionReason')}: {application.reviewReason??t('seller.reviewFields')}</p>}<label>{t('seller.businessName')}<input required minLength={2} maxLength={160} value={businessName} onChange={event=>setBusinessName(event.target.value)}/></label><label>{t('seller.businessPhone')}<input required minLength={7} maxLength={30} value={businessPhone} onChange={event=>setBusinessPhone(event.target.value)}/></label><label>{t('seller.businessEmail')}<input type="email" value={businessEmail} onChange={event=>setBusinessEmail(event.target.value)}/></label><label className="wide">{t('seller.description')}<textarea maxLength={1000} value={description} onChange={event=>setDescription(event.target.value)}/></label><button className="button wide" disabled={busy}>{busy?t('seller.saving'):t('seller.reviewApplication')}</button>{message&&<output className="wide" role="status">{message}</output>}</form>}
  {editable&&mode==='review'&&data?.application?.status==='DRAFT'&&<section className="panel seller-application-review"><h2>{t('seller.reviewTitle')}</h2><dl><div><dt>{t('seller.businessName')}</dt><dd>{businessName}</dd></div><div><dt>{t('seller.businessPhone')}</dt><dd>{businessPhone}</dd></div><div><dt>{t('seller.businessEmail')}</dt><dd>{businessEmail||'—'}</dd></div><div><dt>{t('seller.description')}</dt><dd>{description||'—'}</dd></div></dl><label><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/> {t('seller.consent')}</label><div className="seller-review-actions"><button type="button" className="secondary" disabled={busy} onClick={()=>setMode('edit')}>{t('seller.edit')}</button><button type="button" className="button" disabled={!consent||busy} onClick={()=>void submit()}>{busy?t('seller.submitting'):t('seller.submit')}</button></div>{message&&<output role="status">{message}</output>}</section>}
 </main></>;
}
