'use client';
import {AdminShell} from './admin-shell';
import {Icon} from '../_social/icons';
import {useLocalePreference} from '../_i18n/locale-preference';

export function MarketingPlaceholder({kind}:{kind:'promotions'|'broadcast'}){
 const {locale}=useLocalePreference();
 const promotion=kind==='promotions';
 const title=locale==='th'?(promotion?'โปรโมชั่น':'ประกาศข่าวสาร'):(promotion?'Promotions':'Broadcast');
 return <AdminShell><section className="panel" aria-labelledby="marketing-page-heading"><p className="eyebrow">{locale==='th'?'การตลาดและสื่อสาร':'Marketing and communications'}</p><h1 id="marketing-page-heading"><Icon name={promotion?'tags':'megaphone'}/> {title}</h1><div className="admin-preview-empty" role="status"><h2>{locale==='th'?'เร็ว ๆ นี้':'Coming soon'}</h2><p>{locale==='th'?(promotion?'พื้นที่จัดการโปรโมชั่นจะเปิดให้ใช้งานในอนาคต':'พื้นที่ประกาศข่าวสารจะเปิดให้ใช้งานในอนาคต'):(promotion?'Promotion management will be available in a future release.':'Broadcast announcements will be available in a future release.')}</p></div></section></AdminShell>;
}
