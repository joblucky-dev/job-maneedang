import type {Locale} from '../../_i18n/member-i18n';

export type ProductApprovalStatus='DRAFT'|'SUBMITTED'|'UNDER_REVIEW'|'REVISION_REQUIRED'|'APPROVED'|'REJECTED';

export type ProductReviewStatusView={
 currentStep:1|3|4;
 label:string;
 title:string;
 description:string;
 tone:'draft'|'review'|'revision'|'approved'|'rejected';
 canEdit:boolean;
};

const reviewReasonTranslations:Record<string,Record<Locale,string>>={
 'Product image change requires re-review':{
  th:'มีการเปลี่ยนแปลงรูปสินค้า จึงต้องส่งให้แอดมินตรวจสอบอีกครั้ง',
  en:'Product image changes require another Admin review.',
 },
};

const views:Record<Locale,Record<ProductApprovalStatus,ProductReviewStatusView>>={
 th:{
  DRAFT:{currentStep:1,label:'แบบร่าง',title:'กำลังแก้ไขสินค้า',description:'กรอกข้อมูลสินค้า รูปหลัก และ SKU ให้ครบก่อนส่งตรวจ',tone:'draft',canEdit:true},
  REVISION_REQUIRED:{currentStep:1,label:'ส่งกลับให้แก้ไข',title:'อยู่ระหว่างการแก้ไข',description:'ตรวจสอบข้อมูลและหมายเหตุ แล้วแก้ไขสินค้าก่อนส่งตรวจอีกครั้ง',tone:'revision',canEdit:true},
  SUBMITTED:{currentStep:3,label:'อยู่ระหว่างการตรวจสอบ',title:'อยู่ระหว่างการตรวจสอบ',description:'สินค้าของคุณถูกส่งตรวจเรียบร้อยแล้ว ระบบจะแจ้งสถานะเมื่อการตรวจสอบเสร็จสิ้น',tone:'review',canEdit:false},
  UNDER_REVIEW:{currentStep:3,label:'อยู่ระหว่างการตรวจสอบ',title:'อยู่ระหว่างการตรวจสอบ',description:'สินค้าของคุณอยู่ระหว่างการตรวจสอบ ระบบจะแจ้งสถานะเมื่อการตรวจสอบเสร็จสิ้น',tone:'review',canEdit:false},
  APPROVED:{currentStep:4,label:'อนุมัติแล้ว',title:'สินค้าได้รับการอนุมัติแล้ว',description:'การตรวจสอบเสร็จสิ้น สินค้าผ่านการอนุมัติจากแอดมินแล้ว',tone:'approved',canEdit:true},
  REJECTED:{currentStep:3,label:'ไม่ผ่านการอนุมัติ',title:'สินค้าไม่ผ่านการตรวจสอบ',description:'สถานะปัจจุบันยังไม่อนุญาตให้แก้ไขหรือส่งตรวจใหม่ กรุณาตรวจสอบหมายเหตุจากแอดมิน',tone:'rejected',canEdit:false},
 },
 en:{
  DRAFT:{currentStep:1,label:'Draft',title:'Editing Product',description:'Complete the Product details, Primary Image, and SKU before submitting it for review.',tone:'draft',canEdit:true},
  REVISION_REQUIRED:{currentStep:1,label:'Changes required',title:'Product changes required',description:'Review the Product and its latest note, then make the required changes before resubmitting.',tone:'revision',canEdit:true},
  SUBMITTED:{currentStep:3,label:'Under review',title:'Waiting for Admin review',description:'Your Product was submitted successfully. The status will update when the review is complete.',tone:'review',canEdit:false},
  UNDER_REVIEW:{currentStep:3,label:'Under review',title:'Waiting for Admin review',description:'Your Product is being reviewed. The status will update when the review is complete.',tone:'review',canEdit:false},
  APPROVED:{currentStep:4,label:'Approved',title:'Product approved',description:'The review is complete and the Product has been approved by Admin.',tone:'approved',canEdit:true},
  REJECTED:{currentStep:3,label:'Rejected',title:'Product was not approved',description:'The current status does not allow editing or resubmission. Review the latest Admin note.',tone:'rejected',canEdit:false},
 },
};

export const isProductApprovalStatus=(status:string):status is ProductApprovalStatus=>status in views.th;
export const productReviewStatusView=(status:string,locale:Locale):ProductReviewStatusView=>isProductApprovalStatus(status)?views[locale][status]:{currentStep:1,label:status,title:locale==='th'?'สถานะสินค้า':'Product status',description:locale==='th'?'ระบบไม่พบการจับคู่สถานะนี้ กรุณาติดต่อเจ้าหน้าที่':'This status is not mapped. Please contact support.',tone:'draft',canEdit:false};
export const localizeProductReviewReason=(reason:string,locale:Locale)=>reviewReasonTranslations[reason.trim()]?.[locale]??reason.trim();
