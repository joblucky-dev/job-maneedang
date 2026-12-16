'use client';

import {useRouter} from 'next/navigation';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {productAdminText,type ProductAdminCopyKey} from '../../_i18n/product-admin-i18n';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {Icon} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';
import {productImageDisplayState} from './product-image-state';

const MAX_PRODUCT_IMAGES=6;
const MAX_IMAGE_BYTES=10*1024*1024;
const ALLOWED_IMAGE_TYPES=new Set(['image/jpeg','image/png','image/webp']);
const revokeAfterRender=(url:string)=>window.requestAnimationFrame(()=>URL.revokeObjectURL(url));
type Option={id:string;name?:string;nameTh?:string;nameEn?:string;status?:string;approvalStatus?:string};
type Media={id:string;isPrimary:boolean;sortOrder:number;processingStatus:string;scanStatus:string;moderationStatus:string;previewUrl:string|null};
type Sku={id:string;skuCode:string;name?:string|null;supplierPrice:string;memberBasePrice:string;retailPrice:string;status?:string;deletedAt?:string|null};
type Region={slug:string;nameTh:string;nameEn:string;provinces:string[]};
type Product={originProvince?:string|null;originDescription?:string|null;id:string;name:string;slug:string;description:string|null;brandId:string;categoryId:string;supplierPrice:string;memberBasePrice:string;retailPrice:string;status:string;approvalStatus:string;publicationStatus:string;skus:Sku[]};
type LoadState='loading'|'ready'|'auth'|'error';

const read=async(response:Response)=>{const value=await response.json().catch(()=>({}));if(!response.ok)throw new Error((value as {message?:string}).message??`HTTP ${response.status}`);return value};
const productResponse=(value:unknown):Product=>{if(!value||typeof value!=='object'||typeof (value as {id?:unknown}).id!=='string'||!Array.isArray((value as {skus?:unknown}).skus))throw new Error('Invalid Product response: skus collection is required');return value as Product};
const readProduct=async(response:Response)=>productResponse(await read(response));

export function ProductEditor({productId,reviewer=false,embedded=false,readOnly=false,onSaved}:{productId?:string;reviewer?:boolean;embedded?:boolean;readOnly?:boolean;onSaved?:()=>void}){
 const router=useRouter();
 const {locale}=useLocalePreference();
 const t=(key:ProductAdminCopyKey)=>key==='maxImages'?(locale==='th'?'รูปสินค้าสูงสุด 6 ภาพ':'Up to 6 product images'):productAdminText(locale,key);
 const [regions,setRegions]=useState<Region[]>([]);
 const [province,setProvince]=useState('');
 const [id,setId]=useState(productId??'');
 const [partnerId,setPartnerId]=useState('');
 const [product,setProduct]=useState<Product|null>(null);
 const [media,setMedia]=useState<Media[]>([]);
 const [brands,setBrands]=useState<Option[]>([]);
 const [categories,setCategories]=useState<Option[]>([]);
 const [state,setState]=useState<LoadState>('loading');
 const [busy,setBusy]=useState(false);
 const [progress,setProgress]=useState<number|null>(null);
 const [selectedFile,setSelectedFile]=useState<File|null>(null);
 const [previewUrl,setPreviewUrl]=useState<string|null>(null);
 const previewObjectUrl=useRef<string|null>(null);
 const [previewLoadFailed,setPreviewLoadFailed]=useState(false);
 const [uploadFailed,setUploadFailed]=useState(false);
 const [failedMediaIds,setFailedMediaIds]=useState<Set<string>>(()=>new Set());
 const [message,setMessage]=useState('');

 useEffect(()=>()=>{if(previewObjectUrl.current)URL.revokeObjectURL(previewObjectUrl.current)},[]);
 const clearLocalPreview=()=>{const previous=previewObjectUrl.current;previewObjectUrl.current=null;setSelectedFile(null);setPreviewUrl(null);setPreviewLoadFailed(false);setUploadFailed(false);if(previous)revokeAfterRender(previous)};
 const selectImage=(file?:File)=>{if(!file)return;if(!ALLOWED_IMAGE_TYPES.has(file.type)){setMessage(t('invalidImageType'));return}if(file.size>MAX_IMAGE_BYTES){setMessage(t('imageTooLarge'));return}const previous=previewObjectUrl.current;const url=URL.createObjectURL(file);previewObjectUrl.current=url;setSelectedFile(file);setPreviewUrl(url);setPreviewLoadFailed(false);setUploadFailed(false);setMessage('');if(previous)revokeAfterRender(previous)};
 const reloadMedia=async(key:string)=>setMedia(await read(await fetch(`/api/v1/merchant/products/${key}/media`,{credentials:'include'})) as Media[]);
 const reloadProduct=async(key:string)=>setProduct(await readProduct(await fetch(`/api/v1/merchant/products/${key}`,{credentials:'include',cache:'no-store'})));

 useEffect(()=>{const controller=new AbortController();void(async()=>{try{
  const response=await fetch(reviewer?`/api/v1/admin/seller-products/${productId}/options`:'/api/v1/seller/product-options',{credentials:'include',cache:'no-store',signal:controller.signal});
  if(response.status===401||response.status===403||response.status===404){setState('auth');return}
  const options=await read(response) as {shop:{id:string};brands:Option[];categories:Option[];regions:Region[]};
  if(controller.signal.aborted)return;
  setPartnerId(options.shop.id);setBrands(options.brands);setCategories(options.categories);setRegions(options.regions);
  if(productId){const row=await readProduct(await fetch(`/api/v1/merchant/products/${productId}`,{credentials:'include',cache:'no-store',signal:controller.signal}));if(controller.signal.aborted)return;setProduct(row);setProvince(row.originProvince??'');await reloadMedia(productId)}
  if(!controller.signal.aborted)setState('ready');
 }catch(error){if(!controller.signal.aborted){setMessage(error instanceof Error?error.message:t('loadError'));setState('error')}}})();return()=>controller.abort()},[productId,reviewer]);

 const save=async(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();if(busy)return;setBusy(true);setMessage('');try{const form=new FormData(event.currentTarget);const body={partnerId,originProvince:province||undefined,originDescription:String(form.get('originDescription'))||undefined,brandId:String(form.get('brandId')),categoryId:String(form.get('categoryId')),name:String(form.get('name')),description:String(form.get('description')),supplierPrice:String(form.get('supplierPrice')),memberBasePrice:String(form.get('memberBasePrice')),retailPrice:String(form.get('retailPrice'))};const creating=!id;const next=await readProduct(await fetch(creating?'/api/v1/merchant/products':`/api/v1/merchant/products/${id}`,{method:creating?'POST':'PATCH',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify(creating?body:{...body,partnerId:undefined})}));setProduct(next);setId(next.id);setMessage(t(creating?'draftSaved':'changesSaved'));onSaved?.();if(creating)router.replace(`/merchant/products/${next.id}`)}catch(error){setMessage(error instanceof Error?error.message:String(error))}finally{setBusy(false)}};

 const upload=(file:File)=>{if(busy)return;if(!id||media.length>=MAX_PRODUCT_IMAGES){setMessage(t('maxImages'));return}setBusy(true);setUploadFailed(false);setProgress(0);const xhr=new XMLHttpRequest();xhr.open('POST',`/api/v1/merchant/products/${id}/media`);xhr.withCredentials=true;xhr.upload.onprogress=event=>{if(event.lengthComputable)setProgress(Math.round(100*event.loaded/event.total))};xhr.onload=async()=>{setProgress(null);if(xhr.status>=200&&xhr.status<300){try{clearLocalPreview();await Promise.all([reloadMedia(id),reloadProduct(id)]);onSaved?.();setMessage(t('imageAdded'))}catch(error){setUploadFailed(true);setMessage(error instanceof Error?error.message:t('loadError'))}}else{let failure:string=t('uploadFailed');try{const value=JSON.parse(xhr.responseText||'{}') as {message?:string|string[]};failure=Array.isArray(value.message)?value.message.join(' · '):(value.message??failure)}catch{}setUploadFailed(true);setMessage(failure)}setBusy(false)};xhr.onerror=()=>{setBusy(false);setProgress(null);setUploadFailed(true);setMessage(t('connectionFailed'))};const form=new FormData();form.set('file',file);xhr.send(form)};
 const mediaAction=async(path:string,method:'PATCH'|'DELETE',body?:object)=>{setBusy(true);setMessage('');try{await read(await fetch(`/api/v1/merchant/products/${id}/media/${path}`,{method,credentials:'include',headers:body?{'content-type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined}));await Promise.all([reloadMedia(id),reloadProduct(id)]);onSaved?.();setMessage(t('imageSaved'))}catch(error){setMessage(error instanceof Error?error.message:String(error))}finally{setBusy(false)}};
 const reorder=(index:number,delta:number)=>{const next=[...media];const target=index+delta;if(target<0||target>=next.length)return;[next[index],next[target]]=[next[target]!,next[index]!];void mediaAction('reorder','PATCH',{ids:next.map(item=>item.id)})};

 const addSku=async(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();if(!product||busy)return;const formElement=event.currentTarget;setBusy(true);setMessage('');try{const form=new FormData(formElement);await read(await fetch(`/api/v1/merchant/products/${id}/skus`,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({skuCode:String(form.get('skuCode')).toUpperCase(),name:String(form.get('skuName')),attributes:{},supplierPrice:product.supplierPrice,memberBasePrice:product.memberBasePrice,retailPrice:product.retailPrice})}));formElement.reset();await reloadProduct(id);onSaved?.();setMessage(t('skuAdded'))}catch(error){setMessage(error instanceof Error?error.message:String(error))}finally{setBusy(false)}};
 const updateSku=async(event:FormEvent<HTMLFormElement>,skuId:string)=>{event.preventDefault();if(!product||busy)return;setBusy(true);setMessage('');try{const form=new FormData(event.currentTarget);await read(await fetch(`/api/v1/merchant/skus/${skuId}`,{method:'PATCH',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({name:String(form.get('skuName')),supplierPrice:String(form.get('supplierPrice')),memberBasePrice:String(form.get('memberBasePrice')),retailPrice:String(form.get('retailPrice'))})}));await reloadProduct(id);onSaved?.();setMessage(t('skuUpdated'))}catch(error){setMessage(error instanceof Error?error.message:String(error))}finally{setBusy(false)}};
 const addStock=async(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();if(!product||busy)return;setBusy(true);setMessage('');try{const form=new FormData(event.currentTarget);await read(await fetch(`/api/v1/seller/products/${id}/stock`,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({skuId:String(form.get('skuId')),requestId:crypto.randomUUID(),quantityDelta:Number(form.get('quantity')),reason:String(form.get('stockReason'))})}));onSaved?.();setMessage(t('stockSaved'))}catch(error){setMessage(error instanceof Error?error.message:String(error))}finally{setBusy(false)}};

 const editable=!readOnly&&(!product||['DRAFT','REVISION_REQUIRED','APPROVED'].includes(product.approvalStatus));
 const editNotice=product?.approvalStatus==='APPROVED'?t('approvedEditNotice'):product&&!editable?(['SUBMITTED','UNDER_REVIEW'].includes(product.approvalStatus)?t('reviewLocked'):product.approvalStatus==='REJECTED'?t('rejectedLocked'):t('statusLocked')):'';
 const activeSkus=(product?.skus??[]).filter(sku=>!sku.deletedAt&&sku.status!=='INACTIVE');
 const hasSku=activeSkus.length>0;
 const hasPrimary=media.some(item=>item.isPrimary&&item.processingStatus==='READY'&&item.scanStatus==='CLEAN');
 const canSubmit=Boolean(id&&editable&&!busy&&hasSku&&hasPrimary);
 const submit=async()=>{if(!hasSku){setMessage(t('missingSku'));return}if(!hasPrimary){setMessage(t('missingPrimary'));return}setBusy(true);setMessage('');try{await read(await fetch(`/api/v1/merchant/products/${id}/submit`,{method:'POST',credentials:'include'}));router.replace(`/merchant/products/${id}/status`)}catch(error){setMessage(error instanceof Error?error.message:String(error));setBusy(false)}};
 const title=id?t('editTitle'):t('createTitle');

 return <section className={`${embedded?'':'shell '}product-admin-shell`} data-locale={locale}>
  {!embedded&&<SubpageHeader title={title} fallback="/merchant/products"/>}
  {!embedded&&<ol className="product-admin-steps" aria-label={title}>{(['stepInfo','stepImages','stepSku','stepStock','stepReview'] as ProductAdminCopyKey[]).map((key,index)=><li key={key}><b>{index+1}</b><span>{t(key)}</span></li>)}</ol>}
  {state==='loading'&&<p role="status" aria-busy="true">{t('loading')}</p>}
  {state==='auth'&&<p role="alert">{t('sellerRequired')}</p>}
  {state==='error'&&<p role="alert">{t('loadError')}</p>}
  {state==='ready'&&<>
   {!readOnly&&editNotice&&<p className={`product-admin-rule ${editable?'is-warning':'is-locked'}`} role={editable?'status':'alert'}>{editNotice}</p>}
   <form className="panel form-grid product-admin-panel" onSubmit={save}>
    <header><div><h2>{t('productInfo')}</h2></div><span className="product-admin-step">1</span></header>
    <label>{t('name')}<input name="name" defaultValue={product?.name} required minLength={2} disabled={!editable||busy}/></label>
    {product&&<div className="product-slug-readonly"><span>{t('productUrl')}</span><code>{product.slug}</code><small>{t('slugGenerated')}</small></div>}
    <label className="wide">{t('description')}<textarea name="description" defaultValue={product?.description??''} disabled={!editable||busy}/></label>
    <label>{t('brand')}<select name="brandId" defaultValue={product?.brandId??''} required disabled={!editable||busy}><option value="">{t('chooseBrand')}</option>{brands.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
    <label>{t('category')}<select name="categoryId" defaultValue={product?.categoryId??''} required disabled={!editable||busy}><option value="">{t('chooseCategory')}</option>{categories.map(item=><option value={item.id} key={item.id}>{locale==='th'?(item.nameTh??item.name):(item.nameEn??item.nameTh??item.name)}</option>)}</select></label>
    <label>{locale==='th'?'จังหวัดต้นทาง':'Origin province'}<select name="originProvince" value={province} onChange={event=>setProvince(event.target.value)} disabled={!editable||busy}><option value="">{locale==='th'?'เลือกจังหวัด':'Choose province'}</option>{regions.map(region=><optgroup key={region.slug} label={locale==='th'?region.nameTh:region.nameEn}>{region.provinces.map(name=><option key={name}>{name}</option>)}</optgroup>)}</select><small>{regions.find(region=>region.provinces.includes(province))?.[locale==='th'?'nameTh':'nameEn']}</small></label>
    <label className="wide">{locale==='th'?'ข้อมูลแหล่งที่มา':'Product origin'}<textarea name="originDescription" defaultValue={product?.originDescription??''} maxLength={1000} disabled={!editable||busy}/></label>
    <label>{t('cost')}<input name="supplierPrice" defaultValue={product?.supplierPrice} required inputMode="decimal" disabled={!editable||busy}/></label>
    <label>{t('memberPrice')}<input name="memberBasePrice" defaultValue={product?.memberBasePrice} required inputMode="decimal" disabled={!editable||busy}/></label>
    <label>{t('retailPrice')}<input name="retailPrice" defaultValue={product?.retailPrice} required inputMode="decimal" disabled={!editable||busy}/></label>
    {!readOnly&&<button className="button wide" disabled={!editable||busy}>{t(id?'saveChanges':'saveDraft')}</button>}
   </form>

   <section className="panel form-grid product-admin-panel" aria-labelledby="product-images-title">
    <header><div><h2 id="product-images-title">{t('images')}</h2><p>{id?t('maxImages'):t('saveFirst')}</p></div><span className="product-media-count">{media.length} / {MAX_PRODUCT_IMAGES}</span></header>
    {!id?<p className="product-admin-locked">{t('saveFirst')}</p>:<>
     {editable&&!selectedFile&&<label className="product-image-upload" data-disabled={!editable||busy||media.length>=MAX_PRODUCT_IMAGES}><span className="product-upload-heading"><strong>{t('images')}</strong><small>{t('imageHint')}</small></span><span className="product-upload-empty"><Icon name="image"/><b>{t('noImageSelected')}</b></span><span className="product-upload-button">{media.length>=MAX_PRODUCT_IMAGES?t('maxImages'):t('uploadImage')}</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={!editable||busy||media.length>=MAX_PRODUCT_IMAGES} onChange={event=>{if(media.length>=MAX_PRODUCT_IMAGES){setMessage(t('maxImages'));event.currentTarget.value='';return}selectImage(event.currentTarget.files?.[0]);event.currentTarget.value=''}}/></label>}
     {selectedFile&&previewUrl&&<div className="product-upload-preview">
      <div className="product-upload-preview-frame">{previewLoadFailed?<div className="product-image-fallback" role="alert"><Icon name="image"/><strong>{t('uploadFailedTitle')}</strong></div>:<img src={previewUrl} alt="" onError={()=>setPreviewLoadFailed(true)}/>} {progress!==null&&<span className="product-media-state is-processing">{t('processing')}</span>}</div>
      {progress!==null?<p className="product-upload-progress" role="status" aria-live="polite">{t('uploading')}… {progress}%</p>:uploadFailed?<div className="product-upload-error" role="alert"><strong>{t('uploadFailedTitle')}</strong><button type="button" disabled={busy} onClick={()=>void upload(selectedFile)}>{t('retry')}</button></div>:null}
      <div className="actions"><button className="button" type="button" disabled={busy||previewLoadFailed} onClick={()=>void upload(selectedFile)}>{t('uploadImage')}</button><label className="secondary" data-disabled={busy}>{t('changeImage')}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event=>{selectImage(event.currentTarget.files?.[0]);event.currentTarget.value=''}}/></label><button type="button" disabled={busy} onClick={clearLocalPreview}>{t('cancel')}</button></div>
     </div>}
     <div className="product-media-grid">{media.map((item,index)=>{const displayState=productImageDisplayState(item,failedMediaIds.has(item.id));return <article className="product-media-card" key={item.id}><div className="product-media-preview">{displayState==='ready'&&item.previewUrl?<img src={item.previewUrl} alt="" loading="lazy" onError={()=>setFailedMediaIds(current=>new Set(current).add(item.id))}/>:<div className={`product-image-fallback is-${displayState}`} role={displayState==='error'?'alert':undefined}><Icon name="image"/><strong>{displayState==='error'?t('uploadFailedTitle'):t('processing')}</strong>{displayState==='error'&&<button type="button" onClick={()=>{setFailedMediaIds(current=>{const next=new Set(current);next.delete(item.id);return next});void reloadMedia(id)}}>{t('retry')}</button>}</div>}<span className={`product-media-state is-${displayState}`}>{displayState==='ready'?t('ready'):displayState==='error'?t('uploadFailedTitle'):t('processing')}</span>{item.isPrimary&&<span className="product-primary-badge">{t('primary')}</span>}</div><p>{item.moderationStatus}</p>{editable&&<div className="product-media-actions"><button type="button" disabled={busy||item.isPrimary||displayState!=='ready'} onClick={()=>void mediaAction(`${item.id}/primary`,'PATCH')}>{t('setPrimary')}</button><button type="button" aria-label={t('moveUp')} disabled={busy||index===0} onClick={()=>reorder(index,-1)}>↑</button><button type="button" aria-label={t('moveDown')} disabled={busy||index===media.length-1} onClick={()=>reorder(index,1)}>↓</button><button type="button" disabled={busy} onClick={()=>void mediaAction(item.id,'DELETE')}>{t('removeImage')}</button></div>}</article>})}</div>
    </>}
   </section>

   <section className="panel form-grid product-admin-panel" aria-labelledby="product-sku-title">
    <header><div><h2 id="product-sku-title">{t('skuSection')}</h2><p>{t('skuHelp')}</p></div><span className="product-admin-step">3</span></header>
    {!id||!product?<p className="product-admin-locked">{t('skuFirst')}</p>:<div className="wide product-sku-section">
     <div className="product-sku-list">{activeSkus.length?activeSkus.map(sku=><form className="product-sku-editor" key={sku.id} onSubmit={event=>void updateSku(event,sku.id)}><strong>{sku.skuCode}</strong><label>{t('skuName')}<input name="skuName" defaultValue={sku.name??''} disabled={!editable||busy}/></label><label>{t('cost')}<input name="supplierPrice" defaultValue={sku.supplierPrice} required inputMode="decimal" disabled={!editable||busy}/></label><label>{t('memberPrice')}<input name="memberBasePrice" defaultValue={sku.memberBasePrice} required inputMode="decimal" disabled={!editable||busy}/></label><label>{t('retailPrice')}<input name="retailPrice" defaultValue={sku.retailPrice} required inputMode="decimal" disabled={!editable||busy}/></label>{!readOnly&&<button className="button" disabled={!editable||busy}>{t('saveSku')}</button>}</form>):<span className="product-admin-validation" role="alert">{t('missingSku')}</span>}</div>
     {editable&&<form className="form-grid product-sku-add" onSubmit={addSku}>
     <label>{t('skuCode')}<input name="skuCode" required pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,63}" autoCapitalize="characters" disabled={!editable||busy}/></label>
     <label>{t('skuName')}<input name="skuName" disabled={!editable||busy}/></label>
     <button className="button wide" disabled={!editable||busy}>{t('addSku')}</button>
     </form>}
    </div>}
   </section>

   {!readOnly&&<section className="panel form-grid product-admin-panel" aria-labelledby="product-stock-title">
    <header><div><h2 id="product-stock-title">{t('stock')}</h2><p>{t('chooseSku')}</p></div><span className="product-admin-step">4</span></header>
    {!id||!product?<p className="product-admin-locked">{t('skuFirst')}</p>:!hasSku?<p className="product-admin-locked" role="status">{t('stockLocked')}</p>:<form className="wide form-grid" onSubmit={addStock}>
     <label>SKU<select name="skuId" required disabled={!editable||busy}><option value="">{t('chooseSku')}</option>{activeSkus.map(sku=><option value={sku.id} key={sku.id}>{sku.skuCode}{sku.name?` · ${sku.name}`:''}</option>)}</select></label>
     <label>{t('quantity')}<input name="quantity" type="number" min="1" step="1" required disabled={!editable||busy}/></label>
     <button className="button" disabled={!editable||busy||!hasSku}>{t('saveStock')}</button>
     <label>{locale==='th'?'เหตุผลปรับสต๊อก':'Stock adjustment reason'}<input name="stockReason" required minLength={3} maxLength={300} disabled={!editable||busy}/></label>
    </form>}
   </section>}

   {!reviewer&&<section className="panel form-grid product-admin-panel" aria-labelledby="product-review-title">
    <header><div><h2 id="product-review-title">{t('review')}</h2><p>{t('reviewHelp')}</p></div><span className="product-admin-step">5</span></header>
    {!hasSku&&<p className="product-admin-validation" role="alert">{t('missingSku')}</p>}
    {!hasPrimary&&<p className="product-admin-validation" role="alert">{t('missingPrimary')}</p>}
    <button type="button" className="button wide" disabled={!canSubmit} onClick={()=>void submit()}>{t('submitReview')}</button>
   </section>}
  </>}
  {message&&<p className="product-admin-message" role="status" aria-live="polite">{message}</p>}
 </section>;
}
