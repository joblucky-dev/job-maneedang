'use client';

import {useCallback,useEffect,useRef,useState,type FormEvent} from 'react';
import {CategoryIcon} from '../../_social/category-icon';
import {categoryIconChoices,suggestCategoryIconKey} from '../../_social/category-icon-map';
import {AdminShell} from '../admin-shell';
import '../company-products/company-products.css';
import '../product-list/product-list.css';
import './product-categories.css';

type Category={
 id:string;slug:string;nameTh:string;nameEn:string|null;
 iconKey:string|null;sortOrder:number;status:'ACTIVE'|'INACTIVE'|'SUSPENDED';archivedAt:string|null;canEdit:boolean;
};
type Editor={id?:string;nameTh:string;nameEn:string;slug:string;iconKey?:string;previousIconKey?:string|null;sortOrder:number;status:'ACTIVE'|'INACTIVE'};
const endpoint='/api/v1/admin/categories';
const statusOf=(row:Category)=>row.archivedAt?'ARCHIVED':row.status;
const statusText:Record<string,string>={ACTIVE:'เปิดแสดง',INACTIVE:'ปิดแสดง',SUSPENDED:'ระงับ',ARCHIVED:'เก็บถาวร'};
function errorText(status:number){
 if(status===401)return 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่';
 if(status===403)return 'บัญชีนี้ไม่มีสิทธิ์จัดการหมวดหมู่สินค้าของบริษัท';
 if(status===404)return 'ไม่พบหมวดหมู่ที่แก้ไขได้ กรุณาโหลดรายการล่าสุด';
 if(status===409)return 'ชื่อหรือ Slug ซ้ำ หรือเป็นหมวดอัปเกรดตำแหน่งที่ต้องใช้รายการเดิม';
 if(status===400)return 'กรุณาตรวจชื่อ Slug และลำดับให้ถูกต้อง';
 return 'ดำเนินการไม่สำเร็จ กรุณาลองใหม่';
}

export default function ProductCategories(){
 return <AdminShell><CompanyCategories/></AdminShell>;
}

function CompanyCategories(){
 const [items,setItems]=useState<Category[]|null>(null);
 const [loadError,setLoadError]=useState('');
 const [editor,setEditor]=useState<Editor|null>(null);
 const [choosingIcon,setChoosingIcon]=useState(false);
 const [iconQuery,setIconQuery]=useState('');
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('');
 const [notice,setNotice]=useState<{text:string;error:boolean}|null>(null);
 const [busy,setBusy]=useState(false);
 const lock=useRef(false);
 const form=useRef<HTMLFormElement>(null);
 const input=useRef<HTMLInputElement>(null);
 const request=useRef<AbortController|null>(null);

 const load=useCallback(async()=>{
  request.current?.abort();
  const controller=new AbortController();
  request.current=controller;
  setItems(null);setLoadError('');
  try{
   const response=await fetch(endpoint,{credentials:'include',cache:'no-store',signal:controller.signal});
   if(!response.ok)throw new Error(errorText(response.status));
   const data:unknown=await response.json();
   if(!Array.isArray(data))throw new Error('โหลดรายการหมวดหมู่ไม่สำเร็จ');
   if(!controller.signal.aborted)setItems(data as Category[]);
  }catch(error){
   if(!controller.signal.aborted)setLoadError(error instanceof Error?error.message:'โหลดรายการหมวดหมู่ไม่สำเร็จ');
  }
 },[]);
 useEffect(()=>{void load();return()=>request.current?.abort()},[load]);
 const editing=editor!==null;
 useEffect(()=>{if(editing){form.current?.scrollIntoView({block:'nearest'});input.current?.focus()}},[editing]);

 const open=(row?:Category)=>{
  if(lock.current||!items)return;
  setNotice(null);setChoosingIcon(false);setIconQuery('');
  setEditor({id:row?.id,previousIconKey:row?.iconKey,nameTh:row?.nameTh??'',nameEn:row?.nameEn??'',slug:row?.slug??'',sortOrder:row?.sortOrder??0,status:row?.status==='INACTIVE'?'INACTIVE':'ACTIVE'});
 };
 const suggestedIcon=editor?suggestCategoryIconKey(editor.nameTh,editor.nameEn):'general';
 const displayedIcon=editor?.iconKey??(editor?.id?editor.previousIconKey:suggestedIcon);
 async function save(event:FormEvent){
  event.preventDefault();
  if(!editor||lock.current||!items)return;
  lock.current=true;setBusy(true);setNotice(null);
  try{
   const response=await fetch(editor.id?`${endpoint}/${encodeURIComponent(editor.id)}`:endpoint,{
    method:editor.id?'PATCH':'POST',credentials:'include',headers:{'content-type':'application/json'},
    body:JSON.stringify({nameTh:editor.nameTh.trim(),nameEn:editor.nameEn.trim()||null,slug:editor.slug.trim(),sortOrder:editor.sortOrder,...(editor.id?{status:editor.status,...(editor.iconKey&&{iconKey:editor.iconKey})}:{iconKey:displayedIcon})}),
   });
   if(!response.ok){
    if(response.status===401||response.status===403){setEditor(null);setItems(null);setLoadError(errorText(response.status))}
    throw new Error(errorText(response.status));
   }
   setEditor(null);setNotice({text:'บันทึกหมวดหมู่แล้ว',error:false});
   await load();
  }catch(error){
   setNotice({text:error instanceof Error?error.message:'บันทึกไม่สำเร็จ',error:true});
  }finally{lock.current=false;setBusy(false)}
 }
 const needle=query.normalize('NFKC').trim().toLocaleLowerCase();
 const visible=(items??[]).filter(row=>(!filter||statusOf(row)===filter)&&
  `${row.nameTh} ${row.nameEn??''} ${row.slug}`.normalize('NFKC').toLocaleLowerCase().includes(needle));

 return <section className="company-products-ui company-product-list product-category-admin">
  <header className="admin-page-heading"><h1>หมวดหมู่สินค้า</h1><p>{items?`แสดง ${visible.length} จาก ${items.length} หมวดหมู่`:'จัดการหมวดหมู่สินค้าของบริษัท'}</p></header>
  <div className="company-list-toolbar">
   <label>ค้นหา<input type="search" placeholder="ชื่อหรือ Slug" value={query} onChange={e=>setQuery(e.target.value)}/></label>
   <label>สถานะ<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">ทุกสถานะ</option>{Object.entries(statusText).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <button type="button" className="button" disabled={!items||busy} onClick={()=>open()}>เพิ่มหมวดหมู่</button>
  </div>
  {notice&&!editor&&<p className={`company-feedback ${notice.error?'is-error':'is-success'}`} role={notice.error?'alert':'status'}>{notice.text}</p>}
  {editor&&<form ref={form} className="panel form-grid category-edit-form" onSubmit={save}>
   <h2>{editor.id?'แก้ไขหมวดหมู่':'เพิ่มหมวดหมู่'}</h2>
   <fieldset disabled={busy||!items}>
    <label>ชื่อภาษาไทย<input ref={input} required minLength={2} maxLength={120} value={editor.nameTh} onChange={e=>setEditor({...editor,nameTh:e.target.value})}/></label>
    <label>English Name<input maxLength={120} value={editor.nameEn} onChange={e=>setEditor({...editor,nameEn:e.target.value})}/></label>
    <label>Slug<input required maxLength={120} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={editor.slug} onChange={e=>setEditor({...editor,slug:e.target.value})}/></label>
    <label>ลำดับแสดงผล<input type="number" required step="1" min="-2147483648" max="2147483647" value={editor.sortOrder} onChange={e=>setEditor({...editor,sortOrder:e.target.valueAsNumber})}/></label>
    <div className="category-icon-field">
     <span className="category-icon-preview"><CategoryIcon iconKey={displayedIcon} slug={editor.slug} nameTh={editor.nameTh} nameEn={editor.nameEn}/></span>
     <span>{editor.iconKey?'ไอคอนที่เลือก':editor.id?'ไอคอนปัจจุบัน':'ไอคอนที่แนะนำ'}</span>
     <button type="button" className="secondary" aria-expanded={choosingIcon} aria-controls="category-icon-picker" onClick={()=>setChoosingIcon(!choosingIcon)}>เลือกไอคอน</button>
    </div>
    {choosingIcon&&<section id="category-icon-picker" className="category-icon-picker" aria-label="เลือกไอคอนหมวดหมู่">
     <label>ค้นหาไอคอน<input type="search" value={iconQuery} onChange={event=>setIconQuery(event.target.value)}/></label>
     <div className="category-icon-options">
      {categoryIconChoices.filter(([key,th,en])=>`${key} ${th} ${en}`.normalize('NFKC').toLowerCase().includes(iconQuery.normalize('NFKC').trim().toLowerCase())).map(([key,th])=>
       <button key={key} type="button" className="secondary" aria-pressed={displayedIcon===key} onClick={()=>{setEditor({...editor,iconKey:key});setChoosingIcon(false);setIconQuery('')}}><CategoryIcon iconKey={key}/>{th}</button>)}
     </div>
    </section>}
    {editor.id&&<label>การแสดงผล<select value={editor.status} onChange={e=>setEditor({...editor,status:e.target.value==='ACTIVE'?'ACTIVE':'INACTIVE'})}><option value="ACTIVE">เปิดแสดง</option><option value="INACTIVE">ปิดแสดง</option></select></label>}
    {notice&&<p role="alert">{notice.text}</p>}
    <div className="actions"><button type="button" className="secondary" onClick={()=>{setEditor(null);setNotice(null)}}>ยกเลิก</button><button className="button" type="submit">{busy?'กำลังบันทึก…':'บันทึก'}</button></div>
   </fieldset>
  </form>}
  {loadError?<div role="alert"><p>{loadError}</p><button type="button" onClick={()=>void load()}>โหลดรายการอีกครั้ง</button></div>:!items?<p role="status">กำลังโหลดหมวดหมู่…</p>:!visible.length?<p role="status">ไม่พบหมวดหมู่ตามเงื่อนไข</p>:
   <div className="company-list-scroll" role="region" aria-label="ตารางหมวดหมู่สินค้า" tabIndex={0}>
    <table><thead><tr><th>ชื่อภาษาไทย</th><th>English Name</th><th>Slug</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
    <tbody>{visible.map(row=><tr key={row.id}><td><b>{row.nameTh}</b></td><td>{row.nameEn??'—'}</td><td>{row.slug}</td><td>{statusText[statusOf(row)]??row.status}</td><td>{row.canEdit?<button type="button" className="secondary" disabled={busy} onClick={()=>open(row)}>แก้ไข<span className="category-sr-only"> {row.nameTh}</span></button>:<small>อ่านอย่างเดียว</small>}</td></tr>)}</tbody></table>
   </div>}
 </section>;
}
