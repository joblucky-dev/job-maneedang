'use client';
import {useEffect,useState} from 'react';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {AdminShell} from '../admin-shell';

const positions=[
 {value:'MC',th:'MC',en:'MC'},
 {value:'MD',th:'MD',en:'MD'},
 {value:'ST_CANDIDATE',th:'ว่าที่ ST',en:'ST Candidate'},
 {value:'SST_CANDIDATE',th:'ว่าที่ SST',en:'SST Candidate'},
 {value:'ST',th:'ST',en:'ST'},
 {value:'SST',th:'SST',en:'SST'},
] as const;
type Position=(typeof positions)[number]['value'];
type Member={id:string;memberCode:string;displayName:string;position:Position|null;updatedAt:string|null};
type History={previousPosition:Position|null;newPosition:Position;reason:string;actorUserId:string;idempotencyKey:string;createdAt:string};
const label=(position:Position|null,locale:string)=>position?positions.find(row=>row.value===position)?.[locale==='th'?'th':'en']??position:(locale==='th'?'ยังไม่กำหนด':'Not assigned');

function BusinessPositionsPageContent(){
 const {locale}=useLocalePreference();
 const [query,setQuery]=useState('');
 const [members,setMembers]=useState<Member[]>([]);
 const [selected,setSelected]=useState<Member|null>(null);
 const [history,setHistory]=useState<History[]>([]);
 const [position,setPosition]=useState<Position>('MC');
 const [reason,setReason]=useState('');
 const [confirmed,setConfirmed]=useState(false);
 const [loading,setLoading]=useState(false);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const t=(th:string,en:string)=>locale==='th'?th:en;

 const loadMembers=async(search:string)=>{
  if(search.trim().length<2){setMembers([]);return;}
  setLoading(true);setError('');
  try{
   const response=await fetch(`/api/v1/admin/business-positions/members?q=${encodeURIComponent(search.trim())}`,{credentials:'include',cache:'no-store'});
   if(!response.ok)throw new Error(response.status===403?'ไม่มีสิทธิ์ Corporate OWNER':'ค้นหาสมาชิกไม่สำเร็จ');
   setMembers(await response.json() as Member[]);
  }catch(cause){setError(cause instanceof Error?cause.message:'ค้นหาสมาชิกไม่สำเร็จ');setMembers([])}
  finally{setLoading(false)}
 };
 const selectMember=async(member:Member)=>{
  setSelected(member);setPosition('MC');setReason('');setConfirmed(false);setNotice('');setError('');
  try{
   const response=await fetch(`/api/v1/admin/business-positions/members/${encodeURIComponent(member.id)}/history`,{credentials:'include',cache:'no-store'});
   if(!response.ok)throw new Error('โหลดประวัติตำแหน่งไม่สำเร็จ');
   setHistory(await response.json() as History[]);
  }catch(cause){setError(cause instanceof Error?cause.message:'โหลดประวัติตำแหน่งไม่สำเร็จ');setHistory([])}
 };
 const assign=async()=>{
  if(!selected||!confirmed||reason.trim().length<10)return;
  setSaving(true);setError('');setNotice('');
  try{
   const response=await fetch(`/api/v1/admin/business-positions/members/${encodeURIComponent(selected.id)}/assignments`,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({position,expectedPosition:selected.position,reason:reason.trim(),idempotencyKey:crypto.randomUUID(),confirmed:true})});
   const body=await response.json().catch(()=>null) as {message?:string|string[];position?:Position;updatedAt?:string}|null;
   if(!response.ok)throw new Error(Array.isArray(body?.message)?body.message.join(', '):body?.message??'บันทึกตำแหน่งไม่สำเร็จ');
   const updated={...selected,position:body?.position??position,updatedAt:body?.updatedAt??new Date().toISOString()};
   setSelected(updated);setMembers(rows=>rows.map(row=>row.id===updated.id?updated:row));setPosition(updated.position??'MC');setReason('');setConfirmed(false);
   const refreshed=await fetch(`/api/v1/admin/business-positions/members/${encodeURIComponent(updated.id)}/history`,{credentials:'include',cache:'no-store'});
   if(!refreshed.ok)throw new Error('บันทึกแล้ว แต่โหลดประวัติซ้ำไม่สำเร็จ');
   setHistory(await refreshed.json() as History[]);setNotice(t('บันทึกตำแหน่งและ Audit แล้ว','Business position and audit saved.'));
  }catch(cause){setError(cause instanceof Error?cause.message:'บันทึกตำแหน่งไม่สำเร็จ')}
  finally{setSaving(false)}
 };

 useEffect(()=>{const timer=setTimeout(()=>void loadMembers(query),250);return()=>clearTimeout(timer)},[query]);
 return <>
  <div className="admin-page-heading"><span className="eyebrow">{t('Corporate OWNER','Corporate OWNER')}</span><h1>{t('ตำแหน่งธุรกิจ','Business positions')}</h1><p>{t('กำหนดตำแหน่งธุรกิจสมาชิก พร้อมบันทึกเหตุผลและประวัติการเปลี่ยนแปลง','Assign a member business position with a reason and durable change history.')}</p></div>
  <section className="panel" aria-label={t('ค้นหาสมาชิก','Find a member')}>
   <label>{t('ค้นหาด้วยรหัสสมาชิกหรือชื่อ','Search member code or name')}<input value={query} minLength={2} maxLength={80} onChange={event=>setQuery(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();void loadMembers(query)}}}/></label>
   <p>{t('ตำแหน่งธุรกิจไม่เปลี่ยนสิทธิ์ผู้ดูแลระบบ และไม่คำนวณหรือแก้ไข PV/Commission','Business positions do not grant admin access and do not calculate or change PV/commission.')}</p>
   {loading&&<p role="status">{t('กำลังค้นหา…','Searching…')}</p>}
   {error&&<p role="alert">{error}</p>}
   {members.length>0&&<div className="table-scroll"><table><thead><tr><th>{t('สมาชิก','Member')}</th><th>{t('ตำแหน่งปัจจุบัน','Current position')}</th><th>{t('เลือก','Select')}</th></tr></thead><tbody>{members.map(member=><tr key={member.id}><td>{member.displayName}<small>{member.memberCode}</small></td><td>{label(member.position,locale)}</td><td><button type="button" className="secondary" onClick={()=>void selectMember(member)}>{selected?.id===member.id?t('เลือกแล้ว','Selected'):t('เลือกสมาชิก','Select member')}</button></td></tr>)}</tbody></table></div>}
  </section>
  {selected&&<section className="panel" aria-label={t('ยืนยันตำแหน่งธุรกิจ','Confirm business position')}>
   <h2>{selected.displayName} · {selected.memberCode}</h2>
   <p>{t('ตำแหน่งก่อนเปลี่ยน','Before')}: <b>{label(selected.position,locale)}</b></p>
   <label>{t('ตำแหน่งใหม่','New position')}<select value={position} onChange={event=>setPosition(event.target.value as Position)}>{positions.map(row=><option key={row.value} value={row.value}>{locale==='th'?row.th:row.en}</option>)}</select></label>
   <label>{t('เหตุผล Leader Offer / เหตุผลการกำหนดตำแหน่ง (10–500 ตัวอักษร)','Leader Offer / position assignment reason (10–500 characters)')}<textarea minLength={10} maxLength={500} required value={reason} onChange={event=>setReason(event.target.value)}/></label>
   <label className="application-check"><input type="checkbox" checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/><span>{t('ยืนยันการเปลี่ยนตำแหน่งธุรกิจ โดยไม่เปลี่ยนสิทธิ์ Admin, PV หรือ Commission','Confirm business position only; do not change admin access, PV, or commission.')}</span></label>
   <button className="button" type="button" disabled={!confirmed||reason.trim().length<10||saving||position===selected.position} onClick={()=>void assign()}>{saving?t('กำลังบันทึก…','Saving…'):t('ยืนยันและบันทึก','Confirm and save')}</button>
   {notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}
   <h3>{t('ประวัติการเปลี่ยนตำแหน่ง','Position history')}</h3>
   {history.length===0?<p>{t('ยังไม่มีประวัติ','No position history.')}</p>:<ol>{history.map(row=><li key={row.idempotencyKey}><b>{label(row.previousPosition,locale)} → {label(row.newPosition,locale)}</b><span> · {new Date(row.createdAt).toLocaleString(locale==='th'?'th-TH':'en-US')}</span><p>{row.reason}</p></li>)}</ol>}
  </section>}
 </>;
}

export default function BusinessPositionsPage(){return <AdminShell><BusinessPositionsPageContent/></AdminShell>}
