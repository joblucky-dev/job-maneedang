'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {adminIdentityText} from '../../_i18n/admin-identity-i18n';
import {useLocalePreference} from '../../_i18n/locale-preference';

type Identity={id:string;legalFirstName:string;legalLastName:string;nationalIdMasked:string;status:string;submittedAt:string|null;updatedAt:string;member:{memberCode:string;user:{displayName:string}}};
type Queue={identities:Identity[]};

export default function IdentityReviewPreview(){
  const {locale}=useLocalePreference();const t=(key:Parameters<typeof adminIdentityText>[1])=>adminIdentityText(locale,key);
  const [rows,setRows]=useState<Identity[]>([]);const [state,setState]=useState<'loading'|'ready'|'error'>('loading');
  useEffect(()=>{const abort=new AbortController();void fetch('/api/v1/admin/identity/queue',{credentials:'include',cache:'no-store',signal:abort.signal}).then(async response=>{if(!response.ok)throw new Error('queue');return response.json() as Promise<Queue>}).then(data=>{setRows(data.identities);setState('ready')}).catch(error=>{if((error as Error).name!=='AbortError')setState('error')});return()=>abort.abort()},[]);
  const label=(status:string)=>t((`status${status}`) as Parameters<typeof adminIdentityText>[1]);
  return <div className="admin-kyc-page"><header className="admin-page-heading"><span className="eyebrow">KYC · RBAC · AUDIT</span><h1>{t('title')}</h1><p>{t('subtitle')}</p></header>{state==='loading'?<p role="status">{t('loading')}</p>:state==='error'?<p className="admin-kyc-feedback is-error" role="alert">{t('loadError')}</p>:rows.length===0?<section className="admin-kyc-empty"><p>{t('empty')}</p></section>:<section className="admin-kyc-list" aria-label={t('title')}>{rows.map(row=><article key={row.id}><div className="admin-kyc-card-heading"><div><b>{row.member.memberCode}</b><span>{row.member.user.displayName}</span></div><span className={`admin-kyc-status is-${row.status.toLowerCase()}`}>{label(row.status)}</span></div><dl><dt>{t('legalName')}</dt><dd>{row.legalFirstName} {row.legalLastName}</dd><dt>{t('nationalId')}</dt><dd>{row.nationalIdMasked}</dd><dt>{t('updatedAt')}</dt><dd>{new Date(row.updatedAt).toLocaleString(locale==='th'?'th-TH':'en-US')}</dd></dl><Link className="admin-kyc-primary" href={`/admin/identity/${row.id}`}>{t('open')}</Link></article>)}</section>}</div>
}
