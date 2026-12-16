'use client';
import Link from 'next/link';
import {cartPricingAvailable} from '../_marketplace/cart-pricing';
import {useSearchParams} from 'next/navigation';
import {Suspense,useEffect,useState} from 'react';
import {useLocalePreference} from '../_i18n/locale-preference';
import {purchaseText,type PurchaseCopyKey} from '../_i18n/social-i18n';
import {DemoNotice} from '../_preview/storefront';
import {previewMode} from '../_preview/demo-data';
import {paymentMethodsForCheckout,type CheckoutPaymentMethod} from './checkout-model';
import {RealCheckoutV2} from './real-checkout-v2';
import {BackButton} from '../_social/subpage-header';

const methodCopy:Record<CheckoutPaymentMethod,[PurchaseCopyKey,PurchaseCopyKey]>={
  QR_PAYMENT_GATEWAY:['qrPayment','qrHint'],BANK_TRANSFER:['bankTransfer','bankHint'],CARD_PAYMENT_GATEWAY:['qrPayment','qrHint'],COD:['cod','codHint'],
};

function DemoCheckoutContent(){
  const query=useSearchParams();
  const upgradePackage=query.get('upgrade');
  const methods=paymentMethodsForCheckout(upgradePackage);
  const {locale}=useLocalePreference();
  const t=(key:PurchaseCopyKey)=>purchaseText(locale,key);
  const [method,setMethod]=useState<CheckoutPaymentMethod>('QR_PAYMENT_GATEWAY');
  const [notice,setNotice]=useState('');
  useEffect(()=>{if(!methods.includes(method))setMethod('QR_PAYMENT_GATEWAY')},[method,methods]);
  return <><DemoNotice/><main className="market-shell checkout-page"><BackButton title={t('backToCart')} fallback="/cart"/><div className="section-title"><div><span className="eyebrow">DEMO CHECKOUT · NO REAL PAYMENT</span><h1>{t('checkoutTitle')}</h1></div></div><div className="checkout-layout"><div><section className="checkout-card"><h2>{t('buyerShipping')}</h2><p><b>DEMO Member</b><br/>Bang Kaeo, Phatthalung · DEMO</p></section><section className="checkout-card"><h2>{t('itemsByMerchant')}</h2><div className="checkout-item"><span>DEMO Merchant A</span><b>DEMO Daily Balance × 1</b><small>Server-authoritative price · DEMO</small></div></section><section className="checkout-card"><h2>{t('paymentMethod')}</h2>{upgradePackage&&<p className="upgrade-payment-note" role="note">{t('upgradePrepay')}</p>}<div className="payment-methods" role="radiogroup" aria-label={t('paymentMethod')}>{methods.map(value=>{const [label,help]=methodCopy[value];return <label key={value} className={method===value?'selected':''}><input type="radio" name="payment" value={value} checked={method===value} onChange={()=>setMethod(value)}/><span><b>{t(label)}</b><small>{t(help)}</small></span></label>})}</div></section></div><aside className="checkout-summary"><h2>DEMO Order Summary</h2><div><span>Items</span><b>฿1,340.00</b></div><div className="summary-total"><span>Total</span><b>฿1,378.00</b></div><p>Order ≠ Paid ≠ Settled</p><button className="button full" type="button" onClick={()=>setNotice('PREVIEW ONLY — NO PAYMENT OR SETTLEMENT')}>{t('confirmPreview')}</button>{notice&&<output className="checkout-notice" role="status">{notice}</output>}</aside></div></main></>;
}




type CartSummary={id:string;total:string|null;groups:Array<{merchant:{id:string;businessName:string};items:Array<{id:string;quantity:number;product:{name:string};sku:{name:string};lineTotal:string|null}>}>};
function RealCheckoutContent(){
 const {locale}=useLocalePreference();const t=(key:PurchaseCopyKey)=>purchaseText(locale,key);const [cart,setCart]=useState<CartSummary|null>(null);const [state,setState]=useState<'loading'|'ready'|'auth'|'error'|'success'>('loading');const [message,setMessage]=useState('');const [buyerName,setBuyerName]=useState('');const [buyerEmail,setBuyerEmail]=useState('');const [buyerPhone,setBuyerPhone]=useState('');const [delivery,setDelivery]=useState('');const origin='';
 useEffect(()=>{void fetch(`${origin}/api/v1/cart`,{credentials:'include'}).then(async response=>{if(!response.ok)throw new Error('Cart unavailable');setCart(await response.json() as CartSummary);setState('ready')}).catch(()=>setState('error'))},[]);
 const submit=async(event:React.FormEvent)=>{event.preventDefault();if(!cart||!cartPricingAvailable(cart))return;setMessage('');try{const response=await fetch(`${origin}/api/v1/member/commerce/orders`,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({cartId:cart.id,paymentMethod:'COD',buyerName,buyerEmail,buyerPhone:buyerPhone||undefined,deliverySummary:delivery,idempotencyKey:crypto.randomUUID()})});if(response.status===401||response.status===403){setState('auth');return}if(!response.ok){const body=await response.json().catch(()=>({message:'Order unavailable'})) as {message?:string};throw new Error(body.message??'Order unavailable')}const order=await response.json() as {orderNumber?:string};setMessage(`สร้างคำสั่งซื้อ ${order.orderNumber??''} แล้ว — ยังไม่มีการชำระเงิน`);setState('success')}catch(error){setMessage(error instanceof Error?error.message:'ไม่สามารถสร้างคำสั่งซื้อได้')}};
 if(state==='loading')return <main className="market-shell checkout-page" aria-busy="true"><h1>Checkout</h1><p>กำลังโหลดตะกร้า…</p></main>;
 if(state==='auth')return <main className="market-shell checkout-page"><h1>Checkout</h1><section className="empty-state"><h2>กรุณาเข้าสู่ระบบ</h2><p>ต้องเข้าสู่ระบบสมาชิกก่อนสร้างคำสั่งซื้อ</p><Link className="button" href="/login?returnTo=%2Fcheckout">เข้าสู่ระบบ</Link></section></main>;
 if(state==='error'||!cart)return <main className="market-shell checkout-page"><h1>Checkout</h1><section className="empty-state" role="alert"><h2>โหลด Checkout ไม่สำเร็จ</h2><p>ไม่มีการใช้ข้อมูล Demo แทนข้อมูลจริง</p></section></main>;
 const itemCount=cart.groups.reduce((sum,g)=>sum+g.items.length,0);if(!cartPricingAvailable(cart))return <main className="market-shell checkout-page"><h1>Checkout</h1><section className="empty-state" role="alert"><h2>ไม่สามารถคำนวณราคาได้</h2><p>Checkout ถูกระงับจนกว่าราคาจากระบบจะพร้อม</p><Link href="/cart">กลับไปตะกร้า</Link></section></main>;if(!itemCount)return <main className="market-shell checkout-page"><h1>Checkout</h1><section className="empty-state"><h2>ตะกร้าว่าง</h2><Link href="/">เลือกสินค้า</Link></section></main>;
 return <main className="market-shell checkout-page"><BackButton title={t('backToCart')} fallback="/cart"/><div className="section-title"><h1>{t('checkoutTitle')}</h1></div><div className="checkout-layout"><form onSubmit={submit}><section className="checkout-card"><h2>ข้อมูลผู้ซื้อและการจัดส่ง</h2><label>ชื่อผู้รับ<input required minLength={1} maxLength={120} value={buyerName} onChange={e=>setBuyerName(e.target.value)}/></label><label>อีเมล<input required type="email" value={buyerEmail} onChange={e=>setBuyerEmail(e.target.value)}/></label><label>โทรศัพท์<input minLength={7} maxLength={30} value={buyerPhone} onChange={e=>setBuyerPhone(e.target.value)}/></label><label>ที่อยู่จัดส่ง<textarea required minLength={2} maxLength={500} value={delivery} onChange={e=>setDelivery(e.target.value)}/></label></section>{cart.groups.map(group=><section className="checkout-card" key={group.merchant.id}><h2>{group.merchant.businessName}</h2>{group.items.map(item=><div className="checkout-item" key={item.id}><span>{item.product.name}</span><b>{item.sku.name} × {item.quantity}</b><small>{item.lineTotal??'—'} THB</small></div>)}</section>)}<section className="checkout-card"><h2>วิธีชำระเงิน</h2><p>COD — ชำระเงินปลายทาง ไม่มีการเรียกผู้ให้บริการชำระเงินใน Checkout</p></section><button className="button full" type="submit" disabled={state==='success'}>สร้างคำสั่งซื้อ</button>{message&&<output role={state==='success'?'status':'alert'}>{message}</output>}</form><aside className="checkout-summary"><h2>Order Summary</h2><div className="summary-total"><span>Total จาก Server</span><b>{cart.total} THB</b></div><p>Server จะตรวจราคา Stock และสิทธิ์อีกครั้งก่อนสร้าง Order</p></aside></div></main>;
}
export default function Checkout(){const fallback=<main className="market-shell checkout-page" aria-busy="true"><p>กำลังโหลด Checkout…</p></main>;if(previewMode)return <Suspense fallback={<main className="market-shell checkout-page" aria-busy="true"><DemoNotice/></main>}><DemoCheckoutContent/></Suspense>;return <Suspense fallback={fallback}><RealCheckoutV2/></Suspense>}
