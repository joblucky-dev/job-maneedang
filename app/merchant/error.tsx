'use client';

import {translate,type TranslationKey} from '../_i18n/member-i18n';
import {useLocalePreference} from '../_i18n/locale-preference';
import {SubpageHeader} from '../_social/subpage-header';

export default function MerchantError({error:_error,reset}:{error:Error&{digest?:string};reset:()=>void}){
 const {locale}=useLocalePreference();
 const t=(key:TranslationKey)=>translate(locale,key);
 return <><SubpageHeader title={t('seller.title')} fallback="/me/seller"/><main className="member-subpage seller-management-page"><section className="member-empty" role="alert"><h1>{t('seller.loadError')}</h1><p>{t('seller.tryAgain')}</p><button type="button" className="button" onClick={reset}>{t('auth.retry')}</button></section></main></>;
}
