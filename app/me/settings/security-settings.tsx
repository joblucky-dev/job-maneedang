'use client';

import {useCallback,useEffect,useState,type FormEvent} from 'react';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {settingsText,type SettingsKey} from '../../_i18n/settings-i18n';
import {PasswordField} from '../../_auth/password-field';
import './security-password.css';
import {Icon} from '../../_social/icons';

type Session={id:string;createdAt:string;expiresAt:string;current:boolean};
type Panel='password'|'sessions'|null;

async function safeJson<T>(response:Response){
 if(!response.ok){
  let message='Request failed';
  try{const value=await response.json() as {message?:string|string[]};message=Array.isArray(value.message)?value.message.join(' · '):value.message??message}catch{}
  throw new Error(message);
 }
 return response.status===204?undefined as T:response.json() as Promise<T>;
}

export function SecuritySettings(){
 const {locale}=useLocalePreference();const t=(key:SettingsKey)=>settingsText(locale,key);
 const [panel,setPanel]=useState<Panel>(null);const [sessions,setSessions]=useState<Session[]>([]);const [loadingSessions,setLoadingSessions]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [isError,setIsError]=useState(false);

 const loadSessions=useCallback(async()=>{
  setLoadingSessions(true);setMessage('');setIsError(false);
  try{setSessions(await safeJson<Session[]>(await fetch('/api/v1/account/sessions',{credentials:'include',cache:'no-store'})))}
  catch(error){setIsError(true);setMessage(error instanceof Error?error.message:t('security.actionError'))}
  finally{setLoadingSessions(false)}
 },[locale]);

 useEffect(()=>{if(panel==='sessions')void loadSessions()},[panel,loadSessions]);

 const changePassword=async(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();if(busy)return;const form=new FormData(event.currentTarget);const currentPassword=String(form.get('currentPassword')??'');const newPassword=String(form.get('newPassword')??'');const confirmPassword=String(form.get('confirmPassword')??'');setMessage('');setIsError(false);
  if(newPassword!==confirmPassword){setIsError(true);setMessage(t('security.passwordMismatch'));return}
  setBusy(true);
  try{await safeJson(await fetch('/api/v1/account/password',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({currentPassword,newPassword})}));event.currentTarget.reset();setMessage(t('security.passwordChanged'))}
  catch(error){setIsError(true);setMessage(error instanceof Error?error.message:t('security.passwordError'))}
  finally{setBusy(false)}
 };

 const revokeOthers=async()=>{
  if(busy||!window.confirm(t('security.logoutOthersConfirm')))return;
  setBusy(true);setMessage('');setIsError(false);
  try{const result=await safeJson<{revoked:number}>(await fetch('/api/v1/account/sessions/revoke-others',{method:'POST',credentials:'include'}));if(panel==='sessions')await loadSessions();setMessage(result.revoked?t('security.logoutOthersSuccess'):t('security.noOtherSessions'))}
  catch(error){setIsError(true);setMessage(error instanceof Error?error.message:t('security.actionError'))}
  finally{setBusy(false)}
 };

 const openPanel=(next:Exclude<Panel,null>)=>{setMessage('');setIsError(false);setPanel(current=>current===next?null:next)};
 const formatDate=(value:string)=>new Intl.DateTimeFormat(locale==='th'?'th-TH-u-ca-gregory':'en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Bangkok'}).format(new Date(value));

 return <div className="security-settings">
  <button className="security-action-card" type="button" aria-expanded={panel==='password'} onClick={()=>openPanel('password')}>
   <i><Icon name="shield"/></i><span><b>{t('security.password')}</b><small>{t('security.passwordHint')}</small></span><strong aria-hidden>›</strong>
  </button>
  {panel==='password'&&<form className="settings-card security-panel" onSubmit={changePassword}>
   <div className="security-password-field"><label htmlFor="security-currentPassword">{t('security.currentPassword')}</label><PasswordField id="security-currentPassword" name="currentPassword" autoComplete="current-password" showLabel={`${locale==='th'?'แสดง':'Show'} ${t('security.currentPassword')}`} hideLabel={`${locale==='th'?'ซ่อน':'Hide'} ${t('security.currentPassword')}`}/></div>
   <div className="security-password-field"><label htmlFor="security-newPassword">{t('security.newPassword')}</label><PasswordField id="security-newPassword" name="newPassword" autoComplete="new-password" showLabel={`${locale==='th'?'แสดง':'Show'} ${t('security.newPassword')}`} hideLabel={`${locale==='th'?'ซ่อน':'Hide'} ${t('security.newPassword')}`}/></div>
   <div className="security-password-field"><label htmlFor="security-confirmPassword">{t('security.confirmPassword')}</label><PasswordField id="security-confirmPassword" name="confirmPassword" autoComplete="new-password" showLabel={`${locale==='th'?'แสดง':'Show'} ${t('security.confirmPassword')}`} hideLabel={`${locale==='th'?'ซ่อน':'Hide'} ${t('security.confirmPassword')}`}/></div>
   <button type="submit" disabled={busy}>{busy?t('security.changingPassword'):t('security.password')}</button>
  </form>}

  <button className="security-action-card" type="button" aria-expanded={panel==='sessions'} onClick={()=>openPanel('sessions')}>
   <i><Icon name="me"/></i><span><b>{t('security.sessions')}</b><small>{t('security.sessionsHint')}</small></span><strong aria-hidden>›</strong>
  </button>
  {panel==='sessions'&&<section className="settings-card security-panel session-list" aria-busy={loadingSessions}>
   {loadingSessions?<p>{t('security.sessionsLoading')}</p>:sessions.length===0?<p>{t('security.sessionsEmpty')}</p>:sessions.map(session=><article key={session.id}><div><b>{session.current?t('security.currentSession'):t('security.otherSession')}</b>{session.current&&<span>{t('security.current')}</span>}</div><small>{t('security.sessionCreated')}: {formatDate(session.createdAt)}</small><small>{t('security.sessionExpires')}: {formatDate(session.expiresAt)}</small></article>)}
  </section>}

  <button className="security-action-card" type="button" disabled={busy} onClick={()=>void revokeOthers()}>
   <i><Icon name="logout"/></i><span><b>{t('security.logoutOthers')}</b><small>{t('security.logoutOthersHint')}</small></span><strong aria-hidden>›</strong>
  </button>

  <section className="security-disabled-card" aria-disabled="true">
   <i><Icon name="shield"/></i><span><b>{t('security.2fa')}</b><em>{t('security.notAvailable')}</em><small>{t('security.2faPending')}</small></span>
  </section>
  {message&&<p className={`settings-feedback${isError?' is-error':' is-success'}`} role={isError?'alert':'status'}>{message}</p>}
 </div>;
}
