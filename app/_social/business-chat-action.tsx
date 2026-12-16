'use client';
import {demoMode} from '../_preview/data-mode';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useState,type ReactNode} from 'react';

const preview=demoMode;
type Props={kind:'product';productId:string;skuId?:string;previewHref:string;className?:string;children:ReactNode;ariaLabel:string}|{kind:'partner-shop';shopSlug:string;previewHref:string;className?:string;children:ReactNode;ariaLabel:string};
export function BusinessChatAction(props:Props){
 const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 if(preview)return <Link href={props.previewHref} className={props.className} aria-label={props.ariaLabel}>{props.children}</Link>;
 const open=async()=>{if(busy)return;setBusy(true);setError('');const origin='';const endpoint=props.kind==='product'?'product':'partner-shop';const body=props.kind==='product'?{productId:props.productId,skuId:props.skuId}:{shopSlug:props.shopSlug};try{const response=await fetch(`${origin}/api/v1/social/conversations/${endpoint}`,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify(body)});if(response.status===401){router.push(`/login?returnTo=${encodeURIComponent(location.pathname)}`);return}if(!response.ok)throw new Error('Conversation unavailable');const result=await response.json() as {id:string};router.push(`/chat?conversation=${encodeURIComponent(result.id)}`)}catch{setError('ไม่สามารถเปิดแชทได้ / Unable to open chat')}finally{setBusy(false)}};
 return <span className="business-chat-action"><button type="button" className={props.className} aria-label={props.ariaLabel} aria-busy={busy} disabled={busy} onClick={()=>void open()}>{props.children}</button>{error&&<small role="status">{error}</small>}</span>;
}
