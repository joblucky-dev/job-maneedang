'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {companyAdminRequest as request} from '../../admin/company-admin-api';
type Item={id:string;message:string;reason:string|null;href:string;createdAt:string};
export function WithdrawalNotifications({admin=false}:{admin?:boolean}){
 const [items,setItems]=useState<Item[]>([]),[page,setPage]=useState(1),[more,setMore]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{let live=true;setLoading(true);setError('');setItems([]);void request<{items:Item[];hasMore:boolean}>(`${admin?'/api/v1/admin/withdrawals':'/api/v1/account/withdrawals'}/notifications?page=${page}`).then(data=>{if(live){setItems(data.items);setMore(data.hasMore)}}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setLoading(false)});return ()=>{live=false}},[admin,page]);
 return <section className="admin-card" aria-label="แจ้งเตือนถอนเงิน"><h2>แจ้งเตือนถอนเงิน</h2>{loading&&<p role="status">กำลังโหลด…</p>}{error&&<p role="alert">{error}</p>}{!loading&&!error&&items.length===0&&<p>ไม่มีแจ้งเตือนถอนเงิน</p>}<ul>{items.map(item=><li key={item.id}><Link href={item.href}>{item.message}</Link><p>{new Date(item.createdAt).toLocaleString('th-TH')}{item.reason&&` · เหตุผล: ${item.reason}`}</p></li>)}</ul><button disabled={loading||page===1} onClick={()=>setPage(p=>p-1)}>ก่อนหน้า</button> หน้า {page} <button disabled={loading||!more} onClick={()=>setPage(p=>p+1)}>ถัดไป</button></section>;
}
