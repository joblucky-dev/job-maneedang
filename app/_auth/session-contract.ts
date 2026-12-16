export type MemberSessionState='authenticated'|'anonymous'|'error';

/** The API session guard is authoritative; a rendered member card is not proof of a session. */
export async function probeMemberSession(fetcher:typeof fetch=fetch,apiOrigin=''):Promise<MemberSessionState>{
  try {
    const response=await fetcher(`${apiOrigin}/api/auth/me`,{credentials:'include',cache:'no-store'});
    if(response.status===401)return 'anonymous';
    return response.ok?'authenticated':'error';
  } catch {
    return 'error';
  }
}
