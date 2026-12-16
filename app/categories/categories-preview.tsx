'use client';
import Link from 'next/link';
import {products} from '../_preview/demo-data';
import {DemoNotice} from '../_preview/storefront';
import {useLocalePreference} from '../_i18n/locale-preference';
import {socialText} from '../_i18n/social-i18n';
import {Icon} from '../_social/icons';
import {CategoryIcon} from '../_social/category-icon';
import {SubpageHeader} from '../_social/subpage-header';
import {categoryHref,previewCategories} from '../_preview/category-catalog';

export function CategoriesPreview(){const {locale}=useLocalePreference();const t=(key:Parameters<typeof socialText>[1])=>socialText(locale,key);return <><DemoNotice/><main className="market-shell category-page"><SubpageHeader title={t('productCategories')} fallback="/"/><span className="eyebrow">DEMO / PREVIEW · Production loads active categories from API</span><section className="category-grid" aria-label={t('productCategories')}>{previewCategories.map(category=>{const count=products.filter(product=>product.categorySlug===category.slug).length;return <Link href={categoryHref(category)} key={category.slug} className="category-card"><span className="category-card-icon"><CategoryIcon iconKey={category.iconKey}/></span><span><b>{locale==='th'?category.nameTh:category.nameEn}</b><small>DEMO · {count} {t('products')}</small></span><Icon name="back" className="category-chevron"/></Link>})}</section></main></>}
