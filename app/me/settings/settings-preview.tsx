'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {settingsText,type SettingsKey} from '../../_i18n/settings-i18n';
import {Icon,type IconName} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';
import {BankAccounts} from './bank-accounts';
import {PersonalInformation} from './personal-information';
import {SecuritySettings} from './security-settings';
import {ShippingAddresses} from './shipping-addresses';
import {markCurrentSessionLoggedOut,revokeCurrentSession} from '../../_auth/current-session-logout';

const preview=process.env.NEXT_PUBLIC_PREVIEW_MODE==='true'&&process.env.NEXT_PUBLIC_APP_ENV==='preview';
const rows:[string,IconName,SettingsKey,SettingsKey,string?][]=[
 ['/me/settings/profile','me','settings.profile','settings.profileHint'],
 ['/me/settings/addresses','location','settings.addresses','settings.addressesHint'],
 ['/me/settings/bank','wallet','settings.bank','settings.bankHint','settings.pending'],
];
const alerts:[SettingsKey,boolean][]=[['notifications.orders',true],['notifications.payments',true],['notifications.commission',true],['notifications.rank',true],['notifications.friends',true],['notifications.chat',true],['notifications.social',true],['notifications.promotions',false],['notifications.security',true]];

function Page({title,children,real=false}:{title:SettingsKey;children:React.ReactNode;real?:boolean}){
 const {locale}=useLocalePreference();const t=(key:SettingsKey)=>settingsText(locale,key);
 return <main className="settings-page"><SubpageHeader title={t(title)} fallback="/me/settings"/>{preview&&!real&&<span className="settings-demo">{t('settings.demo')}</span>}{children}</main>;
}

export function SettingsHome(){
 const {locale}=useLocalePreference();const t=(key:SettingsKey)=>settingsText(locale,key);
 const [logoutState,setLogoutState]=useState<'idle'|'confirming'|'loading'|'error'>('idle');
 const logoutInFlight=useRef(false);const logoutConfirmButton=useRef<HTMLButtonElement>(null);
 const confirmationOpen=logoutState==='confirming'||logoutState==='loading'||logoutState==='error';
 useEffect(()=>{
  if(!confirmationOpen)return;
  if(logoutState!=='loading')logoutConfirmButton.current?.focus();
  const close=(event:KeyboardEvent)=>{if(event.key==='Escape'&&logoutState!=='loading')setLogoutState('idle')};
  document.addEventListener('keydown',close);
  return()=>document.removeEventListener('keydown',close);
 },[confirmationOpen,logoutState]);
 const logout=async()=>{
  if(logoutInFlight.current)return;
  logoutInFlight.current=true;
  setLogoutState('loading');
  try{
   await revokeCurrentSession();
   markCurrentSessionLoggedOut(window.sessionStorage);
   window.location.replace('/me');
  }catch{logoutInFlight.current=false;setLogoutState('error')}
 };
 const group=(heading:SettingsKey,items:typeof rows)=><section className="settings-group"><h2>{t(heading)}</h2><div>{items.map(([href,icon,title,hint,status])=><Link href={href} key={href}><i><Icon name={icon}/></i><span><b>{t(title)}</b><small>{t(hint)}</small></span>{status&&<em>{t(status as SettingsKey)}</em>}<strong aria-hidden>›</strong></Link>)}</div></section>;
 return <main className="settings-page"><SubpageHeader title={t('settings.title')} fallback="/me"/><section className="settings-intro"><p>{t('settings.subtitle')}</p>{preview&&<span className="settings-demo">{t('settings.demo')}</span>}</section>{group('settings.account',rows)}{group('settings.securityGroup',[[ '/me/settings/security','shield','settings.security','settings.securityHint'],['/me/settings/notifications','bell','settings.notifications','settings.notificationsHint']])}{group('settings.preferences',[[ '/me/settings/language','globe','settings.language','settings.languageHint'],['/me/settings/privacy','check','settings.privacy','settings.privacyHint']])}{group('settings.helpGroup',[[ '/me/settings/help','info','settings.help','settings.terms']])}<section className="settings-group danger"><h2>{t('settings.accountGroup')}</h2><button type="button" disabled={logoutState==='loading'} aria-busy={logoutState==='loading'} onClick={()=>setLogoutState('confirming')}><Icon name="logout"/>{logoutState==='loading'?t('settings.loggingOut'):t('settings.logout')}</button></section>{confirmationOpen&&<div className="logout-confirm-overlay" role="presentation"><section className="logout-confirm-card" role="dialog" aria-modal="true" aria-labelledby="logout-dialog-title" aria-describedby="logout-dialog-description"><Icon name="logout"/><h2 id="logout-dialog-title">{t('settings.logoutDialogTitle')}</h2><p id="logout-dialog-description">{t('settings.logoutDialogDescription')}</p>{logoutState==='error'&&<p className="settings-feedback is-error" role="alert">{t('settings.logoutError')}</p>}<div><button type="button" className="logout-cancel" disabled={logoutState==='loading'} onClick={()=>setLogoutState('idle')}>{t('settings.logoutCancel')}</button><button ref={logoutConfirmButton} type="button" className="logout-confirm" disabled={logoutState==='loading'} aria-busy={logoutState==='loading'} onClick={()=>void logout()}>{logoutState==='loading'?t('settings.loggingOut'):t('settings.logoutConfirmAction')}</button></div></section></div>}</main>;
}

export function SettingsDetail({section}:{section:string}){
 const key=section;const {locale,setLocale}=useLocalePreference();const t=(k:SettingsKey)=>settingsText(locale,k);
 if(key==='profile')return <Page title="profile.title" real><PersonalInformation/></Page>;
 if(key==='identity')return <Page title="identity.title" real><PersonalInformation identityOnly/></Page>;
 if(key==='addresses')return <Page title="address.title" real><ShippingAddresses/></Page>;
 if(key==='bank')return <Page title="bank.title" real><BankAccounts/></Page>;
 if(key==='security')return <Page title="security.title" real><SecuritySettings/></Page>;
 if(key==='notifications')return <Page title="notifications.title"><section className="settings-card toggles">{alerts.map(([label,on])=><label key={label}><span>{t(label)}</span><input type="checkbox" defaultChecked={on} disabled={label==='notifications.security'}/></label>)}<p>{t('notifications.mandatory')}</p></section></Page>;
 if(key==='language')return <Page title="language.title"><section className="settings-card language-settings"><button className={locale==='th'?'selected':''} onClick={()=>setLocale('th')} aria-pressed={locale==='th'}>{t('language.th')}<Icon name="check"/></button><button className={locale==='en'?'selected':''} onClick={()=>setLocale('en')} aria-pressed={locale==='en'}>{t('language.en')}<Icon name="check"/></button><p>{t('language.local')}</p></section></Page>;
 if(key==='privacy')return <Page title="privacy.title"><section className="settings-card settings-list"><Link href="#notice">{t('privacy.notice')}<span>›</span></Link><label><span>{t('privacy.marketing')}</span><input type="checkbox"/></label><Link href="#access">{t('privacy.access')}<span>›</span></Link><button disabled>{t('privacy.closure')}</button><p>{t('privacy.optional')}</p><p>{t('privacy.retention')}</p></section></Page>;
 if(key==='help')return <Page title="settings.help"><section className="settings-card"><h2>{t('settings.help')}</h2><p>{t('settings.comingSoon')}</p><Link href="#terms">{t('settings.terms')}</Link></section></Page>;
 return <Page title="settings.title"><section className="settings-card"><p>{t('settings.comingSoon')}</p></section></Page>;
}
