'use client';

import Link from 'next/link';
import {useCallback,useEffect,useState} from 'react';
import {useLocalePreference} from '../../../../_i18n/locale-preference';
import {SubpageHeader} from '../../../../_social/subpage-header';
import {localizeProductReviewReason,productReviewStatusView,type ProductApprovalStatus} from '../../product-review-status';

type ProductMedia={id:string;isPrimary:boolean;status:string;mediaAsset?:{processingStatus:string;scanStatus:string;moderationStatus:string}};
type ProductSku={id:string;skuCode:string;name?:string|null;status:string;deletedAt?:string|null};
type ReviewHistory={id:string;toStatus:ProductApprovalStatus;note:string|null;createdAt:string};
type Product={id:string;name:string;slug:string;approvalStatus:string;publicationStatus:string;updatedAt:string;media:ProductMedia[];skus:ProductSku[];reviewHistory:ReviewHistory[]};
type State='loading'|'ready'|'not-found'|'error';

const read=async(response:Response)=>{const value=await response.json().catch(()=>({}));if(!response.ok)throw Object.assign(new Error((value as {message?:string}).message??`HTTP ${response.status}`),{status:response.status});return value as Product};

export function ProductReviewStatus({productId}:{productId:string}){
 const {locale}=useLocalePreference();
 const [product,setProduct]=useState<Product|null>(null);
 const [state,setState]=useState<State>('loading');
 const [message,setMessage]=useState('');
 const load=useCallback(async()=>{setState('loading');setMessage('');try{setProduct(await read(await fetch(`/api/v1/merchant/products/${productId}`,{credentials:'include',cache:'no-store'})));setState('ready')}catch(error){const status=(error as {status?:number}).status;if(status===401||status===403||status===404){setState('not-found');return}setMessage(error instanceof Error?error.message:String(error));setState('error')}},[productId]);
 useEffect(()=>{void load()},[load]);

 const th=locale==='th';
 if(state==='loading')return <main className="shell product-status-shell"><SubpageHeader title={th?'สถานะสินค้า':'Product Status'} fallback="/merchant/products"/><p role="status" aria-busy="true">{th?'กำลังโหลดสถานะ…':'Loading status…'}</p></main>;
 if(state==='not-found')return <main className="shell product-status-shell"><SubpageHeader title={th?'สถานะสินค้า':'Product Status'} fallback="/merchant/products"/><section className="product-status-state" role="alert"><h2>{th?'ไม่พบสินค้า หรือคุณไม่มีสิทธิ์เข้าถึง':'Product not found or access denied'}</h2><Link className="secondary" href="/merchant/products">{th?'กลับไปสินค้าของฉัน':'Back to My Products'}</Link></section></main>;
 if(state==='error'||!product)return <main className="shell product-status-shell"><SubpageHeader title={th?'สถานะสินค้า':'Product Status'} fallback="/merchant/products"/><section className="product-status-state" role="alert"><h2>{th?'โหลดสถานะไม่สำเร็จ':'Unable to load status'}</h2>{message&&<p>{message}</p>}<button className="button" type="button" onClick={()=>void load()}>{th?'ลองใหม่':'Try again'}</button></section></main>;

 const view=productReviewStatusView(product.approvalStatus,locale);
 const steps=th?['แก้ไขสินค้า','ส่งตรวจ','แอดมินตรวจสอบ','เสร็จสิ้น']:['Edit Product','Submit','Admin Review','Complete'];
 const primary=product.media.find(item=>item.isPrimary&&item.status==='ACTIVE'&&item.mediaAsset?.processingStatus==='READY'&&item.mediaAsset.scanStatus==='CLEAN');
 const activeSkus=product.skus.filter(item=>!item.deletedAt&&item.status==='ACTIVE');
 const latestReason=[...product.reviewHistory].sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)).find(item=>(item.toStatus==='REVISION_REQUIRED'||item.toStatus==='REJECTED')&&Boolean(item.note?.trim()))?.note?.trim();
 const canViewPublic=product.approvalStatus==='APPROVED'&&product.publicationStatus==='PUBLISHED';

 return <main className="shell product-status-shell" data-status={product.approvalStatus}>
  <SubpageHeader title={th?'สถานะสินค้า':'Product Status'} fallback="/merchant/products"/>
  <section className="product-status-card">
   <div className="product-status-summary">
    <div className="product-status-image">{primary?<img src={`/api/v1/product-media/owned/${primary.id}/card`} alt={product.name}/>:<span aria-hidden="true">MDG</span>}</div>
    <div><span className={`product-review-badge is-${view.tone}`}>{view.label}</span><h1>{product.name}</h1><p>{activeSkus.length} SKU · {th?'อัปเดต':'Updated'} {new Date(product.updatedAt).toLocaleString(th?'th-TH':'en-US',{dateStyle:'medium',timeStyle:'short'})}</p></div>
   </div>
   <ol className="product-review-stepper" aria-label={th?'ขั้นตอนตรวจสอบสินค้า':'Product review steps'}>{steps.map((label,index)=>{const step=index+1;const status=step<view.currentStep?'complete':step===view.currentStep?'current':'future';return <li className={status} aria-current={status==='current'?'step':undefined} key={label}><span>{status==='complete'?'✓':step}</span><b>{label}</b></li>})}</ol>
   <div className={`product-status-message is-${view.tone}`} role="status"><span aria-hidden="true">●</span><div><h2>{view.title}</h2><p>{view.description}</p></div></div>
   {latestReason&&<section className="product-review-note"><h2>{th?'เหตุผล/หมายเหตุล่าสุด':'Latest review note'}</h2><p>{localizeProductReviewReason(latestReason,locale)}</p></section>}
   <p>{th?'สถานะขาย: ':'Sale status: '}{canViewPublic?(th?'เปิดขาย':'On sale'):(th?'ปิดขาย':'Not on sale')}</p>
   <div className="product-status-actions"><button type="button" className="secondary" onClick={()=>void load()}>{th?'โหลดสถานะล่าสุด':'Reload status'}</button>
    {view.canEdit&&<Link className={canViewPublic?'secondary':'button'} href={`/merchant/products/${product.id}`}>{th?'แก้ไขสินค้า':'Edit Product'}</Link>}
    {canViewPublic&&<Link className="button" href={`/product/${encodeURIComponent(product.slug)}`}>{th?'ดูสินค้า':'View Product'}</Link>}
    <Link className={view.canEdit||canViewPublic?'secondary':'button'} href="/merchant/products">{th?'กลับไปสินค้าของฉัน':'Back to My Products'}</Link>
   </div>
  </section>
 </main>;
}
