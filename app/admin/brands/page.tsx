'use client';
import {useCallback,useEffect,useState} from 'react';
import {AdminShell} from '../admin-shell';

type Brand={id:string;name:string;slug:string;description:string|null;status:string;approvalStatus:string;partner:{id:string;businessName:string}};
type State='loading'|'ready'|'auth'|'error';
export default function AdminBrands(){
  const [state,setState]=useState<State>('loading');
  const [brands,setBrands]=useState<Brand[]>([]);
  const [notes,setNotes]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState<string|null>(null);
  const [message,setMessage]=useState('');
  const load=useCallback(async()=>{
    setState('loading');
    try{
      const response=await fetch('/api/v1/admin/brands/review',{credentials:'include'});
      if(response.status===401||response.status===403){setState('auth');return;}
      if(!response.ok)throw new Error('load failed');
      setBrands(await response.json() as Brand[]);setState('ready');
    }catch{setState('error');}
  },[]);
  useEffect(()=>{void load();},[load]);
  async function review(brand:Brand,action:'start-review'|'approve'|'reject'){
    if(busy)return;
    setBusy(brand.id);setMessage('');
    try{
      const response=await fetch(`/api/v1/admin/brands/${brand.id}/${action}`,{
        method:'POST',credentials:'include',headers:{'content-type':'application/json'},
        body:JSON.stringify({note:notes[brand.id]?.trim()||undefined})
      });
      if(!response.ok){setMessage(response.status===409?'สถานะแบรนด์เปลี่ยน กรุณาโหลดใหม่':response.status===403?'ไม่มีสิทธิ์ตรวจแบรนด์':'ตรวจแบรนด์ไม่สำเร็จ');return;}
      await load();setMessage('บันทึกผลตรวจแบรนด์แล้ว');
    }catch{setMessage('เชื่อมต่อไม่ได้ กรุณาลองใหม่');}
    finally{setBusy(null);}
  }
  return <AdminShell><div className="admin-page-heading"><span className="eyebrow">REAL DATA · BRAND REVIEW</span><h1>Brand Review</h1><p>ตรวจแบรนด์ของร้านก่อนใช้สร้างสินค้า</p></div>
    {state==='loading'&&<p aria-busy="true">กำลังโหลด…</p>}
    {state==='auth'&&<p role="alert">ต้องใช้สิทธิ์ Admin ตรวจแบรนด์</p>}
    {state==='error'&&<p role="alert">โหลดคิวแบรนด์ไม่สำเร็จ <button type="button" onClick={()=>void load()}>ลองใหม่</button></p>}
    {state==='ready'&&(brands.length===0?<section className="admin-preview-empty"><h2>ไม่มีแบรนด์ที่รอตรวจ</h2></section>:
      <section className="admin-category-list">{brands.map(brand=><article key={brand.id}>
        <div><b>{brand.name}</b><span>{brand.partner.businessName} · {brand.slug} · {brand.approvalStatus}</span>
          {brand.description&&<p>{brand.description}</p>}
          <label>เหตุผล/หมายเหตุ<input value={notes[brand.id]??''} onChange={event=>setNotes(current=>({...current,[brand.id]:event.target.value}))} disabled={busy!==null}/></label>
        </div>
        <div className="actions">
          {brand.approvalStatus==='SUBMITTED'&&<button type="button" disabled={busy!==null} onClick={()=>void review(brand,'start-review')}>เริ่มตรวจ</button>}
          {brand.approvalStatus==='UNDER_REVIEW'&&<>
            <button type="button" disabled={busy!==null} onClick={()=>void review(brand,'approve')}>อนุมัติ</button>
            <button type="button" disabled={busy!==null||(notes[brand.id]?.trim().length??0)<2} onClick={()=>void review(brand,'reject')}>ไม่อนุมัติ</button>
          </>}
        </div>
      </article>)}</section>)}
    {message&&<p role="status">{message}</p>}
  </AdminShell>;
}
