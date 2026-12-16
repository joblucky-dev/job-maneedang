'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import {consumeActivationFragment,submitActivation} from './activation-contract';
export default function ActivationClient({enabled}:{enabled:boolean}){
 const router=useRouter();const [token,setToken]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');const pending=useRef(false);
 useEffect(()=>{const value=consumeActivationFragment(window.location,window.history);setToken(current=>current||value)},[]);
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(!enabled||!token||pending.current)return;
 const form=event.currentTarget;const data=new FormData(form);const password=String(data.get('password'));
 if(password!==data.get('confirm')){setMessage('รหัสผ่านทั้งสองช่องไม่ตรงกัน');return}
 pending.current=true;setBusy(true);setMessage('');
 try{await submitActivation(fetch,token,password,enabled);setToken('');form.reset();router.replace('/corporate-owner/login')}
 catch{setToken('');form.reset();setMessage('เปิดใช้บัญชีไม่สำเร็จ คำเชิญอาจไม่ถูกต้อง หมดอายุ หรือใช้แล้ว กรุณาติดต่อผู้อนุมัติเพื่อออกคำเชิญใหม่')}
 finally{pending.current=false;setBusy(false)}
 }
 return <main className="container"><section className="panel"><h1>เปิดใช้บัญชี Corporate OWNER</h1>
 {!enabled?<p role="status">การเปิดใช้บัญชียังรอการตรวจสอบตัวตนบริษัทและความพร้อมของระบบ กรุณารอคำเชิญที่ผู้อนุมัติออกให้ ไม่ต้องส่งรหัสผ่านหรือลิงก์ให้ผู้ใด</p>:<><p>ตั้งรหัสผ่านอย่างน้อย 12 ตัว รวมตัวพิมพ์ใหญ่ ตัวพิมพ์เล็ก และตัวเลข</p><form onSubmit={submit}><fieldset disabled={busy||!token}><label>รหัสผ่านใหม่<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).*" required/></label><label>ยืนยันรหัสผ่าน<input name="confirm" type="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label><button type="submit">เปิดใช้บัญชี</button></fieldset></form>{!token&&<p>กรุณาเปิดหน้านี้จากคำเชิญที่ได้รับ</p>}</>}
 {message&&<p role="alert">{message}</p>}</section></main>;
}
