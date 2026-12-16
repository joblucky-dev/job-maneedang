'use client';

import {useCallback,useEffect,useMemo,useState,type FormEvent} from 'react';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {settingsText,type SettingsKey} from '../../_i18n/settings-i18n';

type IdentitySummary={
 id?:string;
 legalFirstName?:string|null;
 legalLastName?:string|null;
 dateOfBirth?:string|null;
 nationalIdMasked?:string|null;
 status:string;
 locked?:boolean;
 rejectionReason?:string|null;
 submittedAt?:string|null;
};
type AccountSummary={
 profile:{
  displayName:string;
  email:string|null;
  mobile:string|null;
  bio:string|null;
  bioEditable:boolean;
  emailVerificationStatus:string;
  mobileVerificationStatus:string;
 };
 identity:IdentitySummary;
};
type ProfileDraft={displayName:string;bio:string};
type IdentityDraft={legalFirstName:string;legalLastName:string;nationalId:string;dateOfBirth:string;mobile:string;email:string};
type State='loading'|'ready'|'auth'|'error';

async function safeJson<T>(response:Response){
 if(!response.ok){
  let message='Request failed';
  try{const value=await response.json() as {message?:string|string[]};message=Array.isArray(value.message)?value.message.join(' · '):value.message??message}catch{}
  throw new Error(message);
 }
 return response.json() as Promise<T>;
}

const emptyProfile:ProfileDraft={displayName:'',bio:''};
const emptyIdentity:IdentityDraft={legalFirstName:'',legalLastName:'',nationalId:'',dateOfBirth:'',mobile:'',email:''};

function identityStatusKey(status:string):SettingsKey{
 if(status==='VERIFIED')return 'settings.verified';
 if(status==='REJECTED')return 'settings.rejected';
 if(status==='MANUAL_REVIEW')return 'settings.manual';
 if(status==='PENDING')return 'settings.pending';
 return 'settings.unverified';
}

export function PersonalInformation({identityOnly=false}:{identityOnly?:boolean}={}){
 const {locale}=useLocalePreference();
 const t=(key:SettingsKey)=>settingsText(locale,key);
 const [state,setState]=useState<State>('loading');
 const [summary,setSummary]=useState<AccountSummary|null>(null);
 const [profileDraft,setProfileDraft]=useState<ProfileDraft>(emptyProfile);
 const [identityDraft,setIdentityDraft]=useState<IdentityDraft>(emptyIdentity);
 const [profileBusy,setProfileBusy]=useState(false);
 const [identityBusy,setIdentityBusy]=useState(false);
 const [confirmed,setConfirmed]=useState(false);
 const [profileMessage,setProfileMessage]=useState('');
 const [identityMessage,setIdentityMessage]=useState('');
 const [profileError,setProfileError]=useState(false);
 const [identityError,setIdentityError]=useState(false);
 const maxBirthDate=useMemo(()=>new Date().toISOString().slice(0,10),[]);

 const load=useCallback(async()=>{
  setState('loading');
  try{
   const response=await fetch('/api/v1/account',{credentials:'include',cache:'no-store'});
   if(response.status===401||response.status===403){setState('auth');return}
   const value=await safeJson<AccountSummary>(response);
   const identityLocked=Boolean(value.identity.locked||value.identity.id);
   setSummary({...value,identity:{...value.identity,locked:identityLocked}});
   setProfileDraft({displayName:value.profile.displayName??'',bio:value.profile.bio??''});
   setIdentityDraft({
    legalFirstName:identityLocked?'':value.identity.legalFirstName??'',
    legalLastName:identityLocked?'':value.identity.legalLastName??'',
    nationalId:'',
    dateOfBirth:identityLocked?'':value.identity.dateOfBirth?.slice(0,10)??'',
    mobile:value.profile.mobile??'',
    email:value.profile.email??'',
   });
   setState('ready');
  }catch{setState('error')}
 },[]);

 useEffect(()=>{void load()},[load]);

 const updateProfile=<K extends keyof ProfileDraft>(key:K,value:ProfileDraft[K])=>setProfileDraft(current=>({...current,[key]:value}));
 const updateIdentity=<K extends keyof IdentityDraft>(key:K,value:IdentityDraft[K])=>setIdentityDraft(current=>({...current,[key]:value}));

 const saveProfile=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();
  if(!summary||profileBusy)return;
  setProfileBusy(true);setProfileMessage('');setProfileError(false);
  try{
   const payload={displayName:profileDraft.displayName.trim(),...(summary.profile.bioEditable?{bio:profileDraft.bio}:{})};
   await safeJson(await fetch('/api/v1/account/profile',{method:'PATCH',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}));
   await load();
   setProfileMessage(t('profile.saveSuccess'));
  }catch{setProfileError(true);setProfileMessage(t('profile.saveError'))}
  finally{setProfileBusy(false)}
 };

 const submitIdentity=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();
  if(!summary||Boolean(summary.identity.locked)||identityBusy||!confirmed)return;
  setIdentityBusy(true);setIdentityMessage('');setIdentityError(false);
  try{
   await safeJson(await fetch('/api/v1/account/identity',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({
    legalFirstName:identityDraft.legalFirstName.trim(),legalLastName:identityDraft.legalLastName.trim(),nationalId:identityDraft.nationalId.replace(/\D/g,''),dateOfBirth:identityDraft.dateOfBirth,mobile:identityDraft.mobile.trim(),email:identityDraft.email.trim(),
   })}));
   setConfirmed(false);
   await load();
   setIdentityMessage(t('identity.submitSuccess'));
  }catch{setIdentityError(true);setIdentityMessage(t('identity.submitError'))}
  finally{setIdentityBusy(false)}
 };

 if(state==='loading')return <section className="settings-state" aria-busy="true"><p>{t('profile.loading')}</p></section>;
 if(state==='auth')return <section className="settings-state" role="alert"><h2>{t('profile.authRequired')}</h2></section>;
 if(state==='error'||!summary)return <section className="settings-state" role="alert"><h2>{t('profile.loadError')}</h2><button type="button" onClick={()=>void load()}>{t('settings.retry')}</button></section>;

 const lockedIdentity=Boolean(summary.identity.locked);
 const birthDate=summary.identity.dateOfBirth?new Intl.DateTimeFormat(locale==='th'?'th-TH':'en-GB',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(new Date(summary.identity.dateOfBirth)):'—';
 const identitySection=lockedIdentity?<section className="settings-card identity-summary-card" aria-label={t('identity.title')}>
  <header><div><h2>{t('identity.title')}</h2><p>{t('identity.lockedAfterSave')}</p></div><span className={`identity-status is-${summary.identity.status.toLowerCase()}`}>{t(identityStatusKey(summary.identity.status))}</span></header>
  <dl>
   <dt>{t('identity.firstName')}</dt><dd>{summary.identity.legalFirstName??'—'}</dd>
   <dt>{t('identity.lastName')}</dt><dd>{summary.identity.legalLastName??'—'}</dd>
   <dt>{t('identity.masked')}</dt><dd>{summary.identity.nationalIdMasked??'—'}</dd>
   <dt>{t('profile.birthDate')}</dt><dd>{birthDate}</dd>
   <dt>{t('profile.mobile')}</dt><dd>{summary.profile.mobile??'—'}</dd>
   <dt>{t('profile.email')}</dt><dd>{summary.profile.email??'—'}</dd>
  </dl>
  {summary.identity.rejectionReason&&<div className="identity-review-note"><b>{t('identity.reviewNote')}</b><p>{summary.identity.rejectionReason}</p></div>}
  <div className="identity-lock-notice"><b>{t('identity.memberLocked')}</b><p>{t('identity.contactAdmin')}</p></div>
  {identityMessage&&<p className={`settings-feedback${identityError?' is-error':' is-success'}`} role={identityError?'alert':'status'}>{identityMessage}</p>}
 </section>:<form className="settings-card identity-entry-form" onSubmit={submitIdentity}>
  <header><h2>{t('identity.title')}</h2><p>{t('identity.formIntro')}</p></header>
  <div className="identity-name-grid">
   <label>{t('identity.firstName')}<input name="legalFirstName" value={identityDraft.legalFirstName} onChange={event=>updateIdentity('legalFirstName',event.target.value)} minLength={1} maxLength={100} autoComplete="given-name" required/></label>
   <label>{t('identity.lastName')}<input name="legalLastName" value={identityDraft.legalLastName} onChange={event=>updateIdentity('legalLastName',event.target.value)} minLength={1} maxLength={100} autoComplete="family-name" required/></label>
  </div>
  <label>{t('identity.nationalId')}<input name="nationalId" value={identityDraft.nationalId} onChange={event=>updateIdentity('nationalId',event.target.value.replace(/\D/g,'').slice(0,13))} inputMode="numeric" autoComplete="off" pattern="[0-9]{13}" minLength={13} maxLength={13} required/><small>{t('identity.nationalIdHint')}</small></label>
  <label>{t('profile.birthDate')}<input name="dateOfBirth" type="date" value={identityDraft.dateOfBirth} onChange={event=>updateIdentity('dateOfBirth',event.target.value)} max={maxBirthDate} autoComplete="bday" required/></label>
  <label>{t('profile.mobile')}<input name="mobile" type="tel" value={identityDraft.mobile} onChange={event=>updateIdentity('mobile',event.target.value)} inputMode="tel" autoComplete="tel" maxLength={30} required/></label>
  <label>{t('profile.email')}<input name="email" type="email" value={identityDraft.email} onChange={event=>updateIdentity('email',event.target.value)} autoComplete="email" required/></label>
  <div className="identity-security-note"><b>{t('identity.beforeSubmit')}</b><p>{t('identity.manualReview')}</p><p>{t('identity.privacy')}</p></div>
  <label className="identity-confirm"><input type="checkbox" checked={confirmed} onChange={event=>setConfirmed(event.target.checked)} required/><span>{t('identity.confirmLock')}</span></label>
  <button type="submit" disabled={identityBusy||!confirmed}>{identityBusy?t('identity.submitting'):t('identity.submit')}</button>
  {identityMessage&&<p className={`settings-feedback${identityError?' is-error':' is-success'}`} role={identityError?'alert':'status'}>{identityMessage}</p>}
 </form>;

 if(identityOnly)return identitySection;

 return <div className="personal-information-stack">
  <form className="settings-card personal-information-form" onSubmit={saveProfile}>
   <header><h2>{t('profile.information')}</h2><p>{t('profile.profileSeparate')}</p></header>
   <label>{t('profile.displayName')}<input name="displayName" value={profileDraft.displayName} onChange={event=>updateProfile('displayName',event.target.value)} minLength={2} maxLength={100} autoComplete="name" required/></label>
   <label className={summary.profile.bioEditable?'':'is-readonly'}>{t('profile.bio')}<textarea name="bio" value={profileDraft.bio} onChange={event=>updateProfile('bio',event.target.value)} maxLength={240} readOnly={!summary.profile.bioEditable} aria-readonly={!summary.profile.bioEditable}/><small>{summary.profile.bioEditable?t('profile.bioHint'):t('profile.bioUnavailable')}</small></label>
   <button type="submit" disabled={profileBusy}>{profileBusy?t('profile.saving'):t('settings.save')}</button>
   {profileMessage&&<p className={`settings-feedback${profileError?' is-error':' is-success'}`} role={profileError?'alert':'status'}>{profileMessage}</p>}
  </form>
  {identitySection}
 </div>;
}
