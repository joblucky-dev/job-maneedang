'use client';
import {FormEvent,useEffect,useRef,useState} from 'react';
import {demoMode} from '../../_preview/data-mode';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {settingsText,type SettingsKey} from '../../_i18n/settings-i18n';
import {Icon} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';

const preview=demoMode;
const allowedPhotoTypes=new Set(['image/jpeg','image/png','image/webp']);
const maxPhotoBytes=10*1024*1024;
type Summary={profile:{displayName:string;email:string|null;mobile:string|null;avatarUrl:string|null;emailVerificationStatus:string;mobileVerificationStatus:string};identity:{status:string;legalFirstName?:string;legalLastName?:string;nationalIdMasked?:string}};
type PhotoResponse={status:'EMPTY'|'PROCESSING'|'READY'|'ERROR';processingStatus:string|null;scanStatus:string|null;moderationStatus:string|null;photoUrl:string|null;updatedAt:string|null};
type PhotoState='idle'|'selected'|'uploading'|'processing'|'ready'|'error';
const empty:Summary={profile:{displayName:'',email:null,mobile:null,avatarUrl:null,emailVerificationStatus:'UNVERIFIED',mobileVerificationStatus:'UNVERIFIED'},identity:{status:'UNVERIFIED'}};
const demo:Summary={profile:{displayName:'มณีแดง ใจดี',email:'demo@example.invalid',mobile:'+66810000000',avatarUrl:null,emailVerificationStatus:'UNVERIFIED',mobileVerificationStatus:'UNVERIFIED'},identity:{status:'VERIFIED',legalFirstName:'มณีแดง',legalLastName:'ใจดี',nationalIdMasked:'1-2345-XXXXX-67-X'}};

function ProfileAvatar({src,name,alt,large=false}:{src:string|null;name:string;alt:string;large?:boolean}){
 const [failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[src]);
 const fallback=name==='—'?'MDG':name.trim().split(/\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase();
 return <div className={`profile-photo${large?' large':''}`}>{src&&!failed?<img src={src} alt={alt} onError={()=>setFailed(true)}/>:fallback}</div>;
}

export function MemberProfile(){
 const {locale}=useLocalePreference();
 const t=(key:SettingsKey)=>settingsText(locale,key);
 const [data,setData]=useState<Summary>(preview?demo:empty);
 const [lineId,setLineId]=useState(preview?'mdg-demo':'');
 const [message,setMessage]=useState('');
 const [photoMenu,setPhotoMenu]=useState(false);
 const [photoPreview,setPhotoPreview]=useState<string|null>(null);
 const [photoFile,setPhotoFile]=useState<File|null>(null);
 const [photoState,setPhotoState]=useState<PhotoState>('idle');
 const chooseInput=useRef<HTMLInputElement>(null);
 const cameraInput=useRef<HTMLInputElement>(null);

 useEffect(()=>{if(preview)return;void fetch('/api/v1/account',{credentials:'include',cache:'no-store'}).then(response=>response.ok?response.json():Promise.reject()).then(setData).catch(()=>setMessage(t('settings.comingSoon')))},[]);
 useEffect(()=>()=>{if(photoPreview?.startsWith('blob:'))URL.revokeObjectURL(photoPreview)},[photoPreview]);

 const clearSelection=()=>{
  setPhotoPreview(current=>{if(current?.startsWith('blob:'))URL.revokeObjectURL(current);return null});
  setPhotoFile(null);setPhotoState('idle');setPhotoMenu(false);setMessage('');
  if(chooseInput.current)chooseInput.current.value='';
  if(cameraInput.current)cameraInput.current.value='';
 };
 const selectPhoto=(file?:File)=>{
  setPhotoMenu(false);
  if(!file)return;
  if(!allowedPhotoTypes.has(file.type)){setPhotoState('error');setMessage(t('profile.invalidPhoto'));return}
  if(file.size<1||file.size>maxPhotoBytes){setPhotoState('error');setMessage(t('profile.photoTooLarge'));return}
  setPhotoPreview(current=>{if(current?.startsWith('blob:'))URL.revokeObjectURL(current);return URL.createObjectURL(file)});
  setPhotoFile(file);setPhotoState('selected');setMessage('');
 };
 const applyReady=(result:PhotoResponse)=>{
  if(!result.photoUrl)throw new Error('Profile photo URL unavailable');
  setData(current=>({...current,profile:{...current.profile,avatarUrl:result.photoUrl}}));
  setPhotoPreview(current=>{if(current?.startsWith('blob:'))URL.revokeObjectURL(current);return null});
  setPhotoFile(null);setPhotoState('ready');setMessage(t('profile.updated'));
 };
 const waitForReady=async()=>{
  setPhotoState('processing');setMessage(t('profile.processing'));
  for(let attempt=0;attempt<15;attempt+=1){
   await new Promise(resolve=>setTimeout(resolve,1000));
   const response=await fetch('/api/v1/account/profile-photo',{credentials:'include',cache:'no-store'});
   if(!response.ok)break;
   const state=await response.json() as PhotoResponse;
   if(state.status==='READY'){applyReady(state);return}
   if(state.status==='ERROR')break;
  }
  throw new Error('Profile photo processing did not complete');
 };
 const savePhoto=async()=>{
  if(!photoFile||photoState==='uploading'||photoState==='processing')return;
  if(preview){setMessage('DEMO / PREVIEW');return}
  setPhotoState('uploading');setMessage(t('profile.uploading'));
  try{
   const body=new FormData();body.append('file',photoFile);
   const response=await fetch('/api/v1/account/profile-photo',{method:'POST',credentials:'include',body});
   if(!response.ok)throw new Error('Profile photo upload failed');
   const result=await response.json() as PhotoResponse;
   if(result.status==='READY')applyReady(result);else if(result.status==='PROCESSING')await waitForReady();else throw new Error('Profile photo processing failed');
  }catch{setPhotoState('error');setMessage(t('profile.uploadFailed'))}
 };
 const submit=(event:FormEvent<HTMLFormElement>)=>{
  event.preventDefault();const form=new FormData(event.currentTarget);
  if(preview){setMessage('DEMO / PREVIEW');return}
  void fetch('/api/v1/account/profile',{method:'PATCH',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({displayName:form.get('displayName'),...(String(form.get('email')??'').trim()?{email:String(form.get('email')).trim()}: {})})}).then(response=>response.ok?response.json():Promise.reject()).then(()=>setMessage(t('profile.pendingVerification'))).catch(()=>setMessage(t('settings.comingSoon')));
 };

 const name=data.profile.displayName||'—';
 const image=photoPreview??data.profile.avatarUrl;
 const busy=photoState==='uploading'||photoState==='processing';
 return <main className="member-profile-page">
  <SubpageHeader title={t('profile.myProfile')} fallback="/me"/>
  {preview&&<span className="member-demo-badge">DEMO / PREVIEW</span>}
  <form className="profile-edit-card" onSubmit={submit}>
   <h2>{t('profile.information')}</h2>
   <section className={`profile-photo-control${photoFile?' is-selected':''}`} aria-label={t('profile.photo')}>
    <ProfileAvatar src={image} name={name} alt={photoFile?t('profile.newPhoto'):t('profile.photo')} large/>
    <div>
     {photoFile?<><b>{t('profile.newPhoto')}</b><small>{t('profile.formatHint')}</small><div className="profile-photo-actions">
       <button type="button" className="secondary" disabled={busy} onClick={()=>chooseInput.current?.click()}>{t('profile.chooseAnother')}</button>
       <button type="button" className="secondary" disabled={busy} onClick={clearSelection}>{t('profile.cancelPhoto')}</button>
       <button type="button" className="button" disabled={busy} onClick={()=>void savePhoto()}>{photoState==='error'?t('profile.tryAgain'):t('profile.savePhoto')}</button>
      </div></>:<>
       <button type="button" className="secondary" aria-expanded={photoMenu} onClick={()=>setPhotoMenu(value=>!value)}>{t('profile.changePhoto')}</button>
       {photoMenu&&<div className="photo-action-menu">
        <button type="button" onClick={()=>cameraInput.current?.click()}>{t('profile.takePhoto')}</button>
        <button type="button" onClick={()=>chooseInput.current?.click()}>{t('profile.choosePhoto')}</button>
       </div>}
       <small>{t('profile.formatHint')}</small>
      </>}
     {message&&<p className={`profile-photo-status${photoState==='error'?' is-error':photoState==='ready'?' is-success':''}`} role="status">{message}</p>}
     <input ref={cameraInput} aria-label={t('profile.takePhoto')} type="file" accept="image/jpeg,image/png,image/webp" capture="user" onChange={event=>selectPhoto(event.target.files?.[0])}/>
     <input ref={chooseInput} aria-label={t('profile.choosePhoto')} type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>selectPhoto(event.target.files?.[0])}/>
    </div>
   </section>
   <label>{t('profile.displayName')}<input name="displayName" key={data.profile.displayName} defaultValue={data.profile.displayName} minLength={2} required/></label>
   <label>{t('profile.mobile')}<input name="mobile" value={data.profile.mobile??''} autoComplete="tel" readOnly/><small>{t('profile.pendingVerification')}</small></label>
   <label>{t('profile.lineId')}<input value={lineId} onChange={event=>setLineId(event.target.value)} maxLength={50} disabled={!preview}/><small>{preview?'DEMO / PREVIEW':t('settings.comingSoon')}</small></label>
   <label>{t('profile.email')}<input name="email" type="email" key={data.profile.email??''} defaultValue={data.profile.email??''} autoComplete="email"/><small>{t('profile.pendingVerification')}</small></label>
   <button className="button" type="submit">{t('settings.save')}</button>
  </form>
  <section className="verified-identity-card"><h2>{t('profile.verifiedIdentity')}</h2><p>{data.identity.legalFirstName?`${data.identity.legalFirstName} ${data.identity.legalLastName}`:'—'} <span aria-label={t('profile.locked')}><Icon name="shield"/></span></p><p>{data.identity.nationalIdMasked??'—'} · {data.identity.status}</p><small>{t('profile.locked')}</small></section>
  <section className="member-benefits-card"><header><h2>{t('profile.benefits')}</h2><b>{preview?'MB':'—'}</b></header><div><p><span>{t('profile.memberPrice')}</span><strong>{preview?'฿890':'—'}</strong></p><p><span>{t('profile.pv')}</span><strong>{preview?'178':'—'}</strong></p><p><span>{t('profile.activeDays')}</span><strong>{preview?(locale==='th'?'13 วัน':'13 days'):'—'}</strong></p></div><p>{t('profile.activeUntil')}: {preview?(locale==='th'?'30/09/2026':'30 Sep 2026'):'—'}</p><button type="button" disabled>{t('profile.viewBenefits')} ›</button></section>
 </main>;
}
