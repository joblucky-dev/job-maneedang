export type ReviewEvent={id:string;toStatus:string;note:string|null;createdAt:string};
export type SellerSku={id:string;skuCode:string;retailPrice:string;memberBasePrice:string;requestedPv:string|null;attributes?:{accumulationDays?:number};inventoryBalances:{available:number}[];pvReview:{approvedPv:number|null;reason:string;policyVersion:string|null}};
export type SellerProduct={id:string;name:string;description:string|null;categoryId:string;originProvince:string|null;originDescription:string|null;approvalStatus:string;publicationStatus:string;updatedAt:string;submittedAt:string|null;approvedAt:string|null;partner:{id:string;businessName:string};category:{id:string;nameTh:string};brand:{name:string};media:{id:string;isPrimary:boolean}[];skus:SellerSku[];reviewHistory:ReviewEvent[]};
export type SellerCatalog={companyPartnerId:string;products:SellerProduct[];regions:{slug:string;nameTh:string;provinces:string[]}[]};
export type SellerImage={id:string;isPrimary:boolean;processingStatus:string;scanStatus:string;moderationStatus:string;previewUrl:string|null};
export async function sellerRequest<T>(path:string,method='GET',body?:object,signal?:AbortSignal):Promise<T>{
 const response=await fetch(path,{method,credentials:'include',cache:'no-store',signal,headers:body?{'content-type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});
 const value=await response.json().catch(()=>({}));
 if(!response.ok)throw Object.assign(new Error(Array.isArray(value.message)?value.message.join(' · '):value.message??`HTTP ${response.status}`),{status:response.status});
 return value as T;
}
export const reviewLabels:Record<string,string>={DRAFT:'แบบร่าง',SUBMITTED:'อยู่ระหว่างการตรวจสอบ',UNDER_REVIEW:'อยู่ระหว่างการตรวจสอบ',PENDING_REVIEW:'อยู่ระหว่างการตรวจสอบ',REVISION_REQUIRED:'ส่งกลับให้แก้ไข',REJECTED:'ไม่ผ่านการอนุมัติ',APPROVED:'อนุมัติแล้ว'};
export function filterSellerProducts(products:SellerProduct[],filters:{query:string;shop:string;province:string;category:string;status:string}){
 const query=filters.query.trim().toLocaleLowerCase('th');
 return products.filter(p=>(!filters.shop||p.partner.id===filters.shop)&&(!filters.province||p.originProvince===filters.province)&&(!filters.category||p.categoryId===filters.category)&&(!filters.status||(filters.status==='PENDING_REVIEW'?['SUBMITTED','UNDER_REVIEW'].includes(p.approvalStatus):filters.status===p.approvalStatus||filters.status===p.publicationStatus))&&(!query||[p.name,p.partner.businessName,...p.skus.map(s=>s.skuCode)].join(' ').toLocaleLowerCase('th').includes(query)));
}
