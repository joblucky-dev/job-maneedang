'use client';

import {translate,type TranslationKey} from '../_i18n/member-i18n';
import {useLocalePreference} from '../_i18n/locale-preference';
import {SubpageHeader} from '../_social/subpage-header';

export default function MerchantLoading(){
 const {locale}=useLocalePreference();
 const t=(key:TranslationKey)=>translate(locale,key);
 return <><SubpageHeader title={t('seller.title')} fallback="/me/seller"/><main className="member-subpage seller-management-page"><section className="member-empty" role="status" aria-live="polite" aria-busy="true"><h1>{t('seller.title')}</h1><p>{t('member.loading')}</p></section></main></>;
}
