'use client';
import {useEffect,useRef,useState} from 'react';
import {marketplaceGet,type MarketPage} from './marketplace-api';

// Keep pagination state tied to its filters; stale responses must never mix catalogs.
export function usePagedCatalog(path:string,initialData:MarketPage|undefined,normalize:(path:string,page:MarketPage)=>MarketPage){
 const initial=useRef({path,page:initialData});
 const [state,setState]=useState(()=>({path,data:initialData?normalize(path,initialData):null as MarketPage|null,loading:!initialData,error:false,moreLoading:false,moreError:false}));
 const generation=useRef(0),pending=useRef(false),active=useRef<AbortController|null>(null);
 useEffect(()=>{
  const version=++generation.current;
  active.current?.abort();pending.current=false;
  if(initial.current.page&&initial.current.path===path){initial.current.page=undefined;return()=>{++generation.current;active.current?.abort();pending.current=false;};}
  const abort=new AbortController();active.current=abort;
  setState({path,data:null,loading:true,error:false,moreLoading:false,moreError:false});
  void marketplaceGet<MarketPage>(path,abort.signal).then(page=>{
   if(version===generation.current&&!abort.signal.aborted)setState({path,data:normalize(path,page),loading:false,error:false,moreLoading:false,moreError:false});
  }).catch(()=>{if(version===generation.current&&!abort.signal.aborted)setState({path,data:null,loading:false,error:true,moreLoading:false,moreError:false});});
  return()=>{++generation.current;abort.abort();active.current?.abort();pending.current=false;};
 },[path,normalize]);
 const current=state.path===path?state:{path,data:null,loading:true,error:false,moreLoading:false,moreError:false};
 async function loadMore(){
  const cursor=current.data?.nextCursor;
  if(!cursor||current.loading||pending.current)return;
  pending.current=true;
  const version=generation.current,abort=new AbortController();active.current=abort;
  setState(previous=>({...previous,moreLoading:true,moreError:false}));
  const [pathname,query='']=path.split('?');const params=new URLSearchParams(query);params.set('cursor',cursor);
  try{
   const page=normalize(path,await marketplaceGet<MarketPage>(`${pathname}?${params}`,abort.signal));
   if(version!==generation.current||abort.signal.aborted)return;
   if(page.nextCursor===cursor)throw Error('Catalog cursor did not advance');
   setState(previous=>{
    if(previous.path!==path||!previous.data)return previous;
    const ids=new Set(previous.data.items.map(item=>item.id));
    const added=page.items.filter(item=>{if(ids.has(item.id))return false;ids.add(item.id);return true;});
    return {...previous,data:{items:[...previous.data.items,...added],nextCursor:page.nextCursor},moreLoading:false,moreError:false};
   });
  }catch{if(version===generation.current&&!abort.signal.aborted)setState(previous=>({...previous,moreLoading:false,moreError:true}));}
  finally{if(version===generation.current)pending.current=false;}
 }
 return {...current,loadMore};
}
