'use client';
import {useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {OfficialMdgLogo} from '../../_brand/official-mdg-logo';
import {BackButton} from '../../_social/subpage-header';
import {PasswordField} from '../../_auth/password-field';
import {CtaArrow} from '../../_social/cta-arrow';
import {Icon} from '../../_social/icons';
import {corporateLoginError} from './login-response';
export default function CorporateOwnerLogin(){
 const router=useRouter();const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(busy)return;const form=new FormData(event.currentTarget);setBusy(true);setMessage('');try{
  const response=await fetch('/api/auth/corporate-owner/login',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({email:String(form.get('email')),password:String(form.get('password'))})});
  if(!response.ok)throw new Error(corporateLoginError(response.status));
  router.replace('/admin');router.refresh();
 }catch(error){setMessage(error instanceof Error?error.message:'เชื่อมต่อไม่สำเร็จ')}finally{setBusy(false)}}
 return <main className="auth-login-page">
  <BackButton title="เข้าสู่ระบบเจ้าของบริษัท" fallback="/"/>
  <header className="auth-official-brand"><OfficialMdgLogo/><span><b>มณีแดง</b><small>MDG Back Office</small></span></header>
  <div className="member-direct-login--page"><section className="member-direct-login-card" aria-labelledby="owner-login-title">
   <header><i aria-hidden="true"><Icon name="shield"/></i><span><h1 id="owner-login-title" style={{fontSize:'1.3rem',lineHeight:1.35,margin:0}}>เข้าสู่ระบบเจ้าของบริษัท</h1><p>Corporate OWNER</p></span></header>
   <p>ใช้บัญชีบริหารบริษัทที่ได้รับอนุมัติ</p>
   <form onSubmit={submit}><fieldset disabled={busy} style={{border:0,padding:0,margin:0,minWidth:0,display:'grid',gap:12}}>
    <label>อีเมล<input name="email" type="email" autoComplete="username" placeholder="กรอกอีเมลเจ้าของบริษัท" required/></label>
    <label htmlFor="owner-login-password">รหัสผ่าน</label><PasswordField id="owner-login-password" autoComplete="current-password" minLength={1} placeholder="กรอกรหัสผ่าน"/>
    {message&&<p className="member-login-error-message" role="alert">{message}</p>}
    <button className="button member-direct-login-submit" type="submit" disabled={busy} aria-busy={busy}>{busy?'กำลังเข้าสู่ระบบ…':'เข้าสู่ระบบ'}<CtaArrow/></button>
   </fieldset></form>
  </section></div>
 </main>;
}
