export async function companyProductsRequest<T>(path:string,method='GET',body?:object|FormData):Promise<T>{
 const response=await fetch(path,{method,credentials:'include',cache:'no-store',headers:body&&!(body instanceof FormData)?{'content-type':'application/json'}:undefined,body:body instanceof FormData?body:body?JSON.stringify(body):undefined});
 const data=await response.json().catch(()=>({}));
 if(!response.ok){
  const message=typeof data.message==='string'?data.message:'';
  const known:Record<string,string>={
   'SKU code already exists for this partner':'รหัส SKU นี้มีอยู่แล้วในบริษัท กรุณาใช้รหัสอื่น',
   'Brand is not owned by this partner':'กรุณาเลือกแบรนด์ของบริษัทนี้',
   'Brand must be approved and active':'กรุณาเลือกแบรนด์ที่อนุมัติและเปิดใช้งานแล้ว',
   'Product category is not active':'กรุณาเลือกหมวดหมู่ที่เปิดใช้งานและอยู่ในขอบเขตของบริษัท',
   'Product is locked for review':'สินค้ากำลังตรวจสอบ ให้ผู้ตรวจที่ได้รับสิทธิ์กดส่งกลับแก้ไขก่อนบันทึก',
   'Product SKU is locked for review':'SKU กำลังตรวจสอบ ให้ผู้ตรวจที่ได้รับสิทธิ์กดส่งกลับแก้ไขก่อนบันทึก',
   'Product PV must not exceed member price / 5; save as draft and correct PV before approval or publication':'PV ระดับสินค้าไม่ผ่านขั้นต่ำ 5 บาทต่อ PV กรุณาส่งกลับแก้ไขและตรวจราคากับ PV ทั้งสินค้าและ SKU',
   'Invalid API request':'คำขอไม่ถูกต้อง กรุณาโหลดหน้านี้ใหม่แล้วลองอีกครั้ง',
  };
  throw new Error(response.status===401?'กรุณาเข้าสู่ระบบ':response.status===403?'ไม่มีสิทธิ์ดำเนินการ':known[message]??(response.status===400?'กรุณาตรวจสอบข้อมูลสินค้าและกรอกช่องที่จำเป็นให้ครบ':Array.isArray(data.message)?data.message.join(' · '):message||'ดำเนินการไม่สำเร็จ'));
 }
 return data as T;
}
export function companyProductPrices(form:FormData,cost:boolean){
 const money=(key:string)=>{const value=form.get(key);if(typeof value!=='string'||!/^\d{1,12}(?:\.\d{1,2})?$/.test(value))throw new Error('กรุณาระบุราคาและต้นทุนที่ได้รับอนุมัติให้ครบถ้วน');return value;};
 const pv=form.get('requestedPv');
 return {memberBasePrice:money('memberBasePrice'),retailPrice:money('retailPrice'),...(typeof pv==='string'&&pv!==''?{requestedPv:money('requestedPv')}:{}),...(cost?{supplierPrice:money('supplierPrice')}:{})};
}
