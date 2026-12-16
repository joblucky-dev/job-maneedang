'use client';

import Link from 'next/link';
import {useState,type FormEvent} from 'react';
import {Icon} from '../../_social/icons';
import {BackButton} from '../../_social/subpage-header';
import {OfficialMdgLogo} from '../../_brand/official-mdg-logo';
import {CtaArrow} from '../../_social/cta-arrow';

type LegacyPosition='MC'|'MD'|'ST'|'SST';
export type LegacyInput={oldMemberCode:string;oldPosition:LegacyPosition;phone:string;fullName:string;ownershipConfirmed:boolean};
type VerifiedLegacyMember={oldMemberCode:string;oldPosition:LegacyPosition;fullName:string;legacyStatus:string;verificationToken:string};
type Step='form'|'review'|'success';

export function legacyInputError(input:LegacyInput){
 if(input.oldMemberCode.trim().length<2)return 'กรุณากรอกรหัสสมาชิกเดิม';
 if(!['MC','MD','ST','SST'].includes(input.oldPosition))return 'กรุณาเลือกตำแหน่งเดิม';
 if(!/^(?:0[689]\d{8}|(?:\+?66)[689]\d{8})$/.test(input.phone.replace(/[\s().-]/g,'')))return 'กรุณากรอกเบอร์มือถือให้ถูกต้อง';
 if(input.fullName.trim().length<2)return 'กรุณากรอกชื่อ - นามสกุล';
 if(!input.ownershipConfirmed)return 'กรุณายืนยันว่าข้อมูลเป็นของคุณ';
 return null;
}

export function LegacyApplication(){
 const [step,setStep]=useState<Step>('form');const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [verified,setVerified]=useState<VerifiedLegacyMember|null>(null);
 const [input,setInput]=useState<LegacyInput>({oldMemberCode:'',oldPosition:'MC',phone:'',fullName:'',ownershipConfirmed:false});
 const verify=async(event:FormEvent)=>{event.preventDefault();const validation=legacyInputError(input);if(validation){setMessage(validation);return;}setBusy(true);setMessage('');try{const response=await fetch('/api/auth/legacy-member/verify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});if(!response.ok){setMessage(response.status===503?'ยังไม่สามารถตรวจสอบสมาชิกเดิมได้ เนื่องจากยังไม่มีแหล่งข้อมูลสมาชิกเดิมที่ได้รับอนุมัติ':'ไม่สามารถตรวจสอบข้อมูลได้ กรุณาตรวจสอบข้อมูลหรือติดต่อเจ้าหน้าที่');return;}const data=await response.json() as VerifiedLegacyMember;setVerified(data);setStep('review');}catch{setMessage('เชื่อมต่อระบบตรวจสอบไม่ได้ กรุณาลองใหม่ภายหลัง');}finally{setBusy(false);}};
 const submit=async()=>{if(!verified)return;setBusy(true);setMessage('');try{const response=await fetch('/api/auth/legacy-member/applications',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({verificationToken:verified.verificationToken,applicationConfirmed:true})});if(!response.ok){setMessage(response.status===503?'ระบบยังไม่สามารถบันทึกใบสมัครสมาชิกเดิมได้':'ส่งใบสมัครไม่สำเร็จ กรุณาลองใหม่');return;}setStep('success');}catch{setMessage('เชื่อมต่อระบบสมัครไม่ได้ กรุณาลองใหม่ภายหลัง');}finally{setBusy(false);}};
 return <main className="registration-flow legacy-application-page">
<header className="registration-brand">
<BackButton title="เลือกประเภทการสมัคร" fallback="/register"/>
<OfficialMdgLogo className="registration-logo"/>
<span>
<b>มณีแดง</b>
<small>โอกาสดีๆ เพื่อทุกคน</small>
</span>
</header>{step!=='success'&&<ol className="legacy-progress">
<li className={step==='form'?'active':'complete'}>
<b>{step==='form'?'1':'✓'}</b>
<span>กรอกข้อมูล</span>
</li>
<li className={step==='review'?'active':''}>
<b>2</b>
<span>ตรวจสอบ</span>
</li>
<li>
<b>3</b>
<span>เสร็จสิ้น</span>
</li>
</ol>}{step==='form'&&<>
<header className="legacy-title">
<h1>สมาชิกเดิม ย้ายเข้าระบบ</h1>
<p>กรอกเฉพาะข้อมูลที่จำเป็นเพื่อให้ Server ตรวจสอบกับข้อมูลสมาชิกเดิม</p>
</header>
<form className="legacy-form" onSubmit={verify} noValidate>
<label>รหัสสมาชิกเดิม <span>*</span>
<input value={input.oldMemberCode} onChange={event=>setInput({...input,oldMemberCode:event.target.value.toUpperCase()})} autoComplete="off" required/>
</label>
<label>ตำแหน่งเดิม <span>*</span>
<select value={input.oldPosition} onChange={event=>setInput({...input,oldPosition:event.target.value as LegacyPosition})}>
<option value="MC">MC</option>
<option value="MD">MD</option>
<option value="ST">ST</option>
<option value="SST">SST</option>
</select>
</label>
<label>เบอร์โทรศัพท์ <span>*</span>
<input type="tel" inputMode="tel" value={input.phone} onChange={event=>setInput({...input,phone:event.target.value})} autoComplete="tel" required/>
</label>
<label>ชื่อ - นามสกุล <span>*</span>
<input value={input.fullName} onChange={event=>setInput({...input,fullName:event.target.value})} autoComplete="name" required/>
</label>
<label className="legacy-confirm">
<input type="checkbox" checked={input.ownershipConfirmed} onChange={event=>setInput({...input,ownershipConfirmed:event.target.checked})}/>
<span>ข้าพเจ้ายืนยันว่าข้อมูลข้างต้นเป็นข้อมูลสมาชิกเดิมของข้าพเจ้า</span>
</label>{message&&<p className="legacy-error" role="alert">{message}</p>}<button className="legacy-primary" type="submit" disabled={busy}>
<Icon name="search"/>{busy?'กำลังตรวจสอบ…':'ตรวจสอบข้อมูลสมาชิกเดิม'}</button>
</form>
</>}{step==='review'&&verified&&<>
<header className="legacy-title">
<h1>ตรวจสอบข้อมูล</h1>
<p>กรุณาตรวจสอบข้อมูลที่พบจากระบบเดิมก่อนยืนยันการสมัคร</p>
</header>
<section className="legacy-review">
<h2>ข้อมูลที่พบจากระบบเดิม</h2>
<dl>
<div>
<dt>รหัสสมาชิกเดิม</dt>
<dd>{verified.oldMemberCode}</dd>
</div>
<div>
<dt>ชื่อ - นามสกุล</dt>
<dd>{verified.fullName}</dd>
</div>
<div>
<dt>ตำแหน่งเดิม</dt>
<dd>{verified.oldPosition}</dd>
</div>
<div>
<dt>สถานะเดิม</dt>
<dd>{verified.legacyStatus}</dd>
</div>
</dl>
</section>{message&&<p className="legacy-error" role="alert">{message}</p>}<div className="legacy-review-actions">
<button type="button" onClick={()=>{setStep('form');setMessage('')}}>แก้ไขข้อมูล</button>
<button className="legacy-primary" type="button" disabled={busy} onClick={submit}>
<Icon name="send"/>{busy?'กำลังส่ง…':'ยืนยันการสมัคร'}</button>
</div>
</>}{step==='success'&&verified&&<section className="legacy-success">
<span className="legacy-success-icon">
<Icon name="check"/>
</span>
<h1>ส่งใบสมัครสำเร็จ</h1>
<p>เราได้รับข้อมูลของคุณแล้ว ขั้นตอนต่อไปคือการซื้อสินค้าเพื่อเปิดสิทธิ์</p>
<div className="legacy-waiting">
<b>สถานะปัจจุบัน</b>
<strong>รอเปิดสิทธิ์</strong>
</div>
<dl>
<div>
<dt>รหัสสมาชิกเดิม</dt>
<dd>{verified.oldMemberCode}</dd>
</div>
<div>
<dt>ชื่อ</dt>
<dd>{verified.fullName}</dd>
</div>
<div>
<dt>ตำแหน่งเดิม</dt>
<dd>{verified.oldPosition}</dd>
</div>
</dl>
<Link className="legacy-primary" href="/register/legacy/activation">
<Icon name="cart"/>เปิดสิทธิ์เข้าสู่ธุรกิจ <CtaArrow/>
</Link>
<small>ระบบจะพาคุณไปยังตะกร้าสินค้าสำหรับการเปิดสิทธิ์สมาชิกเดิม</small>
</section>}</main>;
}
