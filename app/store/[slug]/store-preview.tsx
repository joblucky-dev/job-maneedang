'use client';
import {useMemo,useState} from 'react';
import type {DemoProduct} from '../../_preview/demo-data';
import {DemoNotice,ProductGrid} from '../../_preview/storefront';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {SubpageHeader} from '../../_social/subpage-header';
import {BusinessChatAction} from '../../_social/business-chat-action';
import {Icon} from '../../_social/icons';

export function StorePreview({slug,items}:{slug:string;items:DemoProduct[]}){
 const {locale}=useLocalePreference();const [query,setQuery]=useState('');const [category,setCategory]=useState('');const store=items[0]!.merchant;const th=locale==='th';const categories=[...new Set(items.map(item=>item.category))];
 const visible=useMemo(()=>items.filter(item=>(!category||item.category===category)&&(!query||`${item.name} ${item.brand}`.toLowerCase().includes(query.toLowerCase()))).slice(0,12),[category,items,query]);
 return <><SubpageHeader title={store} fallback="/"/><DemoNotice/><main className="market-shell seller-store"><section className="seller-store-profile"><div className="seller-logo" aria-hidden="true">MDG</div><div><span>PUBLIC SELLER · DEMO/PREVIEW</span><h1>{store}</h1><p>{th?'ร้านค้าที่ผ่านสถานะเผยแพร่ใน Preview · แสดงเฉพาะสินค้าสาธารณะที่อนุมัติแล้ว':'Preview published store · approved public products only.'}</p></div><BusinessChatAction kind="product" productId={items[0]!.id} previewHref={`/chat/product-${items[0]!.slug}`} className="seller-store-chat" ariaLabel={th?'แชทร้านค้า':'Chat with Store'}><Icon name="chat"/>{th?'แชทร้านค้า':'Chat with Store'}</BusinessChatAction></section><label className="store-search">{th?'ค้นหาในร้าน':'Search Store'}<input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={th?'ค้นหาสินค้าในร้าน (Preview)':'Search products in this store (Preview)'}/></label><div className="store-category-filter" role="group" aria-label={th?'หมวดสินค้าในร้าน':'Store categories'}><button type="button" className={!category?'active':''} onClick={()=>setCategory('')}>{th?'ทั้งหมด':'All'}</button>{categories.map(value=><button type="button" className={category===value?'active':''} onClick={()=>setCategory(value)} key={value}>{value}</button>)}</div><h2>{th?'สินค้าจากร้านนี้':'Products from this Store'} <small>{visible.length} · DEMO</small></h2>{visible.length?<ProductGrid items={visible}/>:<p className="empty-state">{th?'ไม่พบสินค้าในร้านนี้':'No products found in this store.'}</p>}</main></>
}
