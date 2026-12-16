'use client';
import Link from 'next/link';
import {useEffect,useState,type FormEvent} from 'react';
import {Icon} from '../../../_social/icons';
import {BackButton} from '../../../_social/subpage-header';
import type {LegacyCart} from './legacy-activation-client';
import {legacyFinalizationGate} from './legacy-finalization-gate';

type Order={id:string;orderNumber:string;status:string;paymentStatus:string;total:string;payments:Array<{id:string;method:string;status:string;amount:string}>};
type ThaiAddress={subdistrict:string;district:string;province:string;postalCode:string};
export function LegacyCartClient({initialCart}:{initialCart:LegacyCart}){const [cart,setCart]=useState(initialCart),[busy,setBusy]=useState(''),[message,setMessage]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[passwordConfirmation,setPasswordConfirmation]=useState(''),[confirmed,setConfirmed]=useState(false),[recipientName,setRecipientName]=useState(initialCart.application.fullName),[recipientPhone,setRecipientPhone]=useState(''),[deliveryMethod,setDeliveryMethod]=useState<'OFFICE_PICKUP'|'DELIVERY'>('OFFICE_PICKUP'),[addressLine1,setAddressLine1]=useState(''),[addressLine2,setAddressLine2]=useState(''),[addressQuery,setAddressQuery]=useState(''),[address,setAddress]=useState<ThaiAddress|null>(null),[suggestions,setSuggestions]=useState<ThaiAddress[]>([]),[shipping,setShipping]=useState('0.00'),[order,setOrder]=useState<Order|null>(initialCart.application.order as Order|null),[transfer,setTransfer]=useState({reference:'',amount:initialCart.application.order?.payments[0]?.amount??initialCart.total,transferredAt:''});
 useEffect(()=>{if(deliveryMethod!=='DELIVERY'||address||addressQuery.trim().length<2){setSuggestions([]);return;}const controller=new AbortController();const timer=setTimeout(()=>{void fetch(`/api/v1/legacy-activation/addresses/search?q=${encodeURIComponent(addressQuery.trim())}`,{credentials:'include',signal:controller.signal,cache:'no-store'}).then(response=>response.ok?response.json():Promise.reject()).then((data:{items:ThaiAddress[]})=>setSuggestions(data.items)).catch(()=>{if(!controller.signal.aborted)setMessage('ค้นหาที่อยู่ไม่สำเร็จ กรุณาลองใหม่')})},250);return()=>{clearTimeout(timer);controller.abort()}},[address,addressQuery,deliveryMethod]);
 useEffect(()=>{if(deliveryMethod==='OFFICE_PICKUP'){setShipping('0.00');return;}if(!address){setShipping('');return;}const controller=new AbortController();setBusy('shipping');void fetch('/api/v1/legacy-activation/shipping-quote',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({deliveryMethod,...address}),signal:controller.signal}).then(response=>response.ok?response.json():Promise.reject()).then((data:{shippingAmount:string})=>setShipping(data.shippingAmount)).catch(()=>{if(!controller.signal.aborted){setShipping('');setMessage('ไม่สามารถคำนวณค่าจัดส่งได้ กรุณาตรวจสอบสินค้าและที่อยู่')}}).finally(()=>{if(!controller.signal.aborted)setBusy('')});return()=>controller.abort()},[address,deliveryMethod]);
 const refresh=async(response:Response)=>{if(!response.ok){const body=await response.json().catch(()=>null) as {message?:string}|null;throw new Error(body?.message||'บันทึกไม่สำเร็จ')}const next=await response.json() as LegacyCart;setCart(next);setOrder(next.application.order as Order|null)};
 const quantity=async(id:string,value:number)=>{setBusy(id);setMessage('');try{await refresh(await fetch(`/api/v1/legacy-activation/cart/items/${id}`,{method:'PATCH',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({quantity:value})}))}catch(error){setMessage(error instanceof Error?error.message:'แก้ไขจำนวนไม่สำเร็จ')}finally{setBusy('')}};
 const remove=async(id:string)=>{setBusy(id);setMessage('');try{await refresh(await fetch(`/api/v1/legacy-activation/cart/items/${id}`,{method:'DELETE',credentials:'include'}))}catch(error){setMessage(error instanceof Error?error.message:'นำสินค้าออกไม่สำเร็จ')}finally{setBusy('')}};
 const checkout=async(event:FormEvent)=>{event.preventDefault();if(password!==passwordConfirmation){setMessage('รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน');return;}if(deliveryMethod==='DELIVERY'&&(!address||!addressLine1.trim()||!shipping)){setMessage('กรุณาเลือกที่อยู่จัดส่งที่ถูกต้องและรอค่าจัดส่ง');return;}setBusy('checkout');setMessage('');try{const response=await fetch('/api/v1/legacy-activation/checkout',{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({buyerEmail:email,password,passwordConfirmation,recipientName,recipientPhone,deliveryMethod,paymentMethod:'BANK_TRANSFER',addressLine1,addressLine2,subdistrict:address?.subdistrict,district:address?.district,province:address?.province,postalCode:address?.postalCode,countryCode:'TH',accountConfirmed:confirmed,idempotencyKey:crypto.randomUUID()})});if(!response.ok){const body=await response.json().catch(()=>null) as {message?:string|string[]}|null;throw new Error(Array.isArray(body?.message)?body?.message[0]:body?.message||'สร้างคำสั่งซื้อไม่สำเร็จ')}const created=await response.json() as Order;setOrder(created);setTransfer(current=>({...current,amount:String(created.total)}));setMessage('สร้างคำสั่งซื้อแล้ว กรุณาแจ้งข้อมูลการโอนเพื่อรอตรวจสอบ')}catch(error){setMessage(error instanceof Error?error.message:'สร้างคำสั่งซื้อไม่สำเร็จ')}finally{setBusy('')}};
 const submitTransfer=async(event:FormEvent)=>{event.preventDefault();const payment=order?.payments[0];if(!payment)return;setBusy('transfer');setMessage('');try{const response=await fetch(`/api/v1/legacy-activation/payments/${payment.id}/bank-transfer`,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({transferReference:transfer.reference,transferAmount:transfer.amount,transferredAt:new Date(transfer.transferredAt).toISOString()})});if(!response.ok){const body=await response.json().catch(()=>null) as {message?:string}|null;throw new Error(body?.message||'ส่งข้อมูลการโอนไม่สำเร็จ')}await refresh(await fetch('/api/v1/legacy-activation/cart',{credentials:'include'}));setMessage('ส่งข้อมูลการโอนแล้ว สถานะรอ Admin ตรวจสอบและ Settlement')}catch(error){setMessage(error instanceof Error?error.message:'ส่งข้อมูลการโอนไม่สำเร็จ')}finally{setBusy('')}};
 const payment=order?.payments[0]??null;
 const payableTotal=(Number(cart.total)+Number(shipping||0)).toFixed(2);
 return <main className="registration-flow legacy-activation-page">
<header className="legacy-activation-header">
<BackButton title="สินค้าเปิดสิทธิ์" fallback="/register/legacy/activation"/>
<h1>ตะกร้าสินค้าเปิดสิทธิ์</h1>
<span/>
</header>
<section className="legacy-activation-summary">
<h2>เปิดสิทธิ์สมาชิกเดิม</h2>
<dl>
<div>
<dt>ตำแหน่งเดิม</dt>
<dd>{cart.application.oldPosition}</dd>
</div>
<div>
<dt>Required PV</dt>
<dd>{cart.requiredPv} PV</dd>
</div>
<div>
<dt>Current Qualified PV</dt>
<dd>{cart.qualifiedPv} PV</dd>
</div>
</dl>
<progress max={Math.max(1,cart.requiredPv)} value={Math.min(cart.qualifiedPv,cart.requiredPv)} aria-label={`PV ${cart.qualifiedPv} จาก ${cart.requiredPv}`}/>
<small className="legacy-progress-caption">{cart.qualifiedPv} / {cart.requiredPv} PV · ขาดอีก {cart.missingPv} PV</small>
</section>{cart.application.status==='ACTIVATED'&&<section className="legacy-activation-complete"><Icon name="check"/><h2>เปิดสิทธิ์สำเร็จ</h2><p>Payment และ Settlement ผ่านการตรวจสอบจาก Server แล้ว</p><dl><div><dt>รหัสสมาชิก MDG ใหม่</dt><dd>{cart.application.memberCode}</dd></div><div><dt>รหัสสมาชิกเดิม</dt><dd>{cart.application.oldMemberCode}</dd></div><div><dt>ตำแหน่ง</dt><dd>{cart.application.oldPosition}</dd></div><div><dt>ผู้แนะนำใหม่</dt><dd>{cart.application.sponsor?.memberCode}</dd></div><div><dt>สถานะ</dt><dd>ACTIVE</dd></div></dl><Link className="legacy-primary" href="/login?returnTo=%2Fme">เข้าสู่ระบบ</Link></section>}{message&&<p className="legacy-flow-message" role="status">{message}</p>}{cart.items.length?<section className="legacy-cart-list">{cart.items.map(item=>
<article key={item.id}>{item.product.imageUrl?<img src={item.product.imageUrl} alt=""/>:<span>
<Icon name="packageCheck"/>
</span>}<div>
<h2>{item.product.name}</h2>
<p>{item.sku.skuCode} · {item.unitPv} PV/ชิ้น</p>
<b>฿{item.lineTotal} · {item.linePv} PV</b>{item.issue&&<em>{item.issue}</em>}</div>
<div className="legacy-quantity">
<button type="button" disabled={item.quantity<=1||busy===item.id} onClick={()=>void quantity(item.id,item.quantity-1)}>−</button>
<strong>{item.quantity}</strong>
<button type="button" disabled={item.quantity>=item.sku.stockAvailable||busy===item.id} onClick={()=>void quantity(item.id,item.quantity+1)}>+</button>
<button type="button" className="remove" disabled={busy===item.id} onClick={()=>void remove(item.id)}>ลบ</button>
</div>
</article>)}</section>:<div className="legacy-empty">
<Icon name="cart"/>
<h2>ตะกร้าเปิดสิทธิ์ยังว่าง</h2>
<p>ตะกร้านี้แยกจาก General Marketplace Cart และ Position Upgrade Cart</p>
<Link className="legacy-secondary" href="/register/legacy/activation">กลับไปเลือกสินค้า</Link>
</div>}<section className="legacy-cart-total">
<div>
<span>สินค้า</span>
<b>{cart.itemCount} ชิ้น</b>
</div>
<div>
<span>ยอดรวม</span>
<b>฿{cart.total}</b>
</div>
<div>
<span>PV รวม</span>
<b>{cart.qualifiedPv} PV</b>
</div>
<div>
<span>PV ที่ยังขาด</span>
<b>{cart.missingPv} PV</b>
</div>
</section>{!order&&cart.status==='ACTIVE'&&!legacyFinalizationGate.enabled&&<section className="legacy-finalization-gap" role="status">
<Icon name="shield"/>
<div><h2>รออนุมัติโครงสร้าง Legacy ขั้นสุดท้าย</h2><p>{legacyFinalizationGate.messageTh}</p><small>{legacyFinalizationGate.code}</small></div>
</section>}{!order&&cart.status==='ACTIVE'&&legacyFinalizationGate.enabled&&<form className="legacy-checkout-form" onSubmit={checkout}>
<h2>ข้อมูลผู้รับและชำระเงิน</h2>
<p>ระบบจะสร้าง User, Member และรหัสสมาชิก MDG ใหม่หลัง Settlement สำเร็จเท่านั้น</p>
<label>ชื่อผู้รับ<input required value={recipientName} onChange={event=>setRecipientName(event.target.value)} autoComplete="name"/>
</label>
<label>เบอร์โทรศัพท์ผู้รับ<input required type="tel" inputMode="tel" value={recipientPhone} onChange={event=>setRecipientPhone(event.target.value)} autoComplete="tel"/>
</label>
<fieldset className="legacy-delivery-options">
<legend>วิธีรับสินค้า</legend>
<label><input type="radio" name="legacy-delivery" checked={deliveryMethod==='OFFICE_PICKUP'} onChange={()=>{setDeliveryMethod('OFFICE_PICKUP');setAddress(null);setAddressQuery('')}}/><span><b>รับสินค้าที่สำนักงาน</b><small>ไม่มีค่าจัดส่ง</small></span></label>
<label><input type="radio" name="legacy-delivery" checked={deliveryMethod==='DELIVERY'} onChange={()=>setDeliveryMethod('DELIVERY')}/><span><b>จัดส่ง KEX</b><small>คำนวณจากข้อมูลขนาดและน้ำหนักสินค้า</small></span></label>
</fieldset>
{deliveryMethod==='DELIVERY'&&<div className="legacy-address-fields">
<label>บ้านเลขที่ / อาคาร / หมู่ / ถนน<input required value={addressLine1} onChange={event=>setAddressLine1(event.target.value)} autoComplete="street-address"/>
</label>
<label>รายละเอียดเพิ่มเติม (ถ้ามี)<input value={addressLine2} onChange={event=>setAddressLine2(event.target.value)}/>
</label>
<label>ค้นหาตำบลหรือรหัสไปรษณีย์<input role="combobox" aria-expanded={suggestions.length>0} value={addressQuery} onChange={event=>{setAddressQuery(event.target.value);setAddress(null)}} placeholder="พิมพ์ตำบลหรือรหัสไปรษณีย์"/>
</label>
<div className="legacy-address-results" role="listbox">{suggestions.map(item=><button type="button" role="option" key={[item.subdistrict,item.district,item.province,item.postalCode].join('|')} onClick={()=>{setAddress(item);setAddressQuery(item.subdistrict);setSuggestions([])}}>{item.subdistrict} · {item.district} · {item.province} · {item.postalCode}</button>)}</div>
<div className="legacy-address-grid">
<label>ตำบล/แขวง<input readOnly required value={address?.subdistrict??''}/></label>
<label>อำเภอ/เขต<input readOnly required value={address?.district??''}/></label>
<label>จังหวัด<input readOnly required value={address?.province??''}/></label>
<label>รหัสไปรษณีย์<input readOnly required value={address?.postalCode??''} inputMode="numeric"/></label>
</div>
</div>}
<label>อีเมลสำหรับบัญชี<input type="email" required value={email} onChange={event=>setEmail(event.target.value)} autoComplete="email"/>
</label>
<label>ตั้งรหัสผ่าน<input type="password" required minLength={6} maxLength={128} value={password} onChange={event=>setPassword(event.target.value)} autoComplete="new-password"/>
</label>
<label>ยืนยันรหัสผ่าน<input type="password" required minLength={6} maxLength={128} value={passwordConfirmation} onChange={event=>setPasswordConfirmation(event.target.value)} autoComplete="new-password"/>
</label>
<label className="legacy-confirm">
<input type="checkbox" checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/>
<span>ยืนยันสร้างบัญชีหลัง Payment Settlement และ Server revalidation สำเร็จเท่านั้น</span>
</label>
<div className="legacy-payment-method">
<b>วิธีชำระเงิน</b>
<span>โอนเงินผ่านบัญชีธนาคาร</span>
<small>Legacy Activation ไม่มีเก็บเงินปลายทาง (COD)</small>
</div>
<div className="legacy-checkout-summary">
<div><span>ยอดสินค้า</span><b>฿{cart.total}</b></div>
<div><span>ค่าจัดส่ง</span><b>{busy==='shipping'?'กำลังคำนวณ…':shipping?'฿'+shipping:'—'}</b></div>
<div><span>ยอดชำระ</span><strong>{shipping?'฿'+payableTotal:'—'}</strong></div>
</div>
<button className="legacy-primary" disabled={!cart.canCheckout||!confirmed||!recipientName.trim()||!recipientPhone.trim()||!email.trim()||password.length<6||password!==passwordConfirmation||(deliveryMethod==='DELIVERY'&&(!address||!addressLine1.trim()||!shipping))||busy==='checkout'||busy==='shipping'}>{!cart.requirementMet?'ต้องการอีก '+cart.missingPv+' PV':busy==='checkout'?'กำลังสร้างคำสั่งซื้อ…':'ยืนยันคำสั่งซื้อ'}</button>
</form>}{order&&<section className="legacy-order-status">
<h2>คำสั่งซื้อ {order.orderNumber}</h2>
<p>ยอดชำระ ฿{String(order.total)} · สถานะ {order.paymentStatus}</p>
{payment?.status==='PENDING'&&<form onSubmit={submitTransfer}>
<label>เลขอ้างอิงการโอน<input required minLength={6} value={transfer.reference} onChange={event=>setTransfer({...transfer,reference:event.target.value})}/>
</label>
<label>จำนวนเงิน<input required inputMode="decimal" value={transfer.amount} onChange={event=>setTransfer({...transfer,amount:event.target.value})}/>
</label>
<label>วันที่และเวลาที่โอน<input required type="datetime-local" value={transfer.transferredAt} onChange={event=>setTransfer({...transfer,transferredAt:event.target.value})}/>
</label>
<button className="legacy-primary" disabled={busy==='transfer'}>{busy==='transfer'?'กำลังส่ง…':'ส่งข้อมูลการโอน'}</button>
</form>}{payment?.status==='VERIFYING'&&<div className="legacy-payment-waiting"><Icon name="shield"/><b>รอตรวจสอบการโอนเงิน</b><span>ยังไม่ถือว่าเปิดสิทธิ์จนกว่า Payment/Settlement จะสำเร็จ</span></div>}{payment?.status==='SETTLED'&&<div className="legacy-payment-settled"><Icon name="check"/><b>Settlement สำเร็จ</b><span>ระบบได้ตรวจ PV, ตำแหน่งเดิม และสินค้าอีกครั้งแล้ว</span></div>}
<small>การส่งข้อมูลการโอนไม่ถือว่าเปิดสิทธิ์ ระบบจะเปิดบัญชีและตำแหน่งหลัง Admin ตรวจสอบและ Settlement เท่านั้น</small>
</section>}</main>}
