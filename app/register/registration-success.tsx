'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {Icon} from '../_social/icons';
import {readNewMemberSuccess} from './registration-success-state';

export function NewRegistrationSuccess(){
 const router=useRouter();const codeRef=useRef<HTMLOutputElement>(null);const [memberCode,setMemberCode]=useState('');const [copyMessage,setCopyMessage]=useState('');
 useEffect(()=>{const success=readNewMemberSuccess(window.sessionStorage);if(!success){router.replace('/register/new');return;}setMemberCode(success.memberCode)},[router]);
 const copy=async()=>{if(!memberCode)return;try{await navigator.clipboard.writeText(memberCode);setCopyMessage('คัดลอกรหัสสมาชิกแล้ว')}catch{codeRef.current?.focus();setCopyMessage('กรุณาแตะค้างที่รหัสสมาชิกเพื่อคัดลอก')}};
 if(!memberCode)return <main className="registration-flow new-member-success-page"><p className="new-member-success-loading" role="status">กำลังตรวจสอบข้อมูลการสมัคร…</p></main>;
 return <main className="registration-flow new-member-success-page">
  <section className="new-member-success" aria-labelledby="new-member-success-title">
   <span className="new-member-success-icon" aria-hidden="true"><Icon name="check"/></span>
   <h1 id="new-member-success-title">สมัครสมาชิกสำเร็จ</h1>
   <p className="new-member-welcome">ยินดีต้อนรับสู่มณีแดง</p>
   <div className="new-member-code-card">
    <span>รหัสสมาชิกของคุณ</span>
    <output ref={codeRef} tabIndex={0} aria-label={`รหัสสมาชิก ${memberCode}`}>{memberCode}</output>
    <p>กรุณาจดจำรหัสสมาชิกนี้<br/>คุณจะใช้รหัสสมาชิกและรหัสผ่านเพื่อเข้าสู่ระบบ</p>
   </div>
   <button className="legacy-secondary new-member-copy" type="button" onClick={()=>void copy()}>คัดลอกรหัสสมาชิก</button>
   {copyMessage&&<p className="new-member-copy-feedback" role="status">{copyMessage}</p>}
   <Link className="legacy-primary" href="/login?returnTo=%2Fme">เข้าสู่ระบบ</Link>
   <Link className="new-member-home" href="/">กลับหน้าแรก</Link>
  </section>
 </main>;
}
