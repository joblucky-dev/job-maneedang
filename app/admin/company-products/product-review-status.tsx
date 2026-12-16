'use client';
import React,{useState} from 'react';
import {requestedPvAllowed} from '../../_products/requested-pv';

export type ReviewProduct={memberBasePrice:string;requestedPv:string|null;approvalStatus:string;publicationStatus:string;skus:Array<{skuCode:string;memberBasePrice:string;requestedPv:string|null;status?:string;deletedAt?:string|null;pvReadiness?:{approvedPv:number|null;reason:string;policyVersion:string|null}}>};
export function productPvIssues(product:ReviewProduct){
 const rows=[{label:'ข้อมูลระดับสินค้า',...product},...product.skus.filter(s=>!s.deletedAt&&s.status!=='INACTIVE').map(s=>({label:`SKU ${s.skuCode}`,...s}))];
 return rows.filter(row=>!requestedPvAllowed(row.memberBasePrice,row.requestedPv)).map(row=>`${row.label}: ราคาสมาชิก ${row.memberBasePrice} บาท / PV ที่เสนอ ${row.requestedPv??'—'} ไม่ผ่านขั้นต่ำ 5 บาทต่อ PV`);
}
const reasons:Record<string,string>={NO_ACTIVE_PV_POLICY:'ยังไม่มีนโยบาย PV ที่อนุมัติและมีผลใช้งาน',NO_APPROVED_SKU_PV_RULE:'ยังไม่มีกฎ PV ของ SKU ที่ผ่านอนุมัติ',INVALID_PV_RATE:'กฎ PV ไม่ผ่านเกณฑ์ราคา',PV_RULE_MISMATCH:'PV ที่เสนอกับกฎ PV ที่อนุมัติไม่ตรงกัน'};
export function ProductReviewStatus({product,canReview,busy,onRevision}:{product:ReviewProduct;canReview:boolean;busy:boolean;onRevision:(note:string)=>void}){
 const [note,setNote]=useState('');const issues=productPvIssues(product);
 const labels:Record<string,string>={DRAFT:'ฉบับร่าง',SUBMITTED:'ส่งตรวจแล้ว',UNDER_REVIEW:'กำลังตรวจสอบ',REVISION_REQUIRED:'รอแก้ไขและส่งตรวจใหม่',APPROVED:'อนุมัติสินค้าแล้ว',REJECTED:'ไม่ผ่านการอนุมัติ'};
 return <div className="company-review-status"><p><strong>{labels[product.approvalStatus]??product.approvalStatus}</strong> · {product.publicationStatus==='PUBLISHED'?'เปิดเผยแพร่':'ยังไม่เผยแพร่บนหน้าร้าน'}</p>
 {product.approvalStatus!=='APPROVED'&&<p>สินค้ายังอยู่ในระบบ การแก้ข้อมูลสินค้าที่อนุมัติแล้วจะปิดเผยแพร่เพื่อให้ตรวจสอบใหม่</p>}
 {issues.map(issue=><p role="alert" key={issue}>{issue}</p>)}
 <p>ราคากับ PV ระดับสินค้าและแต่ละ SKU บันทึกแยกกัน กรุณาตรวจทั้งสองส่วนก่อนส่งตรวจ ค่า “PV ที่เสนอ” ยังไม่ใช่ PV พร้อมขาย</p>
 {product.skus.filter(s=>!s.deletedAt&&s.status!=='INACTIVE').map(s=><p key={s.skuCode}><b>{s.skuCode}:</b> {s.pvReadiness?.reason==='READY'?`กฎที่อนุมัติ ${s.pvReadiness.approvedPv} PV · ${s.pvReadiness.policyVersion}`:reasons[s.pvReadiness?.reason??'']??'ยังยืนยันกฎ PV ที่มีผลใช้งานไม่ได้'}</p>)}
 {product.skus.some(s=>!s.deletedAt&&s.status!=='INACTIVE'&&s.pvReadiness?.reason!=='READY')&&<p>ให้ผู้มีสิทธิ์จัดการนโยบาย PV บันทึกกฎ SKU ในฉบับร่างและอนุมัติใช้งานผ่านขั้นตอนเดิม โดยรักษากฎ SKU อื่นทั้งหมด</p>}
 {product.approvalStatus==='UNDER_REVIEW'&&(canReview?<div><p>หากต้องแก้ราคา/PV ให้ส่งกลับแก้ไขก่อน แล้วบันทึก → ส่งตรวจ → เริ่มตรวจ → อนุมัติ → เปิดขาย</p><label>เหตุผลส่งกลับแก้ไข<input value={note} onInput={event=>setNote(event.currentTarget.value)} disabled={busy} maxLength={500}/></label><button type="button" className="secondary" disabled={busy||!note.trim()} onClick={()=>onRevision(note.trim())}>ส่งกลับแก้ไข</button></div>:<p>รอผู้ตรวจสินค้าที่ได้รับสิทธิ์ หากข้อมูลผิดให้ผู้ตรวจส่งกลับแก้ไขก่อนบันทึก</p>)}
 </div>;
}
