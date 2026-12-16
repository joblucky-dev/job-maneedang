'use client';
import {useCallback,useEffect,useRef,useState,type FormEvent} from 'react';
import Link from 'next/link';
import './company-products.css';
import {requestedPvAllowed} from '../../_products/requested-pv';
import {ProductReviewStatus} from './product-review-status';
import {ProductPvFields} from '../../_products/product-pv-fields';
import {AdminShell} from '../admin-shell';
import {companyProductsRequest as request,companyProductPrices as prices} from './company-products-api';
import {BrandPicker} from './brand-picker';
import {CategoryPicker} from './category-picker';
import {CompanyStockForm} from './company-stock-form';
import {ProductImageUpload,type ProductImage} from './product-image-upload';
import {ProductImageCard} from './product-image-card';

type Option={id:string;name?:string;nameTh?:string;versionCode?:string};
type Sku={pvReadiness?:{approvedPv:number|null;reason:string;policyVersion:string|null};attributes?:Record<string,unknown>;id:string;skuCode:string;name:string|null;memberBasePrice:string;retailPrice:string;requestedPv:string|null;status?:string;deletedAt?:string|null;supplierPrice?:string;inventoryBalances:{warehouseId:string;onHand:number;reserved:number;available:number}[]};
type Product={id:string;name:string;description:string|null;brandId:string;categoryId:string;memberBasePrice:string;retailPrice:string;requestedPv:string|null;supplierPrice?:string;approvalStatus:string;publicationStatus:string;skus:Sku[]};
type Catalog={partnerId:string;companyName:string;canManageCost:boolean;canReviewProducts?:boolean;products:Product[];brands:Option[];categories:Option[];warehouses:Option[];pvPolicies:Option[]};
type Media=ProductImage;
const base='/api/v1/admin/company-products';
function PriceFields({item,cost}:{item?:{memberBasePrice:string;retailPrice:string;requestedPv:string|null;supplierPrice?:string};cost:boolean}){return <>
 <ProductPvFields memberBasePrice={item?.memberBasePrice} requestedPv={item?.requestedPv}/>
 <label>ราคาขาย<input name="retailPrice" type="number" min="0" step="0.01" required defaultValue={item?.retailPrice??''}/></label>

 {cost&&<label>ต้นทุน (เจ้าของบริษัท)<input name="supplierPrice" type="number" min="0" step="0.01" required defaultValue={item?.supplierPrice??''}/></label>}
 </>;}
export function CompanyProductEditor({embedded=false,productId,createVersion=0,onSaved}:{embedded?:boolean;productId?:string|null;createVersion?:number;onSaved?:()=>void}){
 const [archiveOpen,setArchiveOpen]=useState(false);const archiveDialog=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!archiveOpen)return;const previous=document.activeElement as HTMLElement|null;const dialog=archiveDialog.current;dialog?.querySelector<HTMLButtonElement>('button')?.focus();const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();setArchiveOpen(false)}if(event.key==='Tab'&&dialog){const focus=[...dialog.querySelectorAll<HTMLElement>('button:not(:disabled),[href],input:not(:disabled)')];const first=focus[0],last=focus[focus.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}};document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);previous?.focus()}},[archiveOpen]);
 const [formVersion,setFormVersion]=useState(0);
 const [messageError,setMessageError]=useState(false);
 const [brandSaving,setBrandSaving]=useState(false);
 const [categorySaving,setCategorySaving]=useState(false);
 const [mediaLoaded,setMediaLoaded]=useState('');
 const [mediaSkuId,setMediaSkuId]=useState('');
 const [catalog,setCatalog]=useState<Catalog|null>(null);const [selected,setSelected]=useState<string|null>(null);const [media,setMedia]=useState<Media[]>([]);const [busy,setBusy]=useState(false);const [loading,setLoading]=useState(true);const [message,setMessage]=useState('');
 useEffect(()=>{if(embedded){setSelected(productId??null);setFormVersion(value=>value+1);setMessage('')}},[embedded,productId,createVersion]);
 const product=catalog?.products.find(item=>item.id===selected);
 const pvSafe=Boolean(product&&requestedPvAllowed(product.memberBasePrice,product.requestedPv)&&product.skus.filter(s=>!s.deletedAt&&s.status!=='INACTIVE').every(s=>requestedPvAllowed(s.memberBasePrice,s.requestedPv)));
 const load=useCallback(async()=>{const data=await request<Catalog>(base);setCatalog(data);},[]);
 useEffect(()=>{void load().catch(error=>{setMessageError(true);setMessage(error.message)}).finally(()=>setLoading(false));},[load]);
 useEffect(()=>{if(embedded||!catalog)return;const id=new URLSearchParams(window.location.search).get('productId');if(id&&catalog.products.some(p=>p.id===id))setSelected(id)},[embedded,catalog?.partnerId]);
 const mediaQuery=mediaSkuId&&product?.skus.some(sku=>sku.id===mediaSkuId)?`?skuId=${encodeURIComponent(mediaSkuId)}`:'';
 const mediaEndpoint=`/api/v1/merchant/products/${selected}/media`;
 const mediaKey=mediaEndpoint+mediaQuery;
 const visibleMedia=mediaLoaded===mediaKey?media:[];
 const primaryPreview=visibleMedia.find(image=>image.isPrimary)?.previewUrl;
 useEffect(()=>{setMediaLoaded('');setMedia([]);if(!selected)return;let active=true;void request<Media[]>(mediaEndpoint+mediaQuery).then(data=>{if(active){setMedia(data);setMediaLoaded(mediaKey)}}).catch(error=>{if(active){setMessageError(true);setMessage(error.message)}});return()=>{active=false}},[selected,mediaEndpoint,mediaQuery]);
 async function run(operation:()=>Promise<unknown>,refreshMedia=true){if(busy)return;setBusy(true);setMessage('');setMessageError(false);try{await operation();await load();if(selected&&refreshMedia)setMedia(await request<Media[]>(mediaEndpoint+mediaQuery));setMessage('บันทึกเรียบร้อยแล้ว');onSaved?.();}catch(error){setMessageError(true);setMessage(error instanceof Error?error.message:'ดำเนินการไม่สำเร็จ');}finally{setBusy(false);}}
 function save(event:FormEvent<HTMLFormElement>){event.preventDefault();if(brandSaving||categorySaving)return;const form=new FormData(event.currentTarget);void run(async()=>{const next=await request<Product>(product?`${base}/${product.id}`:base,product?'PATCH':'POST',{name:String(form.get('name')),description:String(form.get('description')),brandId:String(form.get('brandId')),categoryId:String(form.get('categoryId')),...prices(form,catalog!.canManageCost)});setCatalog(current=>current?{...current,products:[{...next,skus:current.products.find(item=>item.id===next.id)?.skus??next.skus},...current.products.filter(item=>item.id!==next.id)]}:current);setSelected(next.id);},false);}
 const content=<div className="product-admin-shell company-products-ui"><div className="admin-page-heading"><h2>จัดการสินค้า</h2><p>เพิ่มและแก้ไขสินค้า จัดการ SKU รูปภาพ สต๊อก และเผยแพร่ผ่านขั้นตอนตรวจสอบเดิม</p></div>
 {message&&<p className={`company-feedback ${messageError?'is-error':'is-success'}`} role={messageError?'alert':'status'}>{message}</p>}{loading&&<p aria-busy="true">กำลังโหลด…</p>}
 {!loading&&!catalog&&<button className="button" onClick={()=>void run(load)} disabled={busy}>ลองโหลดใหม่</button>}
 {catalog&&<><div className="company-catalog-toolbar"><div><span className="company-section-kicker">MDG OFFICIAL</span><p>{catalog.companyName}</p></div><div className="actions"><button className="button" disabled={busy||brandSaving||categorySaving} onClick={()=>setSelected(null)}>เพิ่มสินค้า</button><button className="secondary" disabled={busy||brandSaving||categorySaving} onClick={()=>void run(load)}>โหลดใหม่</button></div></div>
 <label className="company-product-select">เลือกสินค้า<select value={selected??''} disabled={busy||brandSaving||categorySaving} onChange={e=>setSelected(e.target.value||null)}><option value="">สินค้าใหม่</option>{catalog.products.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
 <form key={`${selected??'new'}-${formVersion}`} onSubmit={save} className="panel product-admin-panel"><header><div><h2>{product?'แก้ไขสินค้า':'เพิ่มสินค้า'}</h2><p>{product?'ข้อมูลทั่วไปและราคาสินค้า':'บันทึกข้อมูลสินค้าและราคาก่อน จากนั้นเพิ่ม SKU วันสะสม สต๊อก และรูปภาพ สินค้าใหม่จะเป็นฉบับร่างจนกว่าจะผ่านการตรวจสอบ'}</p></div><span className="company-form-badge">{product?'แก้ไขข้อมูล':'สินค้าใหม่'}</span></header><fieldset style={{border:0,padding:0,minWidth:0}} disabled={busy}><div className="form-grid">
 <label>ชื่อสินค้า<input name="name" minLength={2} maxLength={180} required defaultValue={product?.name}/></label><label>รายละเอียด<textarea name="description" rows={2} defaultValue={product?.description??''}/></label>
 <BrandPicker brands={catalog.brands} partnerId={catalog.partnerId} initialBrandId={product?.brandId} disabled={busy} onSavingChange={setBrandSaving} onCreated={brand=>setCatalog(current=>current?{...current,brands:[...current.brands.filter(item=>item.id!==brand.id),brand]}:current)}/>
 <CategoryPicker categories={catalog.categories} partnerId={catalog.partnerId} initialCategoryId={product?.categoryId} disabled={busy} onSavingChange={setCategorySaving} onCreated={(category,options)=>setCatalog(current=>current?{...current,categories:[...(options??current.categories).filter(item=>item.id!==category.id),category]}:current)}/>
 <PriceFields item={product} cost={catalog.canManageCost}/></div><div className="company-save-bar"><p>{busy?'กำลังบันทึก กรุณารอสักครู่…':'ตรวจสอบข้อมูลก่อนบันทึก'}</p><div className="actions"><button className="secondary" type="button" disabled={brandSaving||categorySaving} onClick={()=>{setFormVersion(value=>value+1);setMessage('')}}>ยกเลิก</button><button className="button" type="submit" disabled={brandSaving||categorySaving} aria-busy={busy}>{busy?'กำลังบันทึก…':'บันทึกสินค้า'}</button></div></div></fieldset></form>
 {product&&<><section className="panel"><h2>SKU และสต๊อก</h2>{product.skus.map(sku=><article key={sku.id}><form onSubmit={event=>{event.preventDefault();const form=new FormData(event.currentTarget);void run(()=>request(`${base}/${product.id}/skus/${sku.id}`,'PATCH',{name:String(form.get('name')),attributes:{...sku.attributes,accumulationDays:form.get('accumulationDays')===''?null:Number(form.get('accumulationDays'))},...prices(form,catalog.canManageCost)}));}}><fieldset style={{border:0,padding:0,minWidth:0}} disabled={busy}><h3>{sku.skuCode}</h3><label>ชื่อ SKU<input name="name" defaultValue={sku.name??''}/></label><div className="form-grid"><PriceFields item={sku} cost={catalog.canManageCost}/><label>วันสะสมที่ได้รับ (วัน)<input name="accumulationDays" type="number" min="0" max="2147483647" step="1" defaultValue={typeof sku.attributes?.accumulationDays==='number'?sku.attributes.accumulationDays:''}/></label></div><button className="button">บันทึก SKU</button></fieldset></form>
 <CompanyStockForm productId={product.id} skuId={sku.id} balances={sku.inventoryBalances} disabled={busy} onSaved={async()=>{await load();onSaved?.()}} onBusyChange={setBusy}/>
 <form onSubmit={event=>{event.preventDefault();const form=new FormData(event.currentTarget);void run(()=>request(`${base}/${product.id}/skus/${sku.id}/pv`,'PATCH',{policyVersionId:String(form.get('policyVersionId')),approvedBahtPerPv:String(form.get('approvedBahtPerPv')),pvEnabled:true}));}}><fieldset style={{border:0,padding:0,minWidth:0}} disabled={busy||!catalog.pvPolicies.length}><label>นโยบาย PV ฉบับร่าง<select name="policyVersionId" required>{catalog.pvPolicies.map(p=><option key={p.id} value={p.id}>{p.versionCode}</option>)}</select></label><label>บาทต่อ PV ที่อนุมัติ<input name="approvedBahtPerPv" type="number" min="5" step="0.01" required/></label><button className="button">บันทึกกฎ PV</button></fieldset></form></article>)}
 <form onSubmit={event=>{event.preventDefault();const form=new FormData(event.currentTarget);void run(()=>request(`${base}/${product.id}/skus`,'POST',{skuCode:String(form.get('skuCode')).toUpperCase(),name:String(form.get('name')),attributes:{accumulationDays:form.get('accumulationDays')===''?null:Number(form.get('accumulationDays'))},...prices(form,catalog.canManageCost)}));}}><fieldset style={{border:0,padding:0,minWidth:0}} disabled={busy}><h3>เพิ่ม SKU</h3><label>รหัส SKU<input name="skuCode" pattern={String.raw`[A-Za-z0-9][A-Za-z0-9._\-]{2,63}`} maxLength={64} title="ใช้ตัวอักษรอังกฤษ ตัวเลข จุด ขีดล่าง หรือขีดกลาง 3–64 ตัว" required/></label><label>ชื่อ<input name="name"/></label><div className="form-grid"><PriceFields cost={catalog.canManageCost}/><label>วันสะสมที่ได้รับ (วัน)<input name="accumulationDays" type="number" min="0" max="2147483647" step="1"/></label></div><button className="button">เพิ่ม SKU</button></fieldset></form></section>
 <section className="panel company-gallery">
 <h2>จัดการรูปภาพสินค้า</h2>
 <div className="company-gallery-summary">
 {primaryPreview&&<img src={primaryPreview} alt=""/>}
 <div><strong>{product.name}</strong><label>SKU<select disabled={busy} value={mediaQuery?mediaSkuId:''} onChange={event=>setMediaSkuId(event.target.value)}><option value="">รูปเดิมของสินค้า</option>{product.skus.filter(sku=>!sku.deletedAt).map(sku=><option key={sku.id} value={sku.id}>{sku.skuCode}</option>)}</select></label></div>
 </div>
 <div className="company-gallery-upload-panel"><h3>อัปโหลดรูปภาพสินค้า</h3>
 <ProductImageUpload key={mediaKey} productId={product.id} skuId={mediaQuery?mediaSkuId:undefined} imageCount={visibleMedia.length} disabled={busy||mediaLoaded!==mediaKey} onBusyChange={setBusy} onUploaded={setMedia}/>
 </div>
 <h3>รูปภาพสินค้า <small>({visibleMedia.length} รูป)</small></h3>
 {mediaLoaded!==mediaKey&&!messageError&&<p role="status">กำลังโหลดรูปภาพ…</p>}
 <div className={visibleMedia.some(image=>image.isPrimary)?'company-gallery-grid has-primary':'company-gallery-grid'}>
 {visibleMedia.map((item,index)=><ProductImageCard key={item.id} image={item} position={index+1} count={visibleMedia.length} disabled={busy}
  onMove={offset=>{const ids=visibleMedia.map(image=>image.id);[ids[index],ids[index+offset]]=[ids[index+offset]!,ids[index]!];void run(()=>request(mediaEndpoint+'/reorder'+mediaQuery,'PATCH',{ids}))}}
  onPrimary={()=>void run(()=>request(mediaEndpoint+'/'+item.id+'/primary','PATCH'))}
  onRemove={()=>void run(()=>request(mediaEndpoint+'/'+item.id,'DELETE'))}
  onApprove={catalog.canReviewProducts!==false&&item.moderationStatus==='PENDING'?()=>void run(()=>request(`${base}/${product.id}/media/${item.id}/approve`,'POST',{reason:'Company image reviewed in product workflow'})):undefined}/>)}

 </div>
 <p className="company-gallery-note"><b>คำแนะนำ:</b> ใช้รูปหลักเป็นภาพหน้าปกสินค้า และใช้รูปประกอบแสดงรายละเอียดเพิ่มเติม การเปลี่ยนแปลงรูปจะบันทึกทันที</p>
 </section>
 <section className="panel"><h2>สถานะเผยแพร่</h2>{catalog.canReviewProducts!==false&&<button className="button" disabled={busy} onClick={()=>setArchiveOpen(true)}>เก็บสินค้าออกจากรายการขาย</button>}<ProductReviewStatus product={product} canReview={catalog.canReviewProducts!==false} busy={busy} onRevision={note=>void run(()=>request(`${base}/${product.id}/actions/request-revision`,'POST',{note}))}/><div className="actions">{(['DRAFT','REVISION_REQUIRED'].includes(product.approvalStatus)?['submit']:product.approvalStatus==='SUBMITTED'?['start-review']:product.approvalStatus==='UNDER_REVIEW'?['approve']:product.approvalStatus==='APPROVED'?[product.publicationStatus==='PUBLISHED'?'suspend':'publish']:[]).filter(action=>catalog.canReviewProducts!==false||action==='submit').map(action=><button className="button" key={action} disabled={busy||(['approve','publish'].includes(action)&&!pvSafe)} onClick={()=>void run(()=>request(`${base}/${product.id}/actions/${action}`,'POST',{}))}>{({submit:'ส่งตรวจ', 'start-review':'เริ่มตรวจ',approve:'อนุมัติ',publish:'เปิดขาย',suspend:'ปิดขาย'} as Record<string,string>)[action]}</button>)}</div></section></>}
 </>}
 {archiveOpen&&product&&<div className="social-dialog-layer"><div ref={archiveDialog} className="social-dialog" role="dialog" aria-modal="true" aria-labelledby="archive-company-product-title"><h2 id="archive-company-product-title">เก็บสินค้าออกจากรายการขาย</h2><p>ยืนยันเก็บ “{product.name}” ตามขั้นตอนเดิมหรือไม่?</p><div className="dialog-actions"><button className="secondary" type="button" disabled={busy} onClick={()=>setArchiveOpen(false)}>ยกเลิก</button><button className="button" type="button" disabled={busy} onClick={()=>void run(async()=>{await request(`${base}/${product.id}`,'DELETE');setSelected(null);setArchiveOpen(false)},false)}>ยืนยันเก็บสินค้า</button></div></div></div>}
 </div>;
 return embedded?content:<AdminShell>{content}</AdminShell>;
}

