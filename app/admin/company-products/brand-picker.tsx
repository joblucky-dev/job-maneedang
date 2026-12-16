'use client';
import {useRef,useState} from 'react';
import {PickerDialog} from './picker-dialog';
import {companyProductsRequest as request} from './company-products-api';

export type BrandOption={id:string;name?:string};
export function BrandPicker({brands,partnerId,initialBrandId='',disabled=false,onCreated,onSavingChange}:{brands:BrandOption[];partnerId:string;initialBrandId?:string;disabled?:boolean;onCreated:(brand:BrandOption)=>void;onSavingChange?:(saving:boolean)=>void}){
 const [brandId,setBrandId]=useState(initialBrandId),[open,setOpen]=useState(false),[name,setName]=useState(''),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const pending=useRef(false);
 async function saveBrand(){
  if(disabled||pending.current)return;
  const value=name.normalize('NFKC').replace(/\s+/gu,' ').trim();
  if(value.length<2||value.length>120){setError('กรุณากรอกชื่อแบรนด์ 2–120 ตัวอักษร');return}
  pending.current=true;setSaving(true);onSavingChange?.(true);setError('');
  try{
   const brand=await request<BrandOption>('/api/v1/merchant/brands','POST',{partnerId,name:value,useForProduct:true});
   onCreated(brand);setBrandId(brand.id);setName('');setOpen(false);
  }catch(reason){setError(reason instanceof Error?reason.message:'สร้างแบรนด์ไม่สำเร็จ')}
  finally{pending.current=false;setSaving(false);onSavingChange?.(false)}
 }
 return <div className="company-picker">
  <div className="company-picker-row"><label>แบรนด์<select name="brandId" required value={brandId} disabled={disabled||saving} onChange={event=>setBrandId(event.target.value)}><option value="">เลือกแบรนด์</option>{brands.map(brand=><option key={brand.id} value={brand.id}>{brand.name}</option>)}</select></label><button className="secondary" type="button" disabled={disabled||saving} aria-haspopup="dialog" aria-expanded={open} onClick={()=>{setOpen(value=>!value);setError('')}}>+ เพิ่มแบรนด์</button></div>
  {open&&<PickerDialog title="เพิ่มแบรนด์ใหม่" busy={saving} onClose={()=>{setOpen(false);setError('')}}><label>ชื่อแบรนด์ใหม่<input autoComplete="off" value={name} maxLength={120} disabled={disabled||saving} onChange={event=>setName(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();event.stopPropagation();void saveBrand()}}}/></label><div className="dialog-actions"><button className="button" type="button" disabled={disabled||saving} onClick={()=>void saveBrand()}>{saving?'กำลังบันทึกแบรนด์…':'บันทึกแบรนด์'}</button><button className="secondary" type="button" disabled={saving} onClick={()=>{setOpen(false);setError('')}}>ยกเลิก</button></div>{error&&<p className="company-feedback is-error" role="alert">{error}</p>}</PickerDialog>}

 </div>;
}
