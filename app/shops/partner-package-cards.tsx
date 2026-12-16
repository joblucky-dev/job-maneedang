'use client';
import Link from 'next/link';
import {Icon} from '../_social/icons';

const previewPackages=[
 {code:'STANDARD',tierTh:'สแตนดาด',nameEn:'Standard',price:'990฿',periodTh:'เดือน',periodEn:'month',fitTh:'เหมาะสำหรับร้านค้าขนาดเล็ก',fitEn:'Best for small shops'},
 {code:'PREMIUM',tierTh:'พรีเมียม',nameEn:'Premium',price:'9,990฿',periodTh:'ปี',periodEn:'year',fitTh:'เหมาะสำหรับร้านค้าขนาดกลาง-ใหญ่',fitEn:'Best for medium to large shops'},
] as const;

export function PartnerPackageCards({locale}:{locale:'th'|'en'}){
 return <section className="partner-package-section" aria-label={locale==='th'?'แพ็กเกจร้านค้าพันธมิตร':'Partner Shop packages'}>
  <aside className="partner-apply-cta partner-apply-refined"><div><strong>{locale==='th'?'ร่วมเป็นร้านค้าพันธมิตรกับ MDG':'Become an MDG Partner Shop'}</strong><span>{locale==='th'?<>เพิ่มลูกค้า ขยายธุรกิจ ไปด้วยกัน<br/>กับระบบสมาชิก MDG</>:'Grow your customer base and business with the MDG membership system.'}</span></div><img className="partner-apply-art" src="/partner/mdg-partner-shop.svg" alt="" aria-hidden="true"/><Link href="/shops/apply"><strong>{locale==='th'?'สมัครเป็นพันธมิตร':'Apply as a Partner'}</strong> <span aria-hidden="true">›</span></Link></aside>
  <div className="partner-package-grid">{previewPackages.map(item=><article className={item.code==='PREMIUM'?'premium':''} key={item.code}><i><Icon name={item.code==='PREMIUM'?'premium':'partnerShop'}/></i><div><small>{locale==='th'?<>แพ็กเกจร้านค้า <b>{item.tierTh}</b></>:<>Shop package <b>{item.nameEn}</b></>}</small><h2>{item.nameEn}</h2></div><strong>{item.price} <span>/ {locale==='th'?item.periodTh:item.periodEn}</span></strong><p>{locale==='th'?item.fitTh:item.fitEn}</p><Link href={`/shops/packages/${item.code.toLowerCase()}`}>{locale==='th'?'ดูรายละเอียด':'View details'}<span aria-hidden="true">›</span></Link></article>)}</div>
 </section>
}
