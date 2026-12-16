'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {AdminShell} from '../../admin-shell';
import {companyAdminRequest as request} from '../../company-admin-api';
type Event={id:string;withdrawalId:string;action:string;createdAt:string;actor:{id:string|null;label:string};reason:string|null;transferReference:string|null;status:string|null};
function PageContent(){
 const [search,setSearch]=useState(''),[filter,setFilter]=useState(''),[page,setPage]=useState(1),[events,setEvents]=useState<Event[]>([]),[more,setMore]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;setLoading(true);setError('');setEvents([]);void request<{items:Event[];hasMore:boolean}>(`/api/v1/admin/withdrawals/history-audit?page=${page}&search=${encodeURIComponent(filter)}`).then(data=>{if(active){setEvents(data.items);setMore(data.hasMore)}}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});return ()=>{active=false}},[filter,page]);
 return <><section className="admin-withdrawal-list" style={{padding:20,overflowWrap:'anywhere'}}><h1>Audit การถอนเงิน</h1><Link href="/admin/wallet/history">ประวัติถอนเงิน</Link><form onSubmit={e=>{e.preventDefault();setPage(1);setFilter(search)}}><label>ค้นหาคำขอ / เหตุการณ์ / ผู้ดำเนินการ / เหตุผล / เลขอ้างอิง<input value={search} maxLength={120} onChange={e=>setSearch(e.target.value)}/></label><button disabled={loading}>ค้นหา</button></form>{loading&&<p role="status">กำลังโหลด Audit…</p>}{error&&<p role="alert">{error}</p>}{!loading&&!error&&events.length===0&&<p>ไม่พบ Audit</p>}{events.map(event=><article className="admin-card" key={event.id}><Link href={`/admin/wallet/history/${event.withdrawalId}`}>{event.withdrawalId}</Link><p>{event.action} · {new Date(event.createdAt).toLocaleString('th-TH')} · {event.actor.label} ({event.actor.id??'—'}) · {event.status??'—'}</p>{event.reason&&<p>เหตุผล: {event.reason}</p>}{event.transferReference&&<p>เลขอ้างอิง: {event.transferReference}</p>}</article>)}<nav aria-label="หน้า Audit"><button disabled={loading||page===1} onClick={()=>setPage(p=>p-1)}>ก่อนหน้า</button> หน้า {page} <button disabled={loading||!more} onClick={()=>setPage(p=>p+1)}>ถัดไป</button></nav></section></>;
}

export default function Page(){return <AdminShell><PageContent/></AdminShell>}
