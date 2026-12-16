'use client';
import {translate} from '../../_i18n/member-i18n';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {Icon} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';
export default function Loading(){const {locale}=useLocalePreference();return <main className="top-income-page"><SubpageHeader title={translate(locale,'ranking.title')} fallback="/me"/><section className="top-income-state" aria-busy="true"><Icon name="trophy"/><h2>{translate(locale,'ranking.loading')}</h2></section></main>}
