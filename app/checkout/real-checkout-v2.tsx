'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect,useMemo,useState } from 'react';
import { Icon } from '../_social/icons';
import { isUpgradeCheckout,paymentMethodsForCheckout,type CheckoutDeliveryMethod,type CheckoutPaymentMethod } from './checkout-model';
import {loadUpgradeItems} from '../me/upgrade/position-upgrade-selection';
import styles from './real-checkout-v2.module.css';

type Address={subdistrict:string;district:string;province:string;postalCode:string};
type SavedAddress=Address&{id:string;label:string;recipientName:string;mobile:string;addressLine1:string;addressLine2:string|null;countryCode:string;isDefault:boolean};
type Cart={id:string;total:string|null;groups:Array<{merchant:{id:string;businessName:string};items:Array<{id:string;quantity:number;product:{name:string};sku:{name:string;pv?:number|null;safetyStatus?:'SAFE'|'INVALID'|null;accumulationDays?:number|null;stockAvailable?:number;inStock?:boolean};unitPrice?:string|null;lineTotal:string|null}>}>};
type Context={profile:{recipientName:string;email:string;phone:string|null};addresses:SavedAddress[];defaultAddress:SavedAddress|null};

const deliveryOptions:Array<{value:CheckoutDeliveryMethod;title:string;detail:string;icon:'building'|'truck'}>=[
 {value:'OFFICE_PICKUP',title:'รับสินค้าที่สำนักงาน',detail:'รับสินค้าที่สำนักงานมณีแดง · ไม่เสียค่าจัดส่ง',icon:'building'},
 {value:'DELIVERY',title:'จัดส่ง KEX',detail:'จัดส่งถึงที่อยู่ของคุณ · ค่าส่งตามจริง',icon:'truck'},
];
const paymentCopy:Record<CheckoutPaymentMethod,{title:string;detail:string;icon:'bank'|'card'|'qr'|'truck';unavailable?:boolean}>={
 BANK_TRANSFER:{title:'โอนเงินผ่านบัญชีธนาคาร',detail:'ชำระผ่าน Mobile Banking / Internet Banking',icon:'bank'},
 CARD_PAYMENT_GATEWAY:{title:'บัตรเครดิต / เดบิต',detail:'ยังไม่มีผู้ให้บริการบัตรที่ได้รับอนุมัติ',icon:'card',unavailable:true},
 QR_PAYMENT_GATEWAY:{title:'PromptPay / QR Code',detail:'สแกน QR ด้วย Mobile Banking',icon:'qr'},
 COD:{title:'เก็บเงินปลายทาง (COD)',detail:'ชำระเงินเมื่อได้รับสินค้า',icon:'truck'},
};

export function RealCheckoutV2(){
 const params=useSearchParams();
 const target=params.get('upgrade');
 const packageId=params.get('package');
 return <CheckoutForm key={JSON.stringify([target,packageId])} upgradeTarget={target} packageId={packageId} />;
}

async function loadCheckoutCart(target:string|null, packageId:string|null, signal:AbortSignal):Promise<Cart> {
 if(!packageId){
  if(target) throw new Error('Upgrade package is required');
  const response=await fetch('/api/v1/cart',{credentials:'include',cache:'no-store',signal});
  if(!response.ok) throw new Error('Cart unavailable');
  return response.json();
 }
 if(!isUpgradeCheckout(target)) throw new Error('Invalid upgrade position');
 const item=(await loadUpgradeItems(signal)).find(row=>row.id===packageId&&row.targetTier===target);
 if(!item) throw new Error('Upgrade package unavailable');
 return {id:item.id,total:item.price,groups:[{
  merchant:{id:item.id,businessName:target!},
  items:[{id:item.id,quantity:1,product:{name:item.productName},sku:{name:item.skuCode??item.productName,pv:Number(item.pv),safetyStatus:'SAFE',accumulationDays:item.activeDays},lineTotal:item.price}],
 }]};
}

function CheckoutForm({upgradeTarget,packageId}:{upgradeTarget:string|null;packageId:string|null}){
 const upgradeCheckout=isUpgradeCheckout(upgradeTarget);
 const [cart,setCart]=useState<Cart|null>(null);const [context,setContext]=useState<Context|null>(null);const [loading,setLoading]=useState(true);const [failed,setFailed]=useState(false);
 const [deliveryMethod,setDeliveryMethod]=useState<CheckoutDeliveryMethod>('OFFICE_PICKUP');const [paymentMethod,setPaymentMethod]=useState<CheckoutPaymentMethod>('BANK_TRANSFER');const [name,setName]=useState('');const [phone,setPhone]=useState('');const [addressLine,setAddressLine]=useState('');const [query,setQuery]=useState('');const [address,setAddress]=useState<Address|null>(null);const [selectedAddressId,setSelectedAddressId]=useState<string|null>(null);const [suggestions,setSuggestions]=useState<Address[]>([]);const [searching,setSearching]=useState(false);
 const paymentMethods=useMemo(()=>paymentMethodsForCheckout(upgradeTarget,deliveryMethod),[upgradeTarget,deliveryMethod]);
 useEffect(()=>{if(!paymentMethods.includes(paymentMethod))setPaymentMethod('BANK_TRANSFER')},[paymentMethod,paymentMethods]);
 useEffect(()=>{const controller=new AbortController();void Promise.all([loadCheckoutCart(upgradeTarget,packageId,controller.signal),fetch('/api/v1/member/commerce/checkout/context',{credentials:'include',cache:'no-store'})]).then(async([cartBody,contextResponse])=>{if(!contextResponse.ok)throw new Error();const rawContext=await contextResponse.json() as Context;const contextBody={...rawContext,addresses:Array.isArray(rawContext.addresses)?rawContext.addresses:[]};setCart(cartBody);setContext(contextBody);setName(contextBody.defaultAddress?.recipientName||contextBody.profile.recipientName||'');setPhone(contextBody.defaultAddress?.mobile||contextBody.profile.phone||'');if(contextBody.defaultAddress){const {id,subdistrict,district,province,postalCode}=contextBody.defaultAddress;if(id)setSelectedAddressId(id);setAddress({subdistrict,district,province,postalCode});setAddressLine(contextBody.defaultAddress.addressLine1);setQuery([subdistrict,district,province,postalCode].join(' · '))}setLoading(false)}).catch(()=>{if(!controller.signal.aborted){setFailed(true);setLoading(false)}});return()=>controller.abort()},[upgradeTarget,packageId]);
 useEffect(()=>{if(deliveryMethod==='OFFICE_PICKUP'){setSuggestions([]);return}const value=query.trim();if(value.length<2){setSuggestions([]);return}const controller=new AbortController();const timer=setTimeout(()=>{setSearching(true);void fetch('/api/v1/member/commerce/checkout/addresses/search?q='+encodeURIComponent(value),{credentials:'include',signal:controller.signal}).then(async response=>{if(!response.ok)throw new Error();const body=await response.json() as {items:Address[]};setSuggestions(body.items)}).catch(error=>{if((error as Error).name!=='AbortError')setSuggestions([])}).finally(()=>setSearching(false))},250);return()=>{clearTimeout(timer);controller.abort()}},[query,deliveryMethod]);
 const items=cart?.groups.flatMap(group=>group.items)??[];const pvTotal=items.length&&items.every(item=>item.sku.safetyStatus==='SAFE'&&item.sku.pv!=null)?items.reduce((sum,item)=>sum+item.sku.pv!*item.quantity,0):null;const daysTotal=items.length&&items.every(item=>item.sku.accumulationDays!=null)?items.reduce((sum,item)=>sum+item.sku.accumulationDays!*item.quantity,0):null;
 const merchandise=cart?.total??null;const shipping=deliveryMethod==='OFFICE_PICKUP'?'0.00':null;const blockedReason=packageId?'หน้านี้ใช้ตรวจสอบแพ็กเกจและเลือกวิธีชำระเงิน ระบบยังไม่เปิดรับเงินจริง':paymentMethod==='CARD_PAYMENT_GATEWAY'?'ยังไม่มีระบบรับชำระบัตรเครดิต/เดบิตที่ได้รับอนุมัติ':deliveryMethod==='DELIVERY'?'ยังไม่สามารถคำนวณค่าจัดส่ง KEX ได้':paymentMethod==='QR_PAYMENT_GATEWAY'?'ระบบ PromptPay / QR ยังไม่พร้อมใช้งาน':null;
 const itemCount=useMemo(()=>cart?.groups.reduce((sum,group)=>sum+group.items.length,0)??0,[cart]);
 const selectSavedAddress=(item:SavedAddress)=>{setSelectedAddressId(item.id);setName(item.recipientName);setPhone(item.mobile);setAddressLine(item.addressLine1);setAddress({subdistrict:item.subdistrict,district:item.district,province:item.province,postalCode:item.postalCode});setQuery([item.subdistrict,item.district,item.province,item.postalCode].join(' · '));setSuggestions([])};
 if(loading)return <main className="market-shell checkout-page" aria-busy="true">
<h1>Checkout</h1>
<p>กำลังโหลดข้อมูล Checkout…</p>
</main>;
 if(failed||!cart||!context)return <main className="market-shell checkout-page">
<h1>Checkout</h1>
<section className="empty-state" role="alert">
<h2>โหลด Checkout ไม่สำเร็จ</h2>
<p>ระบบไม่ใช้ข้อมูลจำลองแทนข้อมูลจริง</p>
</section>
</main>;
 if(!itemCount)return <main className="market-shell checkout-page">
<h1>Checkout</h1>
<section className="empty-state">
<h2>ตะกร้าว่าง</h2>
<Link href="/">เลือกสินค้า</Link>
</section>
</main>;
 return <main className={`market-shell checkout-page ${styles.checkout}`}>
<header className={styles.header}>
<h1>ชำระเงิน</h1>
<div className={styles.steps} aria-label="ขั้นตอนการสั่งซื้อ">
<span className={styles.done}>
<b>1</b>
<small>ตะกร้าสินค้า</small>
</span>
<i/>
<span className={styles.active}>
<b>2</b>
<small>ชำระเงิน</small>
</span>
<i/>
<span>
<b>3</b>
<small>ยืนยัน</small>
</span>
</div>
</header>
<div className="checkout-layout">
<form className={styles.form} onSubmit={event=>event.preventDefault()}>
  <section className={`checkout-card ${styles.section}`}>
<div className={styles.sectionTitle}>
<strong>1</strong>
<div>
<h2>วิธีรับสินค้า</h2>
<p>เลือกวิธีรับสินค้าที่สะดวกสำหรับคุณ</p>
</div>
</div>
<div className={styles.optionList} role="radiogroup" aria-label="วิธีรับสินค้า">{deliveryOptions.map(option=>
<label key={option.value} className={deliveryMethod===option.value?styles.selected:''}>
<input type="radio" name="delivery" checked={deliveryMethod===option.value} onChange={()=>setDeliveryMethod(option.value)}/>
<i>
<Icon name={option.icon}/>
</i>
<span>
<b>{option.title}</b>
<small>{option.detail}</small>
</span>{option.value==='OFFICE_PICKUP'&&<em>แนะนำ</em>}</label>)}</div>
</section>
  <section className={`checkout-card ${styles.section}`}>
<div className={styles.sectionTitle}>
<strong>2</strong>
<div>
<h2>เลือกวิธีการชำระเงิน</h2>
<p>{upgradeCheckout?'แพ็กเกจตำแหน่งชำระล่วงหน้าเท่านั้น · ไม่มี COD':'เลือกวิธีชำระเงินได้ตามความสะดวก'}</p>
</div>
</div>
<div className={styles.optionList} role="radiogroup" aria-label="วิธีชำระเงิน">{paymentMethods.map(value=>{const copy=paymentCopy[value];return <label key={value} className={paymentMethod===value?styles.selected:''} aria-disabled={copy.unavailable||undefined}>
<input type="radio" name="payment" value={value} checked={paymentMethod===value} disabled={copy.unavailable} onChange={()=>setPaymentMethod(value)}/>
<i>
<Icon name={copy.icon}/>
</i>
<span>
<b>{copy.title}</b>
<small>{copy.detail}</small>
</span>{copy.unavailable&&<em>ยังไม่พร้อม</em>}</label>})}</div>
</section>
  <section className={`checkout-card ${styles.section}`}>
<div className={styles.sectionTitle}>
<strong>3</strong>
<div>
<h2>ข้อมูลผู้รับ</h2>
<p>กรอกข้อมูลสำหรับรับสินค้าหรือจัดส่ง</p>
</div>
</div>
<label>ชื่อผู้รับ<input required value={name} onChange={event=>setName(event.target.value)} autoComplete="name"/>
</label>
<label>เบอร์โทรศัพท์<input required value={phone} onChange={event=>setPhone(event.target.value)} inputMode="tel" autoComplete="tel"/>
</label>
</section>
  {deliveryMethod==='DELIVERY'&&<section className={`checkout-card ${styles.section}`}>
<div className={styles.sectionTitle}>
<strong>4</strong>
<div>
<h2>ที่อยู่ผู้รับ</h2>
<p>เลือกที่อยู่ที่บันทึกไว้ หรือกรอกที่อยู่สำหรับการจัดส่ง</p>
</div>
</div>
{context.addresses.length>0&&<div className={styles.savedAddresses} role="radiogroup" aria-label="ที่อยู่จัดส่งที่บันทึกไว้">{context.addresses.map(item=><label className={selectedAddressId===item.id?styles.savedSelected:''} key={item.id}><input type="radio" name="saved-address" checked={selectedAddressId===item.id} onChange={()=>selectSavedAddress(item)}/><span><b>{item.label}{item.isDefault&&<em>ที่อยู่หลัก</em>}</b><small>{item.recipientName} · {item.mobile}</small><small>{item.addressLine1} {item.subdistrict} {item.district} {item.province} {item.postalCode}</small></span></label>)}</div>}
<Link className={styles.manageAddresses} href="/me/settings/addresses">{context.addresses.length?'+ เพิ่มหรือจัดการที่อยู่':'+ เพิ่มที่อยู่จัดส่ง'}</Link>
<p className={styles.addressHelp}>เลือกตำบล แล้วระบบจะเติมอำเภอ จังหวัด และรหัสไปรษณีย์อัตโนมัติ</p>
<label>บ้านเลขที่ ถนน ซอย<input required value={addressLine} onChange={event=>setAddressLine(event.target.value)} autoComplete="street-address" placeholder="กรอกบ้านเลขที่ ถนน ซอย"/>
</label>
<label>ค้นหาตำบล<input role="combobox" aria-expanded={suggestions.length>0} aria-controls="thai-address-results" value={query} onChange={event=>{setSelectedAddressId(null);setQuery(event.target.value);setAddress(null)}} placeholder="พิมพ์ชื่อตำบลหรือรหัสไปรษณีย์"/>
</label>{searching&&<p role="status">กำลังค้นหาที่อยู่…</p>}<div id="thai-address-results" role="listbox" className={styles.results}>{suggestions.map(item=>
<button type="button" role="option" key={[item.subdistrict,item.district,item.province,item.postalCode].join('|')} onClick={()=>{setAddress(item);setQuery(item.subdistrict);setSuggestions([])}}>{item.subdistrict} · {item.district} · {item.province} · {item.postalCode}</button>)}</div>
<div className={styles.addressGrid}>
<label>ตำบล/แขวง<input required readOnly value={address?.subdistrict??''} placeholder="เลือกตำบลด้านบน"/>
</label>
<label>อำเภอ/เขต<input required readOnly value={address?.district??''} placeholder="ระบบเติมอัตโนมัติ"/>
</label>
<label>จังหวัด<input required readOnly value={address?.province??''} placeholder="ระบบเติมอัตโนมัติ"/>
</label>
<label>รหัสไปรษณีย์<input required readOnly value={address?.postalCode??''} inputMode="numeric" placeholder="ระบบเติมอัตโนมัติ"/>
</label>
</div>
</section>}
  <section className={`checkout-card ${styles.section}`}>
<div className={styles.sectionTitle}>
<strong>{deliveryMethod==='DELIVERY'?'5':'4'}</strong>
<div>
<h2>รายการสินค้า</h2>
<p>ตรวจสอบสินค้าก่อนยืนยัน</p>
</div>
</div>{cart.groups.map(group=>
<div key={group.merchant.id}>
<b>{group.merchant.businessName}</b>{group.items.map(item=>
<div className="checkout-item" key={item.id}>
<span>{item.product.name}</span>
<b>{item.sku.name} × {item.quantity}</b>
<small>{item.lineTotal??'—'} THB</small><small>PV รวม {item.sku.safetyStatus==='SAFE'&&item.sku.pv!=null?item.sku.pv*item.quantity:'—'}</small><small className="sku-accumulation-days">วันสะสมรวม {item.sku.accumulationDays!=null?item.sku.accumulationDays*item.quantity:'—'}</small>
</div>)}</div>)}</section>
  <section className={`checkout-summary ${styles.mobileSummary}`}>
<h2>สรุปคำสั่งซื้อ</h2><p>รวม PV: {pvTotal??'—'}</p><p className="sku-accumulation-days">รวมวันสะสม: {daysTotal??'—'}</p>
<div>
<span>ยอดสินค้า</span>
<b>{merchandise} THB</b>
</div>
<div>
<span>วิธีรับสินค้า</span>
<b>{deliveryOptions.find(item=>item.value===deliveryMethod)?.title}</b>
</div>
<div>
<span>วิธีชำระเงิน</span>
<b>{paymentCopy[paymentMethod].title}</b>
</div>
<div>
<span>ค่าจัดส่ง</span>
<b>{shipping==='0.00'?'ฟรี':'รอราคาจาก KEX'}</b>
</div>
<div className="summary-total">
<span>ยอดรวม</span>
<b>{shipping==='0.00'?merchandise:'—'} THB</b>
</div>{blockedReason&&<p role="alert">{blockedReason}</p>}<button className="button full" type="submit" disabled aria-disabled="true">ยืนยันการสั่งซื้อ ›</button>
</section>
 </form>
<aside className={`checkout-summary ${styles.desktopSummary}`}>
<h2>สรุปคำสั่งซื้อ</h2><p>รวม PV: {pvTotal??'—'}</p><p className="sku-accumulation-days">รวมวันสะสม: {daysTotal??'—'}</p>
<div>
<span>ยอดสินค้า</span>
<b>{merchandise} THB</b>
</div>
<div>
<span>วิธีรับสินค้า</span>
<b>{deliveryOptions.find(item=>item.value===deliveryMethod)?.title}</b>
</div>
<div>
<span>วิธีชำระเงิน</span>
<b>{paymentCopy[paymentMethod].title}</b>
</div>
<div>
<span>ค่าจัดส่ง</span>
<b>{shipping==='0.00'?'ฟรี':'รอราคาจาก KEX'}</b>
</div>
<div className="summary-total">
<span>ยอดรวม</span>
<b>{shipping==='0.00'?merchandise:'—'} THB</b>
</div>{blockedReason&&<p role="alert">{blockedReason}</p>}<button className="button full" type="button" disabled>ยังไม่พร้อมยืนยันคำสั่งซื้อ</button>
</aside>
</div>
</main>
}
