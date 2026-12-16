'use client';
import {useLocalePreference} from '../../../_i18n/locale-preference';
import {translate,type TranslationKey} from '../../../_i18n/member-i18n';
import {SubpageHeader} from '../../../_social/subpage-header';
import type {incomeCategories} from '../../member-dashboard-model';
type IncomeType=(typeof incomeCategories)[number];
const labels:Record<IncomeType,TranslationKey>={personal:'income.personal',retail:'income.retail',pairing:'income.pairing',matching:'income.matching',unilevel:'income.unilevel',referral:'income.referral'};
export function EarningsDetail({type}:{type:IncomeType}){const {locale}=useLocalePreference();const t=(key:TranslationKey)=>translate(locale,key);return <main className="member-subpage"><SubpageHeader title={t(labels[type])} fallback="/me"/><header><span>DEMO / PREVIEW</span><p>{t('earnings.foundation')}</p></header><section className="member-empty"><p>{t('earnings.empty')}</p><small>{t('earnings.privacy')}</small></section></main>}
