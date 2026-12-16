'use client';
import {useEffect,useState} from 'react';
import {previewMode} from '../../_preview/demo-data';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {socialText} from '../../_i18n/social-i18n';
import {SubpageHeader} from '../../_social/subpage-header';
import {demoPartnerShops} from '../demo-shops';
import {demoShopView,partnerShopApiPath,publicShopView,type PartnerShopView,type PublicPartnerShop} from '../partner-shop-api';
import {PartnerShopProfile} from './partner-shop-profile';

export function PartnerShopPageClient({slug}:{slug:string}){
 const {locale}=useLocalePreference();const demo=demoPartnerShops.find(item=>item.slug===slug);const [apiShop,setApiShop]=useState<PublicPartnerShop|null>(null);const [state,setState]=useState<'loading'|'ready'|'missing'>(previewMode?'ready':'loading');
 useEffect(()=>{if(previewMode)return;const abort=new AbortController();void fetch(partnerShopApiPath(`/${encodeURIComponent(slug)}`),{signal:abort.signal}).then(async response=>{if(response.status===404){setState('missing');return}if(!response.ok)throw new Error();setApiShop(await response.json() as PublicPartnerShop);setState('ready')}).catch(error=>{if((error as Error).name!=='AbortError')setState('missing')});return()=>abort.abort()},[slug]);
 let shop:PartnerShopView|null=null;if(previewMode&&demo)shop=demoShopView(demo,locale,socialText(locale,demo.category));else if(apiShop)shop=publicShopView(apiShop,locale);
 if(state==='loading')return <><SubpageHeader title={locale==='th'?'ร้านค้าพันธมิตร':'Partner shop'} fallback="/shops"/><main className="partner-profile-shell"><div className="partner-gallery-empty" role="status">{locale==='th'?'กำลังโหลดร้านค้า…':'Loading shop…'}</div></main></>;
 if(!shop)return <><SubpageHeader title={locale==='th'?'ร้านค้าพันธมิตร':'Partner shop'} fallback="/shops"/><main className="partner-profile-shell"><div className="partner-gallery-empty" role="alert"><h1>{locale==='th'?'ไม่พบร้านค้า':'Shop not found'}</h1></div></main></>;
 return <PartnerShopProfile shop={shop}/>;
}
