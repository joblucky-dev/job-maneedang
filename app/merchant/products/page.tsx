'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';const api=()=>'';
import {BackButton} from '../../_social/subpage-header';
import {productReviewStatusView} from './product-review-status';
import {useLocalePreference} from '../../_i18n/locale-preference';
type Product={id:string;name:string;slug:string;approvalStatus:string;publicationStatus:string;media?:Array<{id:string;isPrimary:boolean;mediaAsset?:{processingStatus:string;scanStatus:string;moderationStatus:string}}>} ;

function ProductImagePlaceholder(){return <span className="seller-product-image-placeholder" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h16v14H4V5Zm3 10 3-3 3 3 2-2 2 2M9 9h.01"/></svg></span>}
function GearIcon(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1 1.4 1.1-2 3.4-1.7-.7-.2-.1a8 8 0 0 1-2.1 1.2l-.3 1.9h-4l-.3-1.9A8 8 0 0 1 8 18.8l-1.8.8-2-3.4 1.5-1.2A8 8 0 0 1 5.6 12a8 8 0 0 1 .1-1L4.2 9.8l2-3.4 1.8.8A8 8 0 0 1 10.3 6l.3-1.9h4l.3 1.9A8 8 0 0 1 17 7.2l1.8-.8 2 3.4-1.5 1.2a8 8 0 0 1 .1 4Z"/></svg>}
function ChevronIcon(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>}

export default function SellerProducts(){
 const {locale}=useLocalePreference();
 const [items,setItems]=useState<Product[]>([]);
 const [state,setState]=useState<'loading'|'ready'|'auth'|'error'>('loading');
 useEffect(()=>{void fetch(api()+'/api/v1/merchant/products',{credentials:'include',cache:'no-store'}).then(async r=>{if(r.status===401||r.status===403){setState('auth');return}if(!r.ok)throw new Error();setItems(await r.json() as Product[]);setState('ready')}).catch(()=>setState('error'))},[]);
 return <main className="shell seller-products-page"><BackButton title="ศูนย์ผู้ขาย" fallback="/merchant"/><h1>สินค้าของฉัน</h1><Link className="button seller-add-product" href="/merchant/products/new">+ เพิ่มสินค้า</Link>{state==='loading'&&<p aria-busy="true">กำลังโหลด…</p>}{state==='auth'&&<p role="alert">ไม่มีสิทธิ์ Seller</p>}{state==='error'&&<p role="alert">โหลดสินค้าไม่สำเร็จ</p>}{state==='ready'&&(items.length?<section className="seller-product-list" aria-label="รายการสินค้าของฉัน">{items.map(x=>{const primary=x.media?.find(m=>m.isPrimary&&m.mediaAsset?.processingStatus==='READY');const review=productReviewStatusView(x.approvalStatus,locale);const canEdit=['DRAFT','REVISION_REQUIRED','APPROVED'].includes(x.approvalStatus);return <article className="seller-product-card" key={x.id}><div className="seller-product-image">{primary?<img src={`/api/v1/product-media/owned/${primary.id}/card`} alt={x.name} width="320" height="320"/>:<ProductImagePlaceholder/>}</div><div className="seller-product-info"><h2>{x.name}</h2><div className="seller-product-statuses" aria-label="สถานะสินค้า"><Link href={`/merchant/products/${x.id}/status`} className={`is-${review.tone}`}>{review.label}</Link><span className={x.publicationStatus==='PUBLISHED'?'is-positive':''}>{x.publicationStatus==='PUBLISHED'?(locale==='th'?'เปิดขาย':'On sale'):(locale==='th'?'ปิดขาย':'Not on sale')}</span></div></div><Link className="seller-product-cta" href={canEdit?`/merchant/products/${x.id}`:`/merchant/products/${x.id}/status`}><GearIcon/><span>{canEdit?(locale==='th'?'จัดการสินค้าและรูป':'Manage Product and Images'):(locale==='th'?'ดูสถานะสินค้า':'View Product Status')}</span><ChevronIcon/></Link></article>})}</section>:<section className="panel"><h2>ยังไม่มีสินค้า</h2><p>เริ่มจากการสร้าง Draft แล้วส่งให้ Admin ตรวจ</p></section>)}</main>
}
