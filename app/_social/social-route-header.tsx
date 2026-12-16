'use client';
import Link from 'next/link';
import {useLocalePreference} from '../_i18n/locale-preference';
import {socialText} from '../_i18n/social-i18n';
import {Icon} from './icons';
import {SubpageHeader} from './subpage-header';
export function SocialRouteHeader({kind}:{kind:'chat'|'friends'|'notifications'}){const {locale}=useLocalePreference();const t=(key:Parameters<typeof socialText>[1])=>socialText(locale,key);return <SubpageHeader title={t(kind)} fallback={kind==='notifications'?'/':'/feed'} actions={kind==='chat'?<Link className="icon-button" href="/friends" aria-label={t('findFriends')}><Icon name="userPlus"/></Link>:undefined}/>}
