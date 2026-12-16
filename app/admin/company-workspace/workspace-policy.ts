export const workspaceSections=[['products','สินค้า'],['shops','ร้านค้า'],['customers','ลูกค้า'],['orders','คำสั่งซื้อ'],['shipping','การจัดส่ง'],['partners','พาร์ทเนอร์บริษัท'],['settings','ข้อมูลทั่วไป']] as const;
export type WorkspaceSection=typeof workspaceSections[number][0];
export const workspaceApi='/api/v1/company-workspace';
export function workspaceEndpoint(section:WorkspaceSection){return `${workspaceApi}/${section==='shipping'?'orders':section}`}
export type WorkspaceProduct={id:string;name:string;description?:string;retailPrice:string;memberBasePrice:string;approvalStatus:string;publicationStatus:string;skus:{id:string;skuCode:string;name?:string;inventoryBalances:{onHand:number;reserved:number;available:number}[]}[]};
export type WorkspaceOrder={id:string;orderNumber:string;fulfillmentStatus:string;buyerName:string;buyerEmail:string;buyerPhone?:string;deliveryAddress?:{recipientName?:string;mobile?:string;addressLine1?:string;addressLine2?:string;subdistrict?:string;district?:string;province?:string;postalCode?:string;countryCode?:string;summary?:string};items:{id:string;productName:string;skuCode:string;quantity:number}[]};
export type WorkspaceShop={id:string;nameTh:string;description?:string;addressLine?:string};
export type WorkspaceContact={id:string;buyerName:string;buyerEmail:string;buyerPhone?:string};
export type WorkspaceCompany={id:string;businessName:string;publicStoreName?:string;publicDescription?:string};
export function allowedWorkspaceSection(value:string):value is WorkspaceSection{return workspaceSections.some(([key])=>key===value)}
