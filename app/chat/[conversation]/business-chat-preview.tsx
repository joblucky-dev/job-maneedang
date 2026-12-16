'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import type {DemoProduct} from '../../_preview/demo-data';
import type {DemoPartnerShop} from '../../shops/demo-shops';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {Icon} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';

type Props={kind:'product';product:DemoProduct}|{kind:'partner-shop';shop:DemoPartnerShop};
export function BusinessChatPreview(props:Props){
 const {locale}=useLocalePreference();const [skuIndex,setSkuIndex]=useState(0);const th=locale==='th';
 const [messages,setMessages]=useState<string[]>(props.kind==='product'?[th?'สวัสดีค่ะ สนใจสินค้ารายการนี้ สามารถสอบถามได้เลย · DEMO':'Hello, ask us about this product · DEMO']:[th?'สวัสดีค่ะ ทีมร้านพร้อมช่วยเหลือ · DEMO':'Hello, our shop team is ready to help · DEMO']);const [draft,setDraft]=useState('');
 useEffect(()=>setSkuIndex(Math.max(0,Number(new URLSearchParams(location.search).get('sku'))||0)),[]);
 const title=props.kind==='product'?props.product.merchant:props.shop.name;const fallback=props.kind==='product'?`/product/${props.product.slug}`:`/shops/${props.shop.slug}`;
 const send=()=>{if(!draft.trim())return;setMessages(items=>[...items,`${draft.trim()} · PREVIEW`]);setDraft('')};
 return <><SubpageHeader title={title} fallback={fallback}/><main className="social-shell chat-shell business-chat-detail"><span className="demo-chip">DEMO / PREVIEW · {props.kind==='product'?'PRODUCT_SELLER':'PARTNER_SHOP_SUPPORT'}</span>{props.kind==='product'?<section className="business-context-card"><div className="business-context-thumb"><Icon name="shop"/></div><div><small>{th?'กำลังสอบถามสินค้า':'Product inquiry'}</small><b>{props.product.name}</b><span>{props.product.skus[skuIndex]?.name??props.product.skus[0]?.name}</span></div><Link href={`/product/${props.product.slug}`}>{th?'ดูสินค้า':'View Product'}</Link></section>:<section className="business-context-card"><div className="business-context-thumb"><Icon name={props.shop.icon}/></div><div><small>{th?'ฝ่ายช่วยเหลือร้านค้าพันธมิตร':'Partner Shop support'}</small><b>{props.shop.name}</b><span>{props.shop.area[locale]}</span></div><Link href={`/shops/${props.shop.slug}`}>{th?'ดูร้านค้า':'View Shop'}</Link></section>}<section className="chat-panel" aria-label={th?'การสนทนาธุรกิจตัวอย่าง':'Business chat preview'}>{messages.map((message,index)=><div className={`message ${index?'mine':''}`} key={`${message}-${index}`}>{message}</div>)}<div className="chat-compose"><label><span className="sr-only">{th?'ส่งข้อความ':'Send message'}</span><input value={draft} onChange={event=>setDraft(event.target.value)} onKeyDown={event=>event.key==='Enter'&&send()} placeholder={th?'ส่งข้อความ · Preview':'Send message · Preview'}/></label><button type="button" className="social-button send-button" onClick={send} disabled={!draft.trim()} aria-label={th?'ส่งข้อความ':'Send message'}><Icon name="send"/></button></div></section><p className="preview-chat-note">{th?'Preview นี้ไม่สร้างห้องสนทนาหรือบันทึกข้อความถาวร':'This Preview does not create a conversation or persist messages.'}</p></main></>
}
