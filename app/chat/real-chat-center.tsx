'use client';

import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {useEffect,useMemo,useState} from 'react';
import {SubpageHeader} from '../_social/subpage-header';

type Participant={user?:{displayName?:string|null};member?:{socialProfile?:{displayName?:string|null;handle?:string|null}|null}|null};
type ConversationItem={conversationId:string;unreadCount:number;conversation:{id:string;type:string;participants:Participant[];partner?:{publicStoreName?:string|null;businessName?:string|null}|null;partnerShop?:{nameTh?:string|null;nameEn?:string|null}|null;messages:Array<{id:string;type:string;createdAt:string}>}};
type Message={id:string;senderUserId:string;type:string;body?:string|null;createdAt:string};

const origin=()=>'';

function conversationName(item:ConversationItem){
 const peer=item.conversation.participants[0];
 return peer?.member?.socialProfile?.displayName??peer?.user?.displayName??item.conversation.partner?.publicStoreName??item.conversation.partner?.businessName??item.conversation.partnerShop?.nameTh??item.conversation.partnerShop?.nameEn??'การสนทนา';
}

export function RealChatCenter(){
 const query=useSearchParams();
 const selected=query.get('conversation');
 const [state,setState]=useState<'loading'|'ready'|'auth'|'error'>('loading');
 const [items,setItems]=useState<ConversationItem[]>([]);
 const [messages,setMessages]=useState<Message[]>([]);
 const [draft,setDraft]=useState('');
 const [sending,setSending]=useState(false);
 const current=useMemo(()=>items.find(item=>item.conversationId===selected),[items,selected]);

 useEffect(()=>{const abort=new AbortController();setState('loading');void fetch(`${origin()}/api/v1/social/conversations?limit=30`,{credentials:'include',signal:abort.signal}).then(async response=>{if(response.status===401||response.status===403){setState('auth');return}if(!response.ok)throw new Error('Chat unavailable');const result=await response.json() as {items?:ConversationItem[]};setItems(result.items??[]);setState('ready')}).catch(error=>{if((error as Error).name!=='AbortError')setState('error')});return()=>abort.abort()},[]);

 useEffect(()=>{if(!selected||state!=='ready')return;const abort=new AbortController();void fetch(`${origin()}/api/v1/social/conversations/${encodeURIComponent(selected)}/messages?limit=50`,{credentials:'include',signal:abort.signal}).then(async response=>{if(response.status===401||response.status===403){setState('auth');return}if(!response.ok)throw new Error('Messages unavailable');const result=await response.json() as {items?:Message[]};setMessages([...(result.items??[])].reverse());void fetch(`${origin()}/api/v1/social/conversations/${encodeURIComponent(selected)}/read`,{method:'PATCH',credentials:'include'})}).catch(error=>{if((error as Error).name!=='AbortError')setState('error')});return()=>abort.abort()},[selected,state]);

 const send=async()=>{const body=draft.trim();if(!selected||!body||sending)return;setSending(true);try{const response=await fetch(`${origin()}/api/v1/social/conversations/${encodeURIComponent(selected)}/messages`,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify({type:'TEXT',body})});if(response.status===401||response.status===403){setState('auth');return}if(!response.ok)throw new Error('Send unavailable');const message=await response.json() as Message;setMessages(all=>[...all,message]);setDraft('')}catch{setState('error')}finally{setSending(false)}};

 if(state==='loading')return <main className="social-shell" aria-busy="true"><h1>แชท</h1><p>กำลังโหลดการสนทนา…</p></main>;
 if(state==='auth')return <main className="social-shell"><h1>แชท</h1><section className="empty-social"><h2>กรุณาเข้าสู่ระบบ</h2><p>เข้าสู่ระบบเพื่อดูการสนทนาของคุณ</p><Link className="social-button" href="/login?returnTo=%2Fchat">เข้าสู่ระบบ</Link></section></main>;
 if(state==='error')return <main className="social-shell"><h1>แชท</h1><section className="empty-social" role="alert"><h2>โหลดแชทไม่สำเร็จ</h2><p>ไม่มีการแสดงข้อมูลตัวอย่างแทนข้อมูลจริง</p><button className="social-button" type="button" onClick={()=>location.reload()}>ลองอีกครั้ง</button></section></main>;
 if(selected&&current)return <><SubpageHeader title={conversationName(current)} fallback="/chat"/><main className="social-shell chat-shell"><section className="chat-panel">{messages.length?messages.map(message=><div className="message" key={message.id}>{message.body??message.type}</div>):<div className="empty-social"><p>ยังไม่มีข้อความ</p></div>}<div className="chat-compose"><label><span className="sr-only">ส่งข้อความ</span><input value={draft} onChange={event=>setDraft(event.target.value)} onKeyDown={event=>event.key==='Enter'&&void send()} placeholder="ส่งข้อความ"/></label><button className="social-button send-button" type="button" disabled={!draft.trim()||sending} onClick={()=>void send()}>ส่ง</button></div></section></main></>;
 return <main className="social-shell"><h1>แชท</h1>{items.length?<div className="social-list">{items.map(item=><Link className="chat-row" href={`/chat?conversation=${encodeURIComponent(item.conversationId)}`} key={item.conversationId}><div><b>{conversationName(item)}</b><small>{item.conversation.type}</small></div>{item.unreadCount>0&&<span className="social-pill">{item.unreadCount}</span>}</Link>)}</div>:<section className="empty-social"><h2>ยังไม่มีการสนทนา</h2><p>เมื่อคุณเริ่มคุยกับร้านค้า การสนทนาจะแสดงที่นี่</p></section>}</main>;
}
