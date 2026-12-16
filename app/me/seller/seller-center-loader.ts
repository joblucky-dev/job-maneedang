import {validatedOrigin} from '../member-dashboard-loader';

export type SellerApplicationStatus='DRAFT'|'PENDING_REVIEW'|'APPROVED'|'REJECTED'|'SUSPENDED';
export type SellerCenterIssue='STORE_MISSING'|'STORE_OWNERSHIP_INVALID'|'SELLER_PERMISSION_MISSING'|'STORE_UNAVAILABLE';
export type SellerApplication={
 id:string;businessName:string;businessPhone:string;businessEmail:string|null;publicDescription:string|null;
 status:SellerApplicationStatus;reviewReason:string|null;partnerId:string|null;
};
export type SellerShop={
 id:string;publicSlug:string;publicStoreName:string|null;businessName:string;status:string;approvalStatus:string;
 _count:{products:number;orderItems:number};
};
export type SellerCenterData={application:SellerApplication|null;shop:SellerShop|null;canManage:boolean;issue:SellerCenterIssue|null};
export type SellerCenterInitial={sessionState:'authenticated'|'anonymous'|'denied'|'error';data:SellerCenterData|null};

export const emptySellerCenter:SellerCenterInitial={sessionState:'authenticated',data:{application:null,shop:null,canManage:false,issue:null}};
const statuses=new Set<SellerApplicationStatus>(['DRAFT','PENDING_REVIEW','APPROVED','REJECTED','SUSPENDED']);
const issues=new Set<SellerCenterIssue>(['STORE_MISSING','STORE_OWNERSHIP_INVALID','SELLER_PERMISSION_MISSING','STORE_UNAVAILABLE']);
const object=(value:unknown):value is Record<string,unknown>=>Boolean(value)&&typeof value==='object'&&!Array.isArray(value);
const nullableString=(value:unknown)=>typeof value==='string'?value:value===null||value===undefined?null:undefined;

export function parseSellerCenter(value:unknown):SellerCenterData|null{
 if(!object(value)||!('application' in value)||!('shop' in value))return null;
 let application:SellerApplication|null=null;
 if(value.application!==null){
  if(!object(value.application))return null;
  const row=value.application;
  const businessEmail=nullableString(row.businessEmail),description=nullableString(row.publicDescription),reason=nullableString(row.reviewReason),partnerId=nullableString(row.partnerId);
  if(typeof row.id!=='string'||typeof row.businessName!=='string'||typeof row.businessPhone!=='string'||typeof row.status!=='string'||!statuses.has(row.status as SellerApplicationStatus)||businessEmail===undefined||description===undefined||reason===undefined||partnerId===undefined)return null;
  application={id:row.id,businessName:row.businessName,businessPhone:row.businessPhone,businessEmail,publicDescription:description,status:row.status as SellerApplicationStatus,reviewReason:reason,partnerId};
 }
 let shop:SellerShop|null=null;
 if(value.shop!==null){
  if(!object(value.shop)||!object(value.shop._count))return null;
  const row=value.shop,counts=row._count as Record<string,unknown>,publicStoreName=nullableString(row.publicStoreName);
  if(typeof row.id!=='string'||typeof row.publicSlug!=='string'||!row.publicSlug||typeof row.businessName!=='string'||typeof row.status!=='string'||typeof row.approvalStatus!=='string'||publicStoreName===undefined||typeof counts.products!=='number'||typeof counts.orderItems!=='number')return null;
  shop={id:row.id,publicSlug:row.publicSlug,publicStoreName,businessName:row.businessName,status:row.status,approvalStatus:row.approvalStatus,_count:{products:counts.products,orderItems:counts.orderItems}};
 }
 const issue=value.issue===null||value.issue===undefined?null:typeof value.issue==='string'&&issues.has(value.issue as SellerCenterIssue)?value.issue as SellerCenterIssue:undefined;
 if(issue===undefined)return null;
 const canManage=typeof value.canManage==='boolean'?value.canManage:Boolean(application?.status==='APPROVED'&&shop);
 if(canManage&&(!shop||application?.status!=='APPROVED'||issue))return null;
 if(application?.status==='APPROVED'&&!canManage&&!issue)return {application,shop:null,canManage:false,issue:'STORE_MISSING'};
 return {application,shop,canManage,issue};
}

export async function loadSellerCenter(session:string|undefined,fetcher:typeof fetch=fetch,originValue=process.env.NEXT_PUBLIC_API_ORIGIN):Promise<SellerCenterInitial>{
 if(!session)return {sessionState:'anonymous',data:null};
 if(!originValue)return {sessionState:'error',data:null};
 try{
  const response=await fetcher(`${validatedOrigin(originValue)}/api/v1/seller/center`,{headers:{accept:'application/json',cookie:`mdg_session=${session}`},cache:'no-store'});
  if(response.status===401)return {sessionState:'anonymous',data:null};
  if(response.status===403)return {sessionState:'denied',data:null};
  if(!response.ok)return {sessionState:'error',data:null};
  const data=parseSellerCenter(await response.json());
  return data?{sessionState:'authenticated',data}:{sessionState:'error',data:null};
 }catch{return {sessionState:'error',data:null}}
}
