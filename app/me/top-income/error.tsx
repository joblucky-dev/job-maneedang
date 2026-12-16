'use client';
import {translate} from '../../_i18n/member-i18n';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {Icon} from '../../_social/icons';
import {SubpageHeader} from '../../_social/subpage-header';
export default function ErrorPage({reset}:{reset:()=>void}){const {locale}=useLocalePreference();return <main className="top-income-page"><SubpageHeader title={translate(locale,'ranking.title')} fallback="/me"/><section className="top-income-state" role="alert"><Icon name="info"/><h2>{translate(locale,'ranking.error')}</h2><button className="button" type="button" onClick={reset}>{translate(locale,'ranking.retry')}</button></section></main>}
