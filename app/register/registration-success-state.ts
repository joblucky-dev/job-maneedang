export const NEW_MEMBER_SUCCESS_KEY='mdg.new-member-registration-success';
const MEMBER_CODE=/^MDG[A-Z0-9]{4,32}$/;
const MAX_AGE_MS=24*60*60*1000;

type StoredSuccess={memberCode:string;createdAt:number};
type SessionStore=Pick<Storage,'getItem'|'setItem'|'removeItem'>;

export function storeNewMemberSuccess(storage:SessionStore,memberCode:string,now=Date.now()){
 const normalized=memberCode.trim().toUpperCase();
 if(!MEMBER_CODE.test(normalized))return false;
 storage.setItem(NEW_MEMBER_SUCCESS_KEY,JSON.stringify({memberCode:normalized,createdAt:now} satisfies StoredSuccess));
 return true;
}

export function readNewMemberSuccess(storage:SessionStore,now=Date.now()):StoredSuccess|null{
 const raw=storage.getItem(NEW_MEMBER_SUCCESS_KEY);if(!raw)return null;
 try{
  const parsed=JSON.parse(raw) as Partial<StoredSuccess>;
  if(typeof parsed.memberCode!=='string'||typeof parsed.createdAt!=='number'||!MEMBER_CODE.test(parsed.memberCode)||now-parsed.createdAt<0||now-parsed.createdAt>MAX_AGE_MS){storage.removeItem(NEW_MEMBER_SUCCESS_KEY);return null;}
  return {memberCode:parsed.memberCode,createdAt:parsed.createdAt};
 }catch{storage.removeItem(NEW_MEMBER_SUCCESS_KEY);return null;}
}
