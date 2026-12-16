import type {IconName} from '../_social/icons';

export type PartnerCategory='cafe'|'restaurant'|'salon'|'nailSalon'|'massageSpa'|'fitness'|'accommodation'|'otherServices';
export type WellnessSubtype='MASSAGE'|'SPA';
export type PublicShopMedia={id:string;isCover:boolean;width:number|null;height:number|null;altText:string|null;urls:{thumbnail:string;card:string;detail:string}};
export type DemoPartnerShop={slug:string;name:string;category:PartnerCategory;wellnessSubtype?:WellnessSubtype;icon:IconName;area:{th:string;en:string};distance:string;benefit:{th:string;en:string};open:boolean;popular:boolean;promotion:boolean;services:{th:string[];en:string[]};media?:{cover:PublicShopMedia|null;gallery:PublicShopMedia[]}};

export const partnerCategories:[PartnerCategory,IconName][]=[
 ['cafe','cafe'],['restaurant','restaurant'],['salon','beauty'],['nailSalon','beauty'],['massageSpa','massage'],['fitness','users'],['accommodation','home'],['otherServices','partnerShop'],
];

export const wellnessTaxonomy={MASSAGE:['HEALTH_MASSAGE','THAI_MASSAGE','OIL_MASSAGE','FOOT_MASSAGE'],SPA:['AROMA','BODY_TREATMENT','SPA_TREATMENT','OTHER']} as const;

export const demoPartnerShops:DemoPartnerShop[]=[
 {slug:'blue-leaf-cafe',name:'Blue Leaf Cafe · DEMO',category:'cafe',icon:'cafe',area:{th:'บางแก้ว, พัทลุง',en:'Bang Kaeo, Phatthalung'},distance:'1.2 km · DEMO',benefit:{th:'สิทธิ์สมาชิก ลด 10% · DEMO',en:'10% member benefit · DEMO'},open:true,popular:true,promotion:true,services:{th:['เครื่องดื่ม','เบเกอรี'],en:['Beverages','Bakery']}},
 {slug:'silver-table',name:'Silver Table · DEMO',category:'restaurant',icon:'restaurant',area:{th:'เมืองพัทลุง, พัทลุง',en:'Mueang Phatthalung'},distance:'4.8 km · DEMO',benefit:{th:'เมนูสมาชิกพิเศษ · DEMO',en:'Member menu benefit · DEMO'},open:true,popular:true,promotion:false,services:{th:['อาหารไทย','ชุดครอบครัว'],en:['Thai food','Family sets']}},
 {slug:'luna-beauty',name:'Luna Beauty Studio · DEMO',category:'salon',icon:'beauty',area:{th:'หาดใหญ่, สงขลา',en:'Hat Yai, Songkhla'},distance:'38 km · DEMO',benefit:{th:'รับส่วนลดบริการที่ร่วมรายการ · DEMO',en:'Benefit on selected services · DEMO'},open:false,popular:false,promotion:true,services:{th:['ทำผม','ดูแลเส้นผม'],en:['Hair styling','Hair care']}},
 {slug:'calm-manee-spa',name:'Calm Manee Spa · DEMO',category:'massageSpa',wellnessSubtype:'SPA',icon:'spa',area:{th:'ควนขนุน, พัทลุง',en:'Khuan Khanun, Phatthalung'},distance:'22 km · DEMO',benefit:{th:'แพ็กเกจสมาชิก DEMO',en:'DEMO member package'},open:true,popular:false,promotion:true,services:{th:['สปา','นวดเพื่อสุขภาพ'],en:['Spa','Wellness massage']}},
 {slug:'north-star-fitness',name:'North Star Fitness · DEMO',category:'fitness',icon:'users',area:{th:'เมืองตรัง, ตรัง',en:'Mueang Trang'},distance:'61 km · DEMO',benefit:{th:'ทดลองคลาสสมาชิก · DEMO',en:'Member trial class · DEMO'},open:true,popular:true,promotion:false,services:{th:['ฟิตเนส','คลาสกลุ่ม'],en:['Fitness','Group classes']}},
 {slug:'harbor-rest',name:'Harbor Rest Hotel · DEMO',category:'accommodation',icon:'home',area:{th:'ปากพะยูน, พัทลุง',en:'Pak Phayun, Phatthalung'},distance:'31 km · DEMO',benefit:{th:'สิทธิ์ห้องพักที่ร่วมรายการ · DEMO',en:'Benefit on eligible rooms · DEMO'},open:true,popular:false,promotion:false,services:{th:['ห้องพัก','พื้นที่พักผ่อน'],en:['Rooms','Rest area']}},
];
