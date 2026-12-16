'use client';
import {useEffect,useState} from 'react';
import {requestedPvAllowed} from './requested-pv';
export function ProductPvFields({memberBasePrice,requestedPv,disabled=false,memberLabel='ราคาสมาชิก'}:{memberBasePrice?:string;requestedPv?:string|null;disabled?:boolean;memberLabel?:string}){
  const [base,setBase]=useState(memberBasePrice??'');const [pv,setPv]=useState(requestedPv??'');
  useEffect(()=>{setBase(memberBasePrice??'');setPv(requestedPv??'')},[memberBasePrice,requestedPv]);
  const valid=requestedPvAllowed(base,pv);
  return <><label>{memberLabel}<input name="memberBasePrice" type="number" min="0" step="0.01" required disabled={disabled} value={base} onChange={event=>setBase(event.target.value)}/></label><label>PV ที่เสนอ (เฉพาะที่ได้รับอนุมัติ)<input name="requestedPv" type="number" min="0" step="0.01" disabled={disabled} value={pv} onChange={event=>setPv(event.target.value)}/></label><p role={valid?undefined:'alert'}>{valid?'PV ผ่านเกณฑ์':'PV เกินเกณฑ์: บันทึกร่างได้ แต่ห้ามอนุมัติหรือเผยแพร่'} · ใช้ราคาสมาชิก ขั้นต่ำ 5 บาท/PV ไม่มีเพดานอัตราบาท/PV และกำหนดต่างกันได้ทุก SKU</p></>;
}
