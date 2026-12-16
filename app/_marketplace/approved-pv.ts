type PvSource={available?:boolean;approvedPv?:number|null;pv?:number|null;safetyStatus?:string|null};
/** New API explicitly returns null when approval is missing. Do not fall back to stale PV. */
export function displayApprovedPv(sku:PvSource|null|undefined):number|null{
 if(!sku||sku.available===false)return null;
 const value='approvedPv' in sku?sku.approvedPv:sku.safetyStatus==='SAFE'?sku.pv:null;
 return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:null;
}
