'use client';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {SubpageHeader} from '../../_social/subpage-header';
export function CategoryHeader({nameTh,nameEn}:{nameTh:string;nameEn:string}){const {locale}=useLocalePreference();return <SubpageHeader title={locale==='th'?nameTh:nameEn} fallback="/categories"/>}
