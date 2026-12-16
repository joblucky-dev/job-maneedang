'use client';
import Link from 'next/link';
import {useCallback,useEffect,useState,type FormEvent} from 'react';
import {BackButton} from '../../_social/subpage-header';

type Brand={id:string;name:string;slug:string;description:string|null;status:string;approvalStatus:string};
type Center={shop:{id:string}|null};
type State='loading'|'ready'|'auth'|'error';
const editable=(brand:Brand)=>brand.approvalStatus==='DRAFT'||brand.approvalStatus==='REVISION_REQUIRED';

export default function SellerBrands(){
  const [state,setState]=useState<State>('loading');
  const [shopId,setShopId]=useState('');
  const [brands,setBrands]=useState<Brand[]>([]);
  const [editing,setEditing]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const load=useCallback(async()=>{
    setState('loading');
    try{
      const [centerResponse,brandsResponse]=await Promise.all([
        fetch('/api/v1/seller/center',{credentials:'include'}),
        fetch('/api/v1/merchant/brands',{credentials:'include'})
      ]);
      if([centerResponse.status,brandsResponse.status].some(code=>code===401||code===403)){setState('auth');return;}
      if(!centerResponse.ok||!brandsResponse.ok)throw new Error('load failed');
      const center=await centerResponse.json() as Center;
      if(!center.shop){setState('auth');return;}
      setShopId(center.shop.id);
      setBrands(await brandsResponse.json() as Brand[]);
      setState('ready');
    }catch{setState('error');}
  },[]);
  useEffect(()=>{void load();},[load]);
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(busy)return;
    setBusy(true);setMessage('');
    const element=event.currentTarget;
    const form=new FormData(element);
    const payload={name:String(form.get('name')),description:String(form.get('description')),slug:String(form.get('slug'))};
    try{
      const response=await fetch(editing?`/api/v1/merchant/brands/${editing}`:'/api/v1/merchant/brands',{
        method:editing?'PATCH':'POST',credentials:'include',headers:{'content-type':'application/json'},
        body:JSON.stringify(editing?{name:payload.name,description:payload.description}:{...payload,partnerId:shopId})
      });
      if(!response.ok){setMessage(response.status===409?'ข้อมูลซ้ำหรือสถานะเปลี่ยน กรุณาตรวจสอบ':'บันทึกแบรนด์ไม่สำเร็จ กรุณาตรวจข้อมูลและสิทธิ์');return;}
      setEditing(null);element.reset();setMessage('บันทึกแบรนด์แล้ว');
      await load();
    }catch{setMessage('เชื่อมต่อไม่ได้ กรุณาลองใหม่');}
    finally{setBusy(false);}
  }
  async function submit(id:string){
    if(busy)return;
    setBusy(true);setMessage('');
    try{
      const response=await fetch(`/api/v1/merchant/brands/${id}/submit`,{method:'POST',credentials:'include'});
      if(!response.ok){setMessage(response.status===409?'สถานะแบรนด์เปลี่ยน กรุณาโหลดใหม่':'ส่งแบรนด์ตรวจไม่สำเร็จ');return;}
      await load();setMessage('ส่งแบรนด์เข้าคิวตรวจแล้ว');
    }catch{setMessage('เชื่อมต่อไม่ได้ กรุณาลองใหม่');}
    finally{setBusy(false);}
  }
  const current=brands.find(brand=>brand.id===editing);
  return <main className="shell">
    <BackButton title="ศูนย์ผู้ขาย" fallback="/merchant"/>
    <div className="eyebrow">REAL DATA · SELLER OWNERSHIP</div><h1>แบรนด์ของฉัน</h1>
    {state==='loading'&&<p aria-busy="true">กำลังโหลด…</p>}
    {state==='auth'&&<section className="panel" role="alert">ต้องเป็นผู้ขายที่ได้รับอนุมัติ <Link href="/me/seller">ตรวจสถานะ</Link></section>}
    {state==='error'&&<section className="panel" role="alert">โหลดแบรนด์ไม่สำเร็จ <button type="button" onClick={()=>void load()}>ลองใหม่</button></section>}
    {state==='ready'&&<>
      <section className="panel"><h2>{current?'แก้ไขแบรนด์':'เพิ่มแบรนด์'}</h2>
        <form className="form-grid" key={editing??'new'} onSubmit={event=>void save(event)}>
          <label>ชื่อแบรนด์<input name="name" defaultValue={current?.name??''} minLength={2} maxLength={120} required disabled={busy}/></label>
          {!current&&<label>Slug<input name="slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required disabled={busy}/></label>}
          <label className="wide">รายละเอียด<textarea name="description" defaultValue={current?.description??''} disabled={busy}/></label>
          <button className="button wide" disabled={busy}>{busy?'กำลังบันทึก…':'บันทึก Draft'}</button>
          {current&&<button type="button" className="wide" disabled={busy} onClick={()=>setEditing(null)}>ยกเลิกการแก้ไข</button>}
        </form>
      </section>
      <section className="panel"><h2>รายการแบรนด์</h2>
        {brands.length===0?<p>ยังไม่มีแบรนด์ของร้านนี้</p>:<div className="cards">{brands.map(brand=><article className="card" key={brand.id}>
          <h3>{brand.name}</h3><p>{brand.slug} · {brand.status} · {brand.approvalStatus}</p>
          {editable(brand)&&<div className="actions">
            <button type="button" disabled={busy} onClick={()=>setEditing(brand.id)}>แก้ไข</button>
            <button type="button" disabled={busy} onClick={()=>void submit(brand.id)}>ส่งตรวจ</button>
          </div>}
        </article>)}</div>}
      </section>
    </>}
    {message&&<p role="status">{message}</p>}
  </main>;
}
