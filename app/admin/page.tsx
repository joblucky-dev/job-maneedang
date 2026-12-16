'use client';
import {useEffect,useState} from 'react';
import {AdminShell,useAdminAccess} from './admin-shell';
import {Icon,type IconName} from '../_social/icons';
import './dashboard.css';

const positions=['MB','MC','MD','ST','SST'] as const;
const periods=['รายวัน','รายสัปดาห์','รายเดือน','รายปี'] as const;
const unavailable='รายงานยอดขายยังไม่พร้อมใช้งาน';
export default function Admin(){return <AdminShell><Dashboard/></AdminShell>}
function Dashboard(){
 const owner=useAdminAccess()==='owner';
 const [published,setPublished]=useState<number|null>(null);
 const [status,setStatus]=useState<'loading'|'ready'|'error'|'unavailable'>('loading');
 const [refresh,setRefresh]=useState(0);
 const [period,setPeriod]=useState<typeof periods[number]>('รายวัน');
 const [from,setFrom]=useState(''),[to,setTo]=useState('');
 const invalid=Boolean(from&&to&&from>to);
 useEffect(()=>{
  if(!owner){setStatus('unavailable');setPublished(null);return}
  const controller=new AbortController();setStatus('loading');setPublished(null);
  fetch('/api/v1/admin/company-products',{credentials:'include',cache:'no-store',signal:controller.signal}).then(async r=>{
   if(!r.ok)throw new Error('catalog unavailable');const data=await r.json();
   if(!data.partnerId||!Array.isArray(data.products))throw new Error('scoped catalog unavailable');
   setPublished(data.products.filter((p:{publicationStatus:string})=>p.publicationStatus==='PUBLISHED').length);setStatus('ready');
  }).catch(e=>{if(e.name!=='AbortError')setStatus('error')});return()=>controller.abort();
 },[owner,refresh]);
 const cards:{label:string;value:string;note:string;icon:IconName;tone:string}[]=[
  ...(owner?[
   {label:'ยอดขายวันนี้',value:'—',note:'รายงานยอดขายยังไม่พร้อมใช้งาน',icon:'card' as IconName,tone:'green'},
   {label:'ยอดขายเดือนนี้',value:'—',note:'รายงานยอดขายยังไม่พร้อมใช้งาน',icon:'cart' as IconName,tone:'blue'},
  ]:[]),
  {label:'สมาชิกใหม่วันนี้',value:'—',note:'ยังไม่มีข้อมูลสมาชิกบริษัทที่ยืนยันได้',icon:'users',tone:'purple'},
  {label:'สินค้าที่เผยแพร่',value:published===null?'—':`${published.toLocaleString('th-TH')} รายการ`,note:status==='loading'?'กำลังโหลด…':status==='error'?'โหลดข้อมูลไม่สำเร็จ':status==='ready'?'สินค้าที่เผยแพร่ในบริษัทของคุณ':'ยังไม่พร้อมใช้งาน',icon:'packageCheck',tone:'orange'},
 ];
 return <main className="mdg-dashboard">
  <header className="mdg-dashboard-heading"><div><h1>แดชบอร์ดผู้ดูแลระบบ</h1><p>ภาพรวมการดำเนินงานของบริษัท</p></div><button type="button" onClick={()=>setRefresh(x=>x+1)} aria-label="โหลดข้อมูลแดชบอร์ดใหม่"><Icon name="more"/> โหลดใหม่</button></header>
  <section className="mdg-metrics" aria-label="ภาพรวมวันนี้">{cards.map(c=><article className={`mdg-metric tone-${c.tone}`} key={c.label}><span className="mdg-metric-icon"><Icon name={c.icon}/></span><h2>{c.label}</h2><strong>{c.value}</strong><p role={c.label==='สินค้าที่เผยแพร่'?(status==='error'?'alert':'status'):undefined}>{c.note}</p></article>)}</section>
  <section className="mdg-orders mdg-panel" aria-labelledby="orders-title"><div className="mdg-orders-total"><Icon name="cart"/><div><h2 id="orders-title">คำสั่งซื้อวันนี้</h2><strong>— <small>ออเดอร์</small></strong></div></div><div className="mdg-order-periods">{['คำสั่งซื้อ 7 วัน','คำสั่งซื้อ 30 วัน','คำสั่งซื้อเดือนนี้'].map(x=><div key={x}><span>{x}</span><strong>—</strong></div>)}</div><details className="mdg-order-history"><summary>ดูคำสั่งซื้อย้อนหลัง</summary><div className="mdg-date-fields"><label>ตั้งแต่วันที่<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>ถึงวันที่<input type="date" value={to} min={from||undefined} onChange={e=>setTo(e.target.value)}/></label></div>{invalid?<p role="alert">วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น</p>:<p role="status">รายงานคำสั่งซื้อย้อนหลังของบริษัทยังไม่พร้อมใช้งาน</p>}</details></section>
  {owner&&<section className="mdg-panel mdg-sales" aria-labelledby="sales-title"><div className="mdg-panel-heading"><h2 id="sales-title"><Icon name="feed"/> กราฟยอดขาย</h2><div role="group" aria-label="ช่วงกราฟยอดขาย" className="mdg-periods">{periods.map(p=><button key={p} aria-pressed={p===period} onClick={()=>setPeriod(p)}>{p}</button>)}</div></div><div className="mdg-chart-empty" role="status"><Icon name="feed"/><strong>ยังไม่มีข้อมูลยอดขาย{period}</strong><p>{unavailable}</p><p>จะแสดงกราฟเมื่อได้รับข้อมูลจริง ไม่มีการแทนข้อมูลที่ขาดด้วยศูนย์</p></div></section>}
  <section className="mdg-panel mdg-members" aria-labelledby="members-title"><h2 id="members-title"><Icon name="users"/> สมาชิกใหม่แยกตามตำแหน่ง <small>(วันนี้)</small></h2><div className="mdg-position-grid">{positions.map((rank,i)=><article className={`mdg-position rank-${i}`} key={rank}><h3>{rank}</h3><strong>—</strong><span>คน/วัน</span></article>)}</div><p role="status">เครื่องหมาย — หมายถึงยังไม่มีข้อมูลสมาชิกบริษัทที่ยืนยันได้ ไม่ใช่ยอดเท่ากับศูนย์</p></section>
 </main>;
}

