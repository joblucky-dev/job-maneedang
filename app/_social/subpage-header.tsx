'use client';
import type {ReactNode} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {Icon} from './icons';
import {backFallbackFor,isShoppingBrowsingRoute} from './navigation-policy';
import {CartLink} from './cart-link';
import {useLocalePreference} from '../_i18n/locale-preference';
import {socialText} from '../_i18n/social-i18n';
export function BackButton({title,fallback,className}:{title:string;fallback?:string;className?:string}){const router=useRouter();const pathname=usePathname();const {locale}=useLocalePreference();const safeFallback=fallback??backFallbackFor(pathname);const goBack=()=>router.push(safeFallback);return <button type="button" className={['system-back-button',className].filter(Boolean).join(' ')} onClick={goBack} aria-label={locale==='th'?`ย้อนกลับ: ${title}`:`Back: ${title}`}><Icon name="back"/></button>}
export function SubpageHeader({title,fallback,actions,share=false}:{title:string;fallback?:string;actions?:ReactNode;share?:boolean}){const pathname=usePathname();const {locale}=useLocalePreference();const shopping=isShoppingBrowsingRoute(pathname);return <header className="subpage-header"><BackButton title={title} fallback={fallback}/><h1>{title}</h1>{(actions||share||shopping)&&<div className="subpage-header-actions">{share&&<button type="button" className="icon-button" aria-label={locale==='th'?'แชร์':'Share'}><Icon name="share"/></button>}{actions}{shopping&&<CartLink className="icon-button" label={socialText(locale,'cart')}/>}</div>}</header>}
