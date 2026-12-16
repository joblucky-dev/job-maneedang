'use client';

import {useRef,useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {demoMode} from '../_preview/data-mode';
import {PreviewRegister} from '../_preview/register-preview';
import {createRegistrationSubmission,type RegistrationInput,type RegistrationState} from './registration-submit';
import {storeNewMemberSuccess} from './registration-success-state';
import {PasswordField} from '../_auth/password-field';
import {BackButton} from '../_social/subpage-header';

const api=()=>'';
export function NewRegistrationForm(){
 const router=useRouter();const [state,setState]=useState<RegistrationState>('idle');const [message,setMessage]=useState('');const submission=useRef<ReturnType<typeof createRegistrationSubmission>|null>(null);
 if(!submission.current)submission.current=createRegistrationSubmission(fetch,api());
 if(demoMode)return <PreviewRegister/>;
 const submit=async(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();const form=new FormData(event.currentTarget);const input:RegistrationInput={displayName:String(form.get('displayName')??''),phone:String(form.get('phone')??''),email:String(form.get('email')??''),password:String(form.get('password')??''),sponsorChoice:form.get('sponsorChoice')==='CODE'?'CODE':'NONE',sponsorCode:String(form.get('sponsorCode')??'')};const result=await submission.current!(input,(next,text)=>{setState(next);setMessage(text??'');});if(result.status==='created'&&storeNewMemberSuccess(window.sessionStorage,result.memberCode)){router.replace('/register/new/success');}};
 return <main className="auth register-page">
<div className="registration-brand">
<BackButton title="เลือกประเภทการสมัคร" fallback="/register"/>
</div>
<div className="preview-chip">SECURE REGISTRATION</div>
<h1>สมัครสมาชิกใหม่</h1>
<form onSubmit={submit} noValidate>
<label>ชื่อ<input name="displayName" autoComplete="name" required minLength={2} maxLength={100}/>
</label>
<label>เบอร์มือถือ<input name="phone" type="tel" autoComplete="tel" inputMode="tel" required placeholder="กรอกเบอร์มือถือ"/>
<small>กรอกเบอร์มือถือไทยที่ใช้งานได้</small>
</label>
<label>อีเมล (ไม่บังคับ)<input name="email" type="email" autoComplete="email"/>
</label>
<label htmlFor="register-password">รหัสผ่าน</label>
<PasswordField id="register-password" autoComplete="new-password"/>
<small>รหัสผ่านอย่างน้อย 6 ตัวอักษร</small>
<fieldset className="sponsor-choice production-sponsor">
<legend>ผู้แนะนำ</legend>
<label>
<input type="radio" name="sponsorChoice" value="NONE" defaultChecked/> ไม่มีผู้แนะนำ</label>
<label>
<input type="radio" name="sponsorChoice" value="CODE"/> มีผู้แนะนำ</label>
<label>รหัสผู้แนะนำ<input name="sponsorCode" placeholder="กรอกรหัสผู้แนะนำ"/>
</label>
</fieldset>{state==='error'&&<p role="alert">{message}</p>}{state==='success'&&<p role="status">{message}</p>}{state==='submitting'&&<p role="status">กำลังสร้างบัญชี กรุณารอสักครู่…</p>}<button className="button" type="submit" disabled={state==='submitting'||state==='success'} aria-busy={state==='submitting'}>{state==='submitting'?'กำลังสร้างบัญชี…':state==='success'?'สร้างบัญชีสำเร็จ':'สร้างบัญชีสมาชิก'}</button>
</form>
</main>;
}
