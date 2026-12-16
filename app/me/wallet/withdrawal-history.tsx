'use client';
import Link from 'next/link';
import {useEffect,useState,type FormEvent} from 'react';
import {companyAdminRequest as request} from '../../admin/company-admin-api';

type Row={id:string;status:string;availableBefore:string;withdrawalAmount:string;availableAfter:string;reservedAmount:string;currentReservedAmount:string;companyFee:string;transferFee:string;netAmount:string;createdAt:string;transferReference:string|null;rejectionReason:string|null;transferredAt:string|null};
type Detail=Row&{events:{id:string;action:string;createdAt:string;actor:{id?:string;label:string};status:string|null;reason:string|null;transferReference:string|null}[];ledger:{reservation:{id:string;status:string;amount:string};reversal:{id:string;status:string;amount:string;originalEntryId:string}|null}};
const money=(s:string)=>new Intl.NumberFormat('th-TH',{style:'currency',currency:'THB'}).format(Number(s));
function Summary({row}:{row:Row}){return <><p>{row.id} · {row.status} · {new Date(row.createdAt).toLocaleString('th-TH')}</p><dl className="admin-withdrawal-summary">
 {Object.entries({'ยอดก่อนถอน':row.availableBefore,'ยอดถอน':row.withdrawalAmount,'ยอดหลังถอน ณ เวลาขอ':row.availableAfter,'Reserved ณ เวลาขอ':row.reservedAmount,'Reserved คงเหลือของรายการ':row.currentReservedAmount,'ค่าหัก 5%':row.companyFee,'ค่าโอน':row.transferFee,'ยอดสุทธิ':row.netAmount}).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}
 </dl><p>เลขอ้างอิง: {row.transferReference??'—'} · วันเวลาโอน: {row.transferredAt?new Date(row.transferredAt).toLocaleString('th-TH'):'—'}</p>{row.rejectionReason&&<p>เหตุผลปฏิเสธ: {row.rejectionReason}</p>}</>}
export function WithdrawalHistoryView({admin=false,id}:{admin?:boolean;id?:string}){
 const base=admin?'/api/v1/admin/withdrawals/history':'/api/v1/account/withdrawals/history';
 const [rows,setRows]=useState<Row[]>([]),[detail,setDetail]=useState<Detail|null>(null),[page,setPage]=useState(1),[hasMore,setHasMore]=useState(false),[search,setSearch]=useState(''),[status,setStatus]=useState(''),[filter,setFilter]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);setError('');setRows([]);setDetail(null);
  void request<Detail|{items:Row[];hasMore:boolean}>(id?`${base}/${encodeURIComponent(id)}`:`${base}?page=${page}${filter}`).then(data=>{if(!active)return;if('items'in data){setRows(data.items);setHasMore(data.hasMore)}else setDetail(data)}).catch(e=>{if(active)setError(e instanceof Error?e.message:'โหลดประวัติไม่สำเร็จ')}).finally(()=>{if(active)setLoading(false)});
  return ()=>{active=false};
 },[base,id,page,filter]);
 function find(e:FormEvent){e.preventDefault();setPage(1);setFilter(`&search=${encodeURIComponent(search)}${status?`&status=${status}`:''}`)}
 const href=admin?'/admin/wallet/history':'/me/wallet/withdrawals';
 return <section className="admin-withdrawal-list" style={{padding:20,overflowWrap:'anywhere'}}><h1>{admin?'ประวัติถอนเงินและ Audit':'ประวัติถอนเงินของฉัน'}</h1>
 <Link href={admin?'/admin/wallet/withdrawals':'/me/wallet/withdraw'}>{admin?'จัดการถอนเงิน':'ถอนเงิน'}</Link>
 {admin&&<Link href="/admin/wallet/audit">ค้นหา Audit</Link>}
 {!id&&<form onSubmit={find}><label>ค้นหาเลขคำขอ / เลขอ้างอิง{admin?' / รหัสสมาชิก':''}<input value={search} onChange={e=>setSearch(e.target.value)} maxLength={120}/></label><label>สถานะ<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">ทั้งหมด</option>{['REQUESTED','APPROVED','PENDING_TRANSFER','REJECTED','PAID'].map(s=><option key={s}>{s}</option>)}</select></label><button disabled={loading}>ค้นหา</button></form>}
 {loading&&<p role="status">กำลังโหลดประวัติ…</p>}{error&&<p role="alert">{error}</p>}
 {!loading&&!error&&!id&&rows.length===0&&<p>ไม่พบประวัติถอนเงิน</p>}
 {rows.map(row=><article className="admin-card" key={row.id}><Summary row={row}/>{!admin&&row.status==='PAID'&&<nav aria-label="จัดการใบเสร็จ"><Link href={`/me/wallet/withdrawals/${row.id}/receipt`}>ดูใบเสร็จ</Link><button disabled>ดาวน์โหลด PNG</button><button disabled>ดาวน์โหลด PDF</button><button disabled>แชร์ใบเสร็จ</button><small>รอแบบใบเสร็จที่อนุมัติ</small></nav>}<Link href={`${href}/${row.id}`}>ดูรายละเอียดและลำดับเหตุการณ์</Link></article>)}
 {detail&&<article className="admin-card"><Summary row={detail}/>{!admin&&detail.status==='PAID'&&<Link href={`/me/wallet/withdrawals/${detail.id}/receipt`}>ดูใบเสร็จ</Link>}<h2>ลำดับเหตุการณ์</h2><ol>{detail.events.map(event=><li key={event.id}>{new Date(event.createdAt).toLocaleString('th-TH')} · {event.action} · {event.actor.label}{event.actor.id&&` (${event.actor.id})`} · {event.status??'—'}{event.reason&&<p>เหตุผล: {event.reason}</p>}{event.transferReference&&<p>เลขอ้างอิง: {event.transferReference}</p>}</li>)}</ol><p>Ledger การจอง: {detail.ledger.reservation.id} · {detail.ledger.reservation.status} · {money(detail.ledger.reservation.amount)}</p>{detail.ledger.reversal&&<p>Ledger คืนยอด: {detail.ledger.reversal.id} · {detail.ledger.reversal.status} · {money(detail.ledger.reversal.amount)}</p>}<Link href={href}>กลับประวัติ</Link></article>}
 {!id&&<nav aria-label="หน้าประวัติ"><button disabled={loading||page===1} onClick={()=>setPage(p=>p-1)}>ก่อนหน้า</button><span> หน้า {page} </span><button disabled={loading||!hasMore} onClick={()=>setPage(p=>p+1)}>ถัดไป</button></nav>}
 </section>;
}
