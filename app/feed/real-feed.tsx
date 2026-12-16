'use client';

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useLocalePreference} from '../_i18n/locale-preference';
import {socialText} from '../_i18n/social-i18n';
import {Icon} from '../_social/icons';

type FeedTab='for-you'|'friends'|'latest';
type FeedPost={id:string;body:string;createdAt:string;author:{socialProfile:{handle:string;displayName:string;avatarUrl:string|null}|null};products:Array<{product:{id:string;slug:string;name:string;retailPrice:string;publicationStatus:string}}> ;_count:{likes:number;comments:number}};
type FeedPage={items:FeedPost[];nextCursor:string|null};
const apiOrigin='';

export function RealFeed(){
  const {locale}=useLocalePreference();const t=(key:Parameters<typeof socialText>[1])=>socialText(locale,key);
  const [tab,setTab]=useState<FeedTab>('for-you');const [posts,setPosts]=useState<FeedPost[]>([]);
  const [state,setState]=useState<'loading'|'ready'|'error'|'auth'>('loading');
  useEffect(()=>{const abort=new AbortController();setState('loading');setPosts([]);
    void fetch(`${apiOrigin}/api/v1/social/feed?tab=${tab}`,{credentials:'include',signal:abort.signal})
      .then(async response=>{if(response.status===401||response.status===403){setState('auth');return null}if(!response.ok)throw new Error('Feed unavailable');return response.json() as Promise<FeedPage>})
      .then(page=>{if(!page||abort.signal.aborted)return;setPosts(Array.isArray(page.items)?page.items:[]);setState('ready')})
      .catch(()=>{if(!abort.signal.aborted)setState('error')});return()=>abort.abort();
  },[tab]);
  return <main className="social-shell feed-shell"><div className="social-title"><div><h1>{t('feed')}</h1><p className="social-muted">Social Commerce</p></div></div>
    <div className="feed-tabs sticky-tabs" role="tablist" aria-label={t('feed')}>{([['for-you','forYou'],['friends','friends'],['latest','latest']] as const).map(([key,label])=><button key={key} type="button" role="tab" aria-selected={tab===key} className={tab===key?'active':''} onClick={()=>setTab(key)}>{t(label)}</button>)}</div>
    {state==='loading'&&<p className="empty-social" role="status">{locale==='th'?'กำลังโหลดฟีด…':'Loading feed…'}</p>}
    {state==='auth'&&<section className="empty-social"><Icon name="users" width="34" height="34"/><h2>{locale==='th'?'เข้าสู่ระบบสมาชิกเพื่อดูฟีด':'Sign in as a member to see the feed'}</h2><Link className="social-button" href="/login">{locale==='th'?'เข้าสู่ระบบ':'Sign in'}</Link></section>}
    {state==='error'&&<p className="empty-social" role="alert">{locale==='th'?'โหลดฟีดไม่สำเร็จ โปรดลองอีกครั้ง':'Unable to load the feed. Please try again.'}</p>}
    {state==='ready'&&posts.length===0&&<section className="empty-social"><Icon name="users" width="34" height="34"/><h2>{tab==='friends'?t('noFriendPosts'):locale==='th'?'ยังไม่มีโพสต์':'No posts yet'}</h2></section>}
    {state==='ready'&&posts.map(post=>{const profile=post.author.socialProfile;const name=profile?.displayName|| (locale==='th'?'สมาชิก':'Member');return <article className="social-card" key={post.id}><header className="post-head"><span className="avatar-demo" role="img" aria-label={name}>{name.slice(0,2)}</span><div>{profile?<Link href={`/u/${encodeURIComponent(profile.handle)}`}><b>{name}</b></Link>:<b>{name}</b>}<small>{new Date(post.createdAt).toLocaleString(locale==='th'?'th-TH':'en-US')}</small></div></header><p className="post-copy">{post.body}</p>{post.products.filter(pin=>pin.product.publicationStatus==='PUBLISHED').map(pin=><div className="pinned-product" key={pin.product.id}><div className="product-demo-image" aria-hidden="true"><Icon name="shop"/></div><div><b>{pin.product.name}</b><span>{Number(pin.product.retailPrice).toLocaleString(locale==='th'?'th-TH':'en-US')} ฿</span></div><Link href={`/product/${encodeURIComponent(pin.product.slug)}`} aria-label={`${t('viewProduct')}: ${pin.product.name}`}>{t('viewProduct')}</Link></div>)}<footer className="post-actions"><span><Icon name="heart"/>{t('like')} {post._count.likes}</span><span><Icon name="comment"/>{t('comments')} {post._count.comments}</span></footer></article>})}
  </main>;
}
