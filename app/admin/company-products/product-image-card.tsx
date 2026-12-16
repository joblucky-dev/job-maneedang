'use client';
import {useRef} from 'react';
import type {ProductImage} from './product-image-upload';

export function ProductImageCard({image,position,count,disabled,onMove,onPrimary,onRemove,onApprove}:{
 image:ProductImage;position:number;count:number;disabled:boolean;
 onMove:(offset:number)=>void;onPrimary:()=>void;onRemove:()=>void;onApprove?:()=>void;
}){
 const preview=useRef<HTMLDialogElement>(null);
 const safe=image.processingStatus==='READY'&&image.scanStatus==='CLEAN';
 const status=image.processingStatus==='FAILED'||image.moderationStatus==='REJECTED'?'ไม่ผ่านการตรวจ':safe&&image.moderationStatus==='APPROVED'?'พร้อมใช้งาน':'กำลังตรวจสอบ';
 const title=`รูปสินค้าที่ ${position}`;
 return <article className={image.isPrimary?'company-gallery-card is-primary':'company-gallery-card'} aria-label={title}>
  {image.isPrimary&&<b className="company-gallery-primary">รูปหลัก</b>}
  {image.previewUrl?<button className="company-gallery-frame" type="button" aria-label={`ดู${title}แบบเต็ม`} onClick={()=>preview.current?.showModal()}>
   <img src={image.previewUrl} alt={title} loading="lazy"/>
  </button>:<div className="company-gallery-frame">ยังไม่มีภาพตัวอย่าง</div>}
  <div className="company-gallery-badges"><span className={status==='พร้อมใช้งาน'?'is-ready':undefined}>{status}</span></div>
  <div className="company-gallery-actions">
   <button type="button" disabled={disabled||image.isPrimary||!safe} onClick={onPrimary}>ตั้งเป็นรูปหลัก</button>
   <button type="button" disabled={disabled} onClick={onRemove} aria-label={`ลบ${title}`}>ลบรูป</button>
   <button type="button" disabled={disabled||position===1} onClick={()=>onMove(-1)} aria-label={`เลื่อน${title}ไปก่อนหน้า`}>←</button>
   <button type="button" disabled={disabled||position===count} onClick={()=>onMove(1)} aria-label={`เลื่อน${title}ไปถัดไป`}>→</button>
   {onApprove&&<button type="button" disabled={disabled||!safe} onClick={onApprove} aria-label={`อนุมัติ${title}`}>อนุมัติ</button>}
  </div>
  {image.previewUrl&&<dialog ref={preview} className="company-gallery-preview" aria-label={`ภาพตัวอย่าง ${title}`}>
   <form method="dialog"><button type="submit" autoFocus>ปิดภาพตัวอย่าง</button></form>
   <img src={image.previewUrl} alt={title} loading="lazy"/>
  </dialog>}
 </article>;
}
