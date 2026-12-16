import {adminApiUnavailable} from './admin-release-readiness';
export async function companyAdminRequest<T>(path:string,init?:RequestInit):Promise<T>{
 const unavailable=adminApiUnavailable(path);if(unavailable)throw new Error(unavailable);
 const headers=new Headers(init?.headers);
 if(init?.body&&!(typeof FormData!=='undefined'&&init.body instanceof FormData)&&!headers.has('content-type'))headers.set('content-type','application/json');
 const response=await fetch(path,{...init,credentials:'include',cache:'no-store',headers});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(response.status===401?'กรุณาเข้าสู่ระบบ':response.status===403?'ไม่มีสิทธิ์เข้าถึงรายการนี้':response.status===409?'รายการถูกดำเนินการแล้วหรือสถานะเปลี่ยนไป':Array.isArray(data.message)?data.message.join(' · '):data.message??`Request failed (${response.status})`);
 return data as T;
}
export const companyAdminBase='/api/v1/admin/company-operations';
