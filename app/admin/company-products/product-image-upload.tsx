'use client';
import {useEffect,useRef,useState} from 'react';
import {companyProductsRequest as request} from './company-products-api';
export type ProductImage={id:string;originalFilename?:string|null;previewUrl:string|null;isPrimary:boolean;processingStatus:string;scanStatus?:string;moderationStatus:string};
export function ProductImageUpload({productId,skuId,imageCount,disabled,onBusyChange,onUploaded}:{productId:string;skuId?:string;imageCount?:number;disabled:boolean;onBusyChange:(busy:boolean)=>void;onUploaded:(images:ProductImage[])=>void}){
 const endpoint=`/api/v1/merchant/products/${productId}/media${skuId?`?skuId=${encodeURIComponent(skuId)}`:''}`;
 const atLimit=(imageCount??0)>=6;
 const [file,setFile]=useState<File|null>(null);const [phase,setPhase]=useState<'idle'|'uploading'|'success'|'error'>('idle');const [error,setError]=useState('');const [scanning,setScanning]=useState(false);const input=useRef<HTMLInputElement>(null);const active=useRef(false);const mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 const validation=(next:File)=>!['image/jpeg','image/png','image/webp'].includes(next.type)?'ประเภทไฟล์ไม่รองรับ กรุณาเลือก JPEG, PNG หรือ WebP':next.size>10*1024*1024?'ไฟล์มีขนาดใหญ่เกินกำหนด 10 MB':next.size===0?'ไฟล์รูปภาพว่าง':null;
 const readable=(message:string)=>/Media upload unavailable/.test(message)?'ระบบจัดเก็บรูปภาพไม่พร้อม':/security scan or processing unavailable/.test(message)?'ไม่สามารถตรวจสอบความปลอดภัยหรือประมวลผลไฟล์ได้':/failed security scan|cannot be retried safely/.test(message)?'ไฟล์ไม่ผ่านการตรวจความปลอดภัย ไม่สามารถลองไฟล์นี้ซ้ำได้':/already being processed/.test(message)?'รูปนี้กำลังประมวลผล กรุณารอสักครู่แล้วโหลดรายการเดิม':/already belongs/.test(message)?'รูปนี้มีอยู่แล้ว กรุณาตรวจรายการเดิม':/MIME|image bytes|Unsupported/.test(message)?'ประเภทหรือเนื้อหาไฟล์ไม่ถูกต้อง':message;
 async function upload(next:File){if(active.current||atLimit||disabled)return;setFile(next);const invalid=validation(next);if(invalid){setPhase('error');setError(invalid);return}active.current=true;setPhase('uploading');setError('');onBusyChange(true);setScanning(false);let checking=false;const progress=window.setInterval(async()=>{if(checking)return;checking=true;try{const rows=await request<ProductImage[]>(endpoint);if(active.current&&mounted.current&&rows.some(row=>row.originalFilename===next.name&&row.processingStatus==='PROCESSING'))setScanning(true)}catch{/* Final POST remains authoritative. */}finally{checking=false}},1500);try{const form=new FormData();form.set('file',next);const images=await request<ProductImage[]>(endpoint,'POST',form);if(!mounted.current)return;onUploaded(images);setPhase('success');}catch(cause){if(!mounted.current)return;setPhase('error');setError(readable(cause instanceof Error?cause.message:'กรุณาลองใหม่'));try{const images=await request<ProductImage[]>(endpoint);if(mounted.current)onUploaded(images)}catch{/* Keep the upload failure visible. Never retry the write automatically. */}}finally{window.clearInterval(progress);active.current=false;onBusyChange(false)}}
 const retryable=phase==='error'&&file&&!validation(file)&&!/ไม่สามารถลองไฟล์นี้|ไม่มีสิทธิ์|เข้าสู่ระบบ|กำลังประมวลผล/.test(error);
 return <div className="company-image-upload" aria-busy={phase==='uploading'} onDragOver={event=>event.preventDefault()} onDrop={event=>{
  event.preventDefault();
  if(disabled||atLimit||active.current)return;
  if(event.dataTransfer.files.length!==1){setFile(null);setError('กรุณาเพิ่มทีละ 1 รูป');setPhase('error');return}
  const next=event.dataTransfer.files[0];
  if(next)void upload(next);
 }}>
 <input ref={input} hidden type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled||atLimit||phase==='uploading'} aria-label="ไฟล์รูปสินค้า" onChange={event=>{const next=event.target.files?.[0];if(next)void upload(next)}}/>
 <div className="company-gallery-upload-controls"><span>ลากและวางรูปที่นี่ หรือ</span>
 <button type="button" className="company-image-choose" disabled={disabled||atLimit||phase==='uploading'} aria-describedby="product-image-help" onClick={()=>{if(input.current){input.current.value='';input.current.click()}}}>
  <span aria-hidden="true">＋</span> {atLimit?'ครบ 6 รูปแล้ว':'เพิ่มรูปภาพ'} <small>{imageCount??0}/6</small>
 </button></div>
 <p id="product-image-help">JPEG, PNG หรือ WebP · ไม่เกิน 10 MB ต่อไฟล์ · เพิ่มทีละรูป</p>
 <div role="status" aria-live="polite">
 {phase==='uploading'&&<><progress aria-label="กำลังอัปโหลดและตรวจไฟล์"/><p>{scanning?'กำลังตรวจความปลอดภัย':'กำลังอัปโหลด'}</p></>}
 {phase==='success'&&<p>อัปโหลดสำเร็จ</p>}
 </div>
 {phase==='error'&&<p role="alert">อัปโหลดไม่สำเร็จ — {error}</p>}
 {retryable&&<button type="button" className="secondary" disabled={disabled||atLimit} onClick={()=>void upload(file!)}>ลองอีกครั้ง</button>}
 </div>
}
