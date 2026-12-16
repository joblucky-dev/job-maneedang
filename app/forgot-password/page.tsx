'use client';

import Link from 'next/link';
import {useState,type FormEvent} from 'react';
import {translate,type TranslationKey} from '../_i18n/member-i18n';
import {useLocalePreference} from '../_i18n/locale-preference';
import {BackButton} from '../_social/subpage-header';

type State='idle'|'loading'|'accepted'|'unavailable';

export default function ForgotPassword(){
 const {locale}=useLocalePreference();
 const t=(key:TranslationKey)=>translate(locale,key);
 const [state,setState]=useState<State>('idle');
 const submit=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();if(state==='loading')return;setState('loading');
  const memberCode=String(new FormData(event.currentTarget).get('memberCode')??'').trim().toUpperCase();
  try{const response=await fetch('/api/auth/forgot-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({memberCode})});setState(response.status===202?'accepted':'unavailable')}catch{setState('unavailable')}
 };
 return <main className="auth" data-locale={locale}>
  <BackButton title={t('auth.backToLogin')} fallback="/login"/>
  <h1>{t('auth.recoveryTitle')}</h1>
  <form onSubmit={submit}>
   <label>{t('auth.memberCode')}<input name="memberCode" type="text" autoComplete="username" autoCapitalize="characters" minLength={2} maxLength={64} placeholder={t('auth.memberCodePlaceholder')} required/></label>
   <button className="button" disabled={state==='loading'} aria-busy={state==='loading'}>{state==='loading'?t('auth.sendingOtp'):t('auth.sendOtp')}</button>
  </form>
  {state==='accepted'&&<p className="notice" role="status">{t('auth.recoveryNeutral')}</p>}
  {state==='unavailable'&&<p className="notice" role="alert">{t('auth.recoveryUnavailable')}</p>}
  <p><Link href="/login">{t('auth.backToLogin')}</Link></p>
 </main>;
}
