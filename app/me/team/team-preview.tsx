'use client';
import {BinaryR17Tree} from './binary-r17-tree';
import {FormEvent,useEffect,useState} from 'react';
import {useLocalePreference} from '../../_i18n/locale-preference';
import {translate,type TranslationKey} from '../../_i18n/member-i18n';
import {SubpageHeader} from '../../_social/subpage-header';

const tabs=['direct','unilevel','binary'] as const;
type Tab=(typeof tabs)[number];
type Node={memberCode:string;displayName:string;position:string;status:'ACTIVE'|'INACTIVE';parentCode?:string|null;side?:'LEFT'|'RIGHT'|null;depth?:number;directCount?:number;relation?:string};
type Summary={members:number;direct:number;unilevel:number;left:number;right:number;pv:{left:null;right:null;weakLeg:null;strongLeg:null;carryForward:null;today:null}};
const labels:Record<Tab,TranslationKey>={direct:'team.direct',unilevel:'team.unilevel',binary:'team.binary'};

function PositionIcon({position}:{position:string}){return <span className={`network-position network-position-${position.toLowerCase()}`} aria-label={position}><b>{position}</b>{(position==='ST'||position==='SST')&&<i aria-hidden="true">♛</i>}</span>}
function MemberNode({node,onOpen}:{node:Node;onOpen:(node:Node)=>void}){return <button className="network-member" onClick={()=>onOpen(node)}><PositionIcon position={node.position}/><span><strong>{node.displayName}</strong><small>{node.memberCode} · {node.position} · {node.status}</small></span></button>}

export function TeamPreview(){
 const {locale}=useLocalePreference();const t=(key:TranslationKey,values:Record<string,string|number>={})=>translate(locale,key,values);
 const [tab,setTab]=useState<Tab>('direct');const [summary,setSummary]=useState<Summary|null>(null);const [nodes,setNodes]=useState<Node[]>([]);const [level,setLevel]=useState(1);const [depth,setDepth]=useState(3);const [selected,setSelected]=useState<Node|null>(null);const [error,setError]=useState(false);const [loading,setLoading]=useState(true);const [query,setQuery]=useState('');const [searchResult,setSearchResult]=useState<Node|null|undefined>();
 useEffect(()=>{const abort=new AbortController();void fetch('/api/v1/member/team/summary',{credentials:'include',signal:abort.signal}).then(async response=>{if(!response.ok)throw new Error();setSummary(await response.json() as Summary)}).catch(reason=>{if((reason as Error).name!=='AbortError')setError(true)});return()=>abort.abort()},[]);
 useEffect(()=>{const abort=new AbortController();setLoading(true);setError(false);const url=tab==='direct'?'/api/v1/member/team/direct?limit=50':tab==='unilevel'?`/api/v1/member/team/unilevel?level=${level}&limit=50`:`/api/v1/member/team/binary?depth=${depth}`;void fetch(url,{credentials:'include',signal:abort.signal}).then(async response=>{if(!response.ok)throw new Error();const result=await response.json() as {items?:Node[];nodes?:Node[]};setNodes(result.items??result.nodes??[]);setLoading(false)}).catch(reason=>{if((reason as Error).name!=='AbortError'){setError(true);setLoading(false)}});return()=>abort.abort()},[tab,level,depth]);
 async function search(event:FormEvent){event.preventDefault();const code=query.trim().toUpperCase();if(!code){setSearchResult(undefined);return}const response=await fetch(`/api/v1/member/team/search?memberCode=${encodeURIComponent(code)}`,{credentials:'include'});setSearchResult(response.ok?((await response.json() as {item:Node|null}).item):null)}
 const binaryNodes=nodes.filter(node=>Number.isInteger(node.depth));
 return <main className="member-subpage network-page"><SubpageHeader title={t('team.title')} fallback="/me"/><header><p>{t('team.safe')}</p></header>
  <form className="network-search" onSubmit={search}><label htmlFor="network-code">{t('team.search')}</label><div><input id="network-code" value={query} onChange={event=>setQuery(event.target.value)} placeholder="MDG0001"/><button>{t('team.searchAction')}</button></div></form>
  {searchResult!==undefined&&<section className="network-search-result" aria-live="polite">{searchResult?<MemberNode node={searchResult} onOpen={setSelected}/>:<p>{t('team.searchEmpty')}</p>}</section>}
  <div className="team-tabs" role="tablist" aria-label={t('team.title')}>{tabs.map(item=><button role="tab" aria-selected={tab===item} className={tab===item?'active':''} onClick={()=>setTab(item)} key={item}>{t(labels[item])}</button>)}</div>
  {tab==='binary'&&summary&&<section className="network-summary"><div><span>{t('team.left')}</span><b>{summary.left}</b></div><div><span>{t('team.right')}</span><b>{summary.right}</b></div><div><span>{t('team.totalBinary')}</span><b>{summary.left+summary.right}</b></div><div><span>PV</span><b>—</b></div></section>}
  {tab==='unilevel'&&<div className="network-levels" aria-label={t('team.level')}>{[1,2,3,4,5].map(item=><button key={item} className={level===item?'active':''} onClick={()=>setLevel(item)}>{t('team.levelN',{level:item})}</button>)}</div>}
  {tab==='binary'&&<div className="network-depth"><label htmlFor="network-depth">{t('team.depth')}</label><select id="network-depth" value={depth} onChange={event=>setDepth(Number(event.target.value))}>{[1,2,3,4,5].map(value=><option key={value} value={value}>{value}</option>)}</select></div>}
      <section
        className={tab === 'binary' ? 'network-tree' : 'team-preview-list'}
        aria-busy={loading}
      >
        {error ? (
          <article role="alert">
            <b>{t('team.title')}</b>
            <span>{t('orders.error')}</span>
          </article>
        ) : loading ? (
          <p>{t('orders.loading')}</p>
        ) : (tab === 'binary' ? binaryNodes : nodes).length ? (
          tab === 'binary' ? (
            <BinaryR17Tree
              nodes={binaryNodes}
              requestedDepth={depth}
              onOpenCode={(memberCode) =>
                setSelected(
                  binaryNodes.find(
                    (node) => node.memberCode === memberCode,
                  ) ?? null,
                )
              }
            />
          ) : (
            nodes.map((node) => (
              <MemberNode
                key={node.memberCode}
                node={node}
                onOpen={setSelected}
              />
            ))
          )
        ) : (
          <article className="network-empty">
            <b>{t(labels[tab])}</b>
            <span>
              {t(
                tab === 'direct'
                  ? 'team.emptyDirect'
                  : tab === 'unilevel'
                    ? 'team.emptyUnilevel'
                    : 'team.emptyBinary',
              )}
            </span>
          </article>
        )}
      </section>
  {selected&&<div className="network-sheet-backdrop" onClick={()=>setSelected(null)}><section className="network-sheet" role="dialog" aria-modal="true" aria-label={selected.memberCode} onClick={event=>event.stopPropagation()}><button className="network-sheet-close" onClick={()=>setSelected(null)} aria-label={t('team.close')}>×</button><PositionIcon position={selected.position}/><h2>{selected.displayName}</h2><p>{selected.memberCode}</p><dl><div><dt>{t('team.position')}</dt><dd>{selected.position}</dd></div><div><dt>{t('team.status')}</dt><dd>{selected.status}</dd></div><div><dt>{t('team.left')} / {t('team.right')} / PV</dt><dd>—</dd></div></dl></section></div>}
 </main>
}
