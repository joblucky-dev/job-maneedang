'use client';
import {useLocalePreference} from '../_i18n/locale-preference';
import {purchaseText,socialText} from '../_i18n/social-i18n';
import {SubpageHeader} from './subpage-header';
export function CommerceRouteHeader({kind}:{kind:'cart'|'checkout'|'search'}){const {locale}=useLocalePreference();const title=kind==='cart'?socialText(locale,'cart'):kind==='checkout'?purchaseText(locale,'checkoutTitle'):socialText(locale,'search');const fallback=kind==='checkout'?'/cart':'/';return <SubpageHeader title={title} fallback={fallback}/>}
