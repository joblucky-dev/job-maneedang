export const CURRENT_SESSION_LOGOUT_MARKER='mdg:current-session-logged-out';

type ReadableStorage=Pick<Storage,'getItem'>;
type WritableStorage=Pick<Storage,'setItem'|'removeItem'>;

export async function revokeCurrentSession(fetcher:typeof fetch=fetch){
 const response=await fetcher('/api/auth/logout',{method:'POST',credentials:'include',cache:'no-store'});
 // A 401 means the server already considers this cookie unauthenticated.
 if(!response.ok&&response.status!==401)throw new Error('current session logout failed');
}

export function markCurrentSessionLoggedOut(storage:WritableStorage){storage.setItem(CURRENT_SESSION_LOGOUT_MARKER,'1')}
export function clearCurrentSessionLogoutMarker(storage:WritableStorage){storage.removeItem(CURRENT_SESSION_LOGOUT_MARKER)}
export function currentSessionWasLoggedOut(storage:ReadableStorage){return storage.getItem(CURRENT_SESSION_LOGOUT_MARKER)==='1'}
