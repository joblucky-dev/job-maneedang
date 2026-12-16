export const activationEndpoint='/api/auth/corporate-owner/activate';
export function consumeActivationFragment(location:{hash:string;pathname:string},history:{replaceState:(data:unknown,unused:string,url:string)=>void}){
 const params=new URLSearchParams(location.hash.slice(1));
 const raw=params.get('token')??'';
 history.replaceState(null,'',location.pathname);
 return [...params.keys()].length===1&&/^[A-Za-z0-9_-]{43}$/.test(raw)?raw:'';
}
export async function submitActivation(fetcher:typeof fetch,token:string,password:string,enabled:boolean){
 if(!enabled||!/^[A-Za-z0-9_-]{43}$/.test(token))throw new Error('Activation unavailable');
 const response=await fetcher(activationEndpoint,{method:'POST',credentials:'include',cache:'no-store',headers:{'content-type':'application/json'},body:JSON.stringify({token,password})});
 if(!response.ok)throw new Error('Activation rejected');
}
