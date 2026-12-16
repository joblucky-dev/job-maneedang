import 'server-only';
import {cookies} from 'next/headers';

const LEGACY_COOKIE='mdg_legacy_activation';
function apiOrigin(){const value=process.env.NEXT_PUBLIC_API_ORIGIN;if(!value)throw new Error('API upstream is not configured');const url=new URL(value);if(url.username||url.password||url.search||url.hash||url.pathname!=='/'||(url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))))throw new Error('Invalid API upstream origin');return url.origin;}
export async function legacyServerGet<T>(path:string):Promise<T>{if(!path.startsWith('/')||path.includes('\\')||/[\u0000-\u001f]/.test(path))throw new Error('Invalid Legacy Activation path');const token=(await cookies()).get(LEGACY_COOKIE)?.value;if(!token)throw new Error('Legacy activation session required');const response=await fetch(`${apiOrigin()}/api/v1/legacy-activation${path}`,{headers:{accept:'application/json',cookie:`${LEGACY_COOKIE}=${token}`},cache:'no-store'});if(!response.ok)throw new Error(`Legacy Activation unavailable (${response.status})`);return response.json() as Promise<T>;}
