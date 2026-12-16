'use client';
import {useRef,useState} from 'react';
import {PickerDialog} from './picker-dialog';
import {COMPANY_CATEGORY_CREATION_AVAILABLE} from '../admin-release-readiness';
import {companyProductsRequest as request} from './company-products-api';

export type CategoryOption={id:string;nameTh?:string};
export function CategoryPicker({categories,partnerId,initialCategoryId='',disabled=false,onCreated,onSavingChange}:{categories:CategoryOption[];partnerId:string;initialCategoryId?:string;disabled?:boolean;onCreated:(category:CategoryOption,options?:CategoryOption[])=>void;onSavingChange?:(saving:boolean)=>void}){
 const [categoryId,setCategoryId]=useState(initialCategoryId),[open,setOpen]=useState(false),[name,setName]=useState(''),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const pending=useRef(false);
 async function saveCategory(){
  if(!COMPANY_CATEGORY_CREATION_AVAILABLE||disabled||pending.current)return;
  const value=name.normalize('NFC').replace(/\s+/gu,' ').trim();
  if(value.length<2||value.length>120){setError('กรุณากรอกชื่อหมวดหมู่ 2–120 ตัวอักษร');return}
  pending.current=true;setSaving(true);onSavingChange?.(true);setError('');
  try{
   const category=await request<CategoryOption>('/api/v1/merchant/categories','POST',{partnerId,nameTh:value});
   const options=await request<CategoryOption[]>(`/api/v1/merchant/categories?partnerId=${encodeURIComponent(partnerId)}`).catch(()=>undefined);
   onCreated(category,options);setCategoryId(category.id);setName('');setOpen(false);
  }catch(reason){setError(reason instanceof Error?reason.message:'สร้างหมวดหมู่ไม่สำเร็จ')}
  finally{pending.current=false;setSaving(false);onSavingChange?.(false)}
 }
 return <div className="company-picker">
  <div className="company-picker-row"><label>หมวดหมู่<select name="categoryId" required value={categoryId} disabled={disabled||saving} onChange={event=>setCategoryId(event.target.value)}><option value="">เลือกหมวดหมู่</option>{categories.map(category=><option key={category.id} value={category.id}>{category.nameTh}</option>)}</select></label><button className="secondary" type="button" disabled={!COMPANY_CATEGORY_CREATION_AVAILABLE||disabled||saving} aria-haspopup="dialog" aria-expanded={open} onClick={()=>{setOpen(value=>!value);setError('')}}>+ เพิ่มหมวดหมู่</button></div>
  {!COMPANY_CATEGORY_CREATION_AVAILABLE&&<p className="company-field-hint">ขณะนี้เลือกได้จากหมวดหมู่ที่มีอยู่ การเพิ่มหมวดหมู่ใหม่ยังไม่เปิดใช้งาน</p>}
  {COMPANY_CATEGORY_CREATION_AVAILABLE&&open&&<PickerDialog title="เพิ่มหมวดหมู่" busy={saving} onClose={()=>{setOpen(false);setError('')}}><label>ชื่อหมวดหมู่<input autoComplete="off" value={name} maxLength={120} disabled={disabled||saving} onChange={event=>setName(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();event.stopPropagation();void saveCategory()}}}/></label><div className="dialog-actions"><button className="button" type="button" disabled={disabled||saving} onClick={()=>void saveCategory()}>{saving?'กำลังบันทึกหมวดหมู่…':'บันทึกหมวดหมู่'}</button><button className="secondary" type="button" disabled={saving} onClick={()=>{setOpen(false);setError('')}}>ยกเลิก</button></div>{error&&<p className="company-feedback is-error" role="alert">{error}</p>}</PickerDialog>}

 </div>;
}
