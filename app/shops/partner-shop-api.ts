import type {IconName} from '../_social/icons';
import type {DemoPartnerShop,PublicShopMedia} from './demo-shops';

export type PublicPartnerShop={
  slug:string;nameTh:string;nameEn:string|null;description:string|null;placement:string;
  district:string|null;province:string|null;approvedDiscount:string|null;benefitDescription:string|null;
  category:{slug:string;nameTh:string;nameEn:string;iconKey:string|null};
  media:{cover:PublicShopMedia|null;gallery:PublicShopMedia[]};
};
export type PublicPartnerShopCategory={slug:string;nameTh:string;nameEn:string;iconKey:string|null};
export type PartnerShopView={slug:string;name:string;categoryLabel:string;icon:IconName;area:string;benefit:string;open:boolean;popular:boolean;promotion:boolean;services:string[];media:{cover:PublicShopMedia|null;gallery:PublicShopMedia[]};preview:boolean};

export const partnerShopApiOrigin='';
export const partnerShopApiPath=(path:string)=>`${partnerShopApiOrigin}/api/v1/partner-shops${path}`;
export const absoluteMedia=(media:PublicShopMedia|null):PublicShopMedia|null=>media?{...media,urls:{thumbnail:`${partnerShopApiOrigin}${media.urls.thumbnail}`,card:`${partnerShopApiOrigin}${media.urls.card}`,detail:`${partnerShopApiOrigin}${media.urls.detail}`}}:null;
const partnerShopIcons:Record<string,IconName>={restaurant:'restaurant',cafe:'cafe',beauty:'beauty',wellness:'spa','massage-spa':'massage',accommodation:'home',fitness:'users'};
export const safePartnerShopIcon=(iconKey:string|null,slug:string):IconName=>partnerShopIcons[(iconKey??'').toLowerCase()]??partnerShopIcons[slug]??'partnerShop';

export function publicShopView(shop:PublicPartnerShop,locale:'th'|'en'):PartnerShopView{
  const name=locale==='th'?shop.nameTh:(shop.nameEn||shop.nameTh);
  const categoryLabel=locale==='th'?shop.category.nameTh:shop.category.nameEn;
  const area=[shop.district,shop.province].filter(Boolean).join(', ')|| (locale==='th'?'ไม่ระบุพื้นที่':'Area not provided');
  const benefit=shop.benefitDescription||(shop.approvedDiscount?`${locale==='th'?'ส่วนลดสมาชิก':'Member discount'} ${shop.approvedDiscount}%`:(locale==='th'?'สิทธิสมาชิกตามเงื่อนไขร้านค้า':'Member benefits subject to shop terms'));
  const gallery=shop.media.gallery.map(item=>absoluteMedia(item)!);
  return {slug:shop.slug,name,categoryLabel,icon:safePartnerShopIcon(shop.category.iconKey,shop.category.slug),area,benefit,open:true,popular:shop.placement==='FEATURED',promotion:Boolean(shop.approvedDiscount||shop.benefitDescription),services:shop.description?[shop.description]:[],media:{cover:absoluteMedia(shop.media.cover),gallery},preview:false};
}

export function demoShopView(shop:DemoPartnerShop,locale:'th'|'en',categoryLabel:string):PartnerShopView{
  return {slug:shop.slug,name:shop.name,categoryLabel,icon:shop.icon,area:`${shop.area[locale]} · ${shop.distance}`,benefit:shop.benefit[locale],open:shop.open,popular:shop.popular,promotion:shop.promotion,services:shop.services[locale],media:shop.media??{cover:null,gallery:[]},preview:true};
}
