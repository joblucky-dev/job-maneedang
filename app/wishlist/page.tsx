'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {RealProductGrid} from '../_marketplace/real-catalog';
import type {MarketProduct} from '../_marketplace/marketplace-api';
import {SubpageHeader} from '../_social/subpage-header';

export default function Wishlist(){
  const [items,setItems]=useState<MarketProduct[]|null>(null);
  const [state,setState]=useState<'loading'|'ready'|'auth'|'error'>('loading');
  useEffect(()=>{const abort=new AbortController();void fetch('/api/v1/member/wishlist',{credentials:'include',signal:abort.signal}).then(async response=>{if(response.status===401||response.status===403){setState('auth');return}if(!response.ok)throw new Error('Wishlist unavailable');setItems(await response.json() as MarketProduct[]);setState('ready')}).catch(error=>{if((error as Error).name!=='AbortError')setState('error')});return()=>abort.abort()},[]);
  return <><SubpageHeader title="รายการโปรด" fallback="/me"/><main className="market-shell"><div className="section-title"><div><span className="eyebrow">รายการสินค้าที่บันทึกไว้</span><h1>รายการโปรด</h1></div>{state==='ready'&&<span className="status">{items?.length??0} รายการ</span>}</div>{state==='loading'&&<p className="empty-state" role="status">กำลังโหลดรายการโปรด…</p>}{state==='auth'&&<section className="empty-state"><b>กรุณาเข้าสู่ระบบ</b><p>ต้องเข้าสู่ระบบสมาชิกเพื่อดูรายการโปรด</p><Link className="button" href="/login?returnTo=%2Fwishlist">เข้าสู่ระบบ</Link></section>}{state==='error'&&<section className="empty-state" role="alert"><b>โหลดรายการโปรดไม่สำเร็จ</b><p>ไม่มีการแสดงข้อมูล Demo แทนข้อมูลจริง</p></section>}{state==='ready'&&items?.length===0&&<section className="empty-state"><b>ยังไม่มีสินค้าในรายการโปรด</b><p>สินค้าที่บันทึกไว้จะแสดงที่นี่</p><Link className="button" href="/">เลือกสินค้า</Link></section>}{state==='ready'&&items&&items.length>0&&<RealProductGrid items={items}/>}</main></>;
}
