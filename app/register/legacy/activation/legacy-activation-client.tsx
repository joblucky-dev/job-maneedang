'use client';
import Link from 'next/link';
import {useState,type FormEvent} from 'react';
import {Icon} from '../../../_social/icons';
import {BackButton} from '../../../_social/subpage-header';

type LegacySponsor={memberCode:string;displayName:string;position:string;status:string};
export type LegacyContext={id:string;status:string;oldMemberCode:string;fullName:string;phoneMasked:string;oldPosition:'MC'|'MD'|'ST'|'SST';requiredPv:string;memberCode:string|null;accountStatus:string|null;sponsor:LegacySponsor|null;order:null|{id:string;orderNumber:string;status:string;paymentStatus:string;total:string;deliveryMethod?:string;payments:Array<{id:string;method:string;status:string;amount:string}>}};
export type LegacyProduct={eligibilityId:string;product:{id:string;slug:string;name:string;imageUrl:string|null;category:{slug:string;nameTh:string;nameEn:string|null}};sku:{id:string;skuCode:string;name:string|null;stockAvailable:number;inStock:boolean;price:string;pv:number;pvConfigured:boolean;safetyStatus:string};eligible:boolean};
export type LegacyCart={id:string;status:string;type:'LEGACY_ACTIVATION';application:LegacyContext;items:Array<{id:string;quantity:number;product:{id:string;slug:string;name:string;imageUrl:string|null};sku:{id:string;skuCode:string;name:string|null;stockAvailable:number};unitPrice:string|null;unitPv:number;lineTotal:string|null;linePv:number;issue:string|null}>;itemCount:number;skuCount:number;total:string;qualifiedPv:number;requiredPv:number;missingPv:number;requirementMet:boolean;canCheckout:boolean;issues:Array<{itemId:string;code:string}>};
type ProductResponse={application:LegacyContext;items:LegacyProduct[];nextCursor:null};

export function LegacyActivationClient({initialProducts,initialCart}:{initialProducts:ProductResponse;initialCart:LegacyCart}){
 const [application,setApplication]=useState(initialProducts.application),[products,setProducts]=useState(initialProducts.items),[cart,setCart]=useState(initialCart),[keyword,setKeyword]=useState(''),[busy,setBusy]=useState(''),[message,setMessage]=useState(''),[sponsorCode,setSponsorCode]=useState(''),[sponsorCandidate,setSponsorCandidate]=useState<LegacySponsor|null>(null);const [quantities,setQuantities]=useState<Record<string,number>>({});
 const search=async(event:FormEvent)=>{event.preventDefault();setBusy('search');setMessage('');try{const response=await fetch(`/api/v1/legacy-activation/products?keyword=${encodeURIComponent(keyword.trim())}`,{credentials:'include'});if(!response.ok)throw new Error();setProducts((await response.json() as ProductResponse).items)}catch{setMessage('ค้นหาสินค้าไม่สำเร็จ กรุณาลองใหม่')}finally{setBusy('')}};
 const add=async(product:LegacyProduct)=>{const quantity=quantities[product.sku.id]??1;setBusy(product.sku.id);setMessage('');try{const response=await fetch('/api/v1/legacy-activation/cart/items',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({skuId:product.sku.id,quantity})});if(!response.ok){const body=await response.json().catch(()=>null) as {message?:string}|null;throw new Error(body?.message)}setCart(await response.json() as LegacyCart);setMessage('เพิ่มสินค้าในตะกร้าเปิดสิทธิ์แล้ว')}catch(error){setMessage(error instanceof Error&&error.message?error.message:'เพิ่มสินค้าไม่สำเร็จ')}finally{setBusy('')}};
 const lookupSponsor=async()=>{setBusy('sponsor-lookup');setMessage('');setSponsorCandidate(null);try{const response=await fetch('/api/v1/legacy-activation/sponsor/lookup',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({sponsorCode:sponsorCode.trim().toUpperCase()})});if(!response.ok)throw new Error('ไม่พบผู้แนะนำที่ใช้งานได้');setSponsorCandidate(await response.json() as LegacySponsor)}catch(error){setMessage(error instanceof Error?error.message:'ตรวจสอบผู้แนะนำไม่สำเร็จ')}finally{setBusy('')}};
 const confirmSponsor=async()=>{if(!sponsorCandidate)return;setBusy('sponsor-confirm');setMessage('');try{const response=await fetch('/api/v1/legacy-activation/sponsor/confirm',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({sponsorCode:sponsorCandidate.memberCode})});if(!response.ok)throw new Error('ยืนยันผู้แนะนำไม่สำเร็จ');const sponsor=await response.json() as LegacySponsor;const nextApplication={...application,sponsor};setApplication(nextApplication);setCart(current=>({...current,application:nextApplication}));const productResponse=await fetch('/api/v1/legacy-activation/products',{credentials:'include'});if(!productResponse.ok)throw new Error('โหลดสินค้าเปิดสิทธิ์ไม่สำเร็จ');setProducts((await productResponse.json() as ProductResponse).items);setMessage('ยืนยันผู้แนะนำเรียบร้อยแล้ว')}catch(error){setMessage(error instanceof Error?error.message:'ยืนยันผู้แนะนำไม่สำเร็จ')}finally{setBusy('')}};
 const context=application;
 const editable=context.status==='PENDING_ACTIVATION'&&cart.status==='ACTIVE'&&Boolean(context.sponsor);
 return <main className="registration-flow legacy-activation-page">
<header className="legacy-activation-header">
<BackButton title="ใบสมัครสมาชิกเดิม" fallback="/register/legacy"/>
<h1>เปิดสิทธิ์เข้าสู่ธุรกิจ</h1>
<Link href="/register/legacy/activation/cart" aria-label="ตะกร้าเปิดสิทธิ์สมาชิกเดิม">
<Icon name="cart"/>{cart.itemCount>0&&<b>{cart.itemCount}</b>}</Link>
</header>
<section className="legacy-activation-summary">
<h2>เปิดสิทธิ์สมาชิกเดิม</h2>
<dl>
<div>
<dt>ตำแหน่งเดิม</dt>
<dd>{context.oldPosition}</dd>
</div>
<div>
<dt>PV ที่ต้องการ</dt>
<dd>{Number(context.requiredPv)} PV</dd>
</div>
<div>
<dt>PV ในตะกร้าปัจจุบัน</dt>
<dd>{cart.qualifiedPv} PV</dd>
</div>
<div>
<dt>PV ที่ยังขาด</dt>
<dd>{cart.missingPv} PV</dd>
</div>
</dl>
<p>ราคากับ PV คำนวณใหม่จาก Server ทุกครั้ง และตำแหน่งมาจากข้อมูลสมาชิกเดิมที่ Admin รับรอง</p>
</section>{!context.sponsor?<section className="legacy-sponsor-card">
<h2>เลือกผู้แนะนำใหม่</h2>
<p>กรอกรหัสสมาชิก MDG ของผู้แนะนำที่ต้องการ ระบบจะตรวจสอบข้อมูลจริงจาก Server</p>
<label>รหัสผู้แนะนำ MDG *<input value={sponsorCode} onChange={event=>{setSponsorCode(event.target.value.toUpperCase());setSponsorCandidate(null)}} placeholder="MDG..." autoComplete="off"/></label>
<button className="legacy-secondary" type="button" disabled={busy==='sponsor-lookup'||sponsorCode.trim().length<4} onClick={()=>void lookupSponsor()}>{busy==='sponsor-lookup'?'กำลังตรวจสอบ…':'ตรวจสอบผู้แนะนำ'}</button>
{sponsorCandidate&&<div className="legacy-sponsor-found"><b>✓ พบผู้แนะนำ</b><dl><div><dt>รหัสสมาชิก</dt><dd>{sponsorCandidate.memberCode}</dd></div><div><dt>ชื่อ</dt><dd>{sponsorCandidate.displayName}</dd></div><div><dt>ตำแหน่ง</dt><dd>{sponsorCandidate.position}</dd></div></dl><button className="legacy-primary" type="button" disabled={busy==='sponsor-confirm'} onClick={()=>void confirmSponsor()}>{busy==='sponsor-confirm'?'กำลังยืนยัน…':'ยืนยันผู้แนะนำ'}</button></div>}
</section>:<section className="legacy-sponsor-confirmed"><span>✓ ผู้แนะนำใหม่</span><b>{context.sponsor.memberCode}</b><small>{context.sponsor.displayName} · {context.sponsor.position}</small>{editable&&<button type="button" onClick={()=>{setApplication(current=>({...current,sponsor:null}));setSponsorCode('');setSponsorCandidate(null)}}>เปลี่ยนผู้แนะนำ</button>}</section>}{!editable&&context.order&&<section className="legacy-order-resume"><b>มีคำสั่งซื้อเปิดสิทธิ์แล้ว</b><span>{context.order.orderNumber} · {context.order.paymentStatus}</span><Link className="legacy-primary" href="/register/legacy/activation/cart">ดูการชำระเงินและสถานะ</Link></section>}
{context.sponsor&&<><form className="legacy-product-search" onSubmit={search}>
<Icon name="search"/>
<input value={keyword} onChange={event=>setKeyword(event.target.value)} placeholder="ค้นหาชื่อสินค้า SKU หรือหมวดหมู่"/>
<button disabled={busy==='search'}>{busy==='search'?'กำลังค้นหา…':'ค้นหา'}</button>
</form>{message&&<p className="legacy-flow-message" role="status">{message}</p>}<section className="legacy-activation-products">
<header>
<h2>รายการสินค้าสำหรับเปิดสิทธิ์</h2>
<span>{products.length} สินค้า</span>
</header>{products.length?<div className="legacy-product-grid">{products.map(product=>
<article key={product.sku.id} className="legacy-product-card">{product.product.imageUrl?<img src={product.product.imageUrl} alt=""/>:<span className="legacy-product-placeholder">
<Icon name="packageCheck"/>
</span>}<div>
<small>{product.product.category.nameTh}</small>
<h3>{product.product.name}</h3>
<p>SKU: {product.sku.skuCode}</p>
<strong>฿{product.sku.price}</strong>
<em>{product.sku.pv} PV / ชิ้น</em>
</div>
<label>จำนวน<input type="number" min={1} max={Math.max(1,product.sku.stockAvailable)} value={quantities[product.sku.id]??1} onChange={event=>setQuantities(all=>({...all,[product.sku.id]:Math.max(1,Number(event.target.value)||1)}))}/>
</label>
<button className="legacy-primary" type="button" disabled={!editable||!product.eligible||!product.sku.inStock||busy===product.sku.id} onClick={()=>void add(product)}>{!editable?'สร้างคำสั่งซื้อแล้ว':!product.sku.inStock?'สินค้าหมด':!product.eligible?'PV ยังไม่พร้อม':busy===product.sku.id?'กำลังเพิ่ม…':'เพิ่มลงตะกร้า'}</button>
</article>)}</div>:<div className="legacy-empty">
<Icon name="packageCheck"/>
<h3>ยังไม่มีสินค้าที่เปิดให้ใช้สำหรับการเปิดสิทธิ์</h3>
<p>Admin ยังไม่ได้เปิด Product/SKU จริงสำหรับตำแหน่ง {context.oldPosition}</p>
</div>}</section>
<aside className="legacy-sticky-summary">
<span>
<small>{cart.itemCount} ชิ้น · รวม ฿{cart.total}</small>
<b>{cart.qualifiedPv} / {cart.requiredPv} PV</b>
</span>
<Link className={cart.itemCount?'legacy-primary':'legacy-primary disabled'} href={cart.itemCount?'/register/legacy/activation/cart':'#'}>{editable?'ดูตะกร้า / ดำเนินการต่อ':'ดูคำสั่งซื้อ / สถานะ'}</Link>
</aside></>}
</main>;
}

export function LegacyActivationUnavailable(){return <main className="registration-flow legacy-activation-page">
<header className="legacy-activation-header">
<BackButton title="ใบสมัครสมาชิกเดิม" fallback="/register/legacy"/>
<h1>เปิดสิทธิ์เข้าสู่ธุรกิจ</h1>
<span/>
</header>
<div className="legacy-empty">
<Icon name="shield"/>
<h2>ไม่พบสิทธิ์เปิดธุรกิจ</h2>
<p>กรุณาตรวจสอบข้อมูลสมาชิกเดิมและส่งใบสมัครให้สำเร็จก่อนเข้าสู่หน้านี้</p>
<Link className="legacy-secondary" href="/register/legacy">กลับไปใบสมัครสมาชิกเดิม</Link>
</div>
</main>}
