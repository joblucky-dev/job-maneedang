import 'server-only';
import {cookies} from 'next/headers';

const SESSION_COOKIE='mdg_session';

function apiOrigin(){
 const value=process.env.NEXT_PUBLIC_API_ORIGIN;
 if(!value)throw new Error('API upstream is not configured');
 const url=new URL(value);
 if(url.username||url.password||url.search||url.hash||url.pathname!=='/' ||
   (url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))))
  throw new Error('Invalid API upstream origin');
 return url.origin;
}

/** Fetch initial real Marketplace data on the server and forward only MDG's session cookie. */
export async function marketplaceServerGet<T>(path:string,publicReference=false):Promise<T>{
 if(!path.startsWith('/')||path.includes('\\')||/[\u0000-\u001f]/.test(path))throw new Error('Invalid Marketplace path');
 const session=(await cookies()).get(SESSION_COOKIE)?.value;
 const headers=new Headers({accept:'application/json'});
 if(session)headers.set('cookie',`${SESSION_COOKIE}=${session}`);
 const response=await fetch(`${apiOrigin()}/api/v1/marketplace${path}`,{
  headers,
  ...(session||!publicReference?{cache:'no-store' as const}:{next:{revalidate:60}}),
 });
 if(!response.ok)throw new Error(`Marketplace unavailable (${response.status})`);
 return response.json() as Promise<T>;
}
