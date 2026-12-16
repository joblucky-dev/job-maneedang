'use client';
import Link from 'next/link';
import {useLocalePreference} from '../_i18n/locale-preference';
import {socialText} from '../_i18n/social-i18n';
import {isDemoPromotionActive,money,products} from './demo-data';
export function CommercePromotion(){const {locale}=useLocalePreference();const t=(key:Parameters<typeof socialText>[1])=>socialText(locale,key);const promoted=products.filter(product=>isDemoPromotionActive(product)&&product.promotion?.promotionFeatured).slice(0,2);if(!promoted.length)return null;return <section className="promotion-strip" aria-labelledby="promotion-title"><div><span className="promotion-kicker">DEMO / PREVIEW</span><h2 id="promotion-title">{t('promotions')}</h2><p>{t('promotionHint')}</p></div><div className="promotion-strip-items">{promoted.map(product=><Link href={`/product/${product.slug}?source=promotion`} key={product.slug}><span>DEMO CAMPAIGN</span><b>{product.name}</b><small>{money(product.promotion?.promotionDisplayPrice??product.member)} · {t('viewPromotion')}</small></Link>)}</div></section>}
