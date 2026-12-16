import type {IconName} from './icons';

export const categoryIconMap={
 general:'shop',health:'heart',skincare:'leaf','personal-care':'personCare','food-beverages':'restaurant','home-living':'home',otop:'partnerShop',
 'it-electronics':'laptop','home-appliances':'plug','used-cars':'car',motorcycles:'motorcycle',bicycles:'bicycle',fashion:'shirt',
 'clothing-fashion':'shirt',shoes:'shoe',bags:'handbag','bags-accessories':'handbag','fashion-hats':'hat','hat-fashion':'hat',hats:'hat',brandname:'premium',
} as const satisfies Record<string,IconName>;

export function categoryIconName(iconKey:string|null|undefined):IconName{
 return iconKey&&Object.prototype.hasOwnProperty.call(categoryIconMap,iconKey)?categoryIconMap[iconKey as keyof typeof categoryIconMap]:'shop';
}

const categoryTextIconRules:[RegExp,IconName][]=[
 [/(health|สุขภาพ)/i,'heart'],
 [/(skin.?care|สกินแคร์|ความงาม)/i,'leaf'],
 [/(home.?living|ของใช้ในบ้าน)/i,'home'],
 [/(otop|สินค้าโอทอป)/i,'partnerShop'],
 [/(clothing|fashion|เสื้อผ้าแฟชั่น)/i,'shirt'],
 [/(bag|กระเป๋า)/i,'handbag'],
 [/(shoe|รองเท้า)/i,'shoe'],
 [/(hat|cap|หมวกแฟชั่น)/i,'hat'],
];

export function resolvedCategoryIconName(iconKey:string|null|undefined,...categoryText:Array<string|null|undefined>):IconName{
 if(iconKey&&Object.prototype.hasOwnProperty.call(categoryIconMap,iconKey))return categoryIconName(iconKey);
 const text=categoryText.filter(Boolean).join(' ');
 return categoryTextIconRules.find(([rule])=>rule.test(text))?.[1]??'shop';
}

export const categoryIconChoices = [
 ['general','หมวดหมู่ทั่วไป','General', /$^/],
 ['health','สุขภาพ','Health', /สุขภาพ|วิตามิน|\b(?:health|vitamins?|supplements?)\b/i],
 ['skincare','สกินแคร์และความงาม','Skincare & Beauty', /สกินแคร์|ความงาม|เครื่องสำอาง|\b(?:skin[ -]?care|beauty|cosmetics)\b/i],
 ['personal-care','ของใช้ส่วนตัว','Personal Care', /ของใช้ส่วนตัว|personal[ -]care/i],
 ['food-beverages','อาหารและเครื่องดื่ม','Food & Beverages', /อาหาร|เครื่องดื่ม|\b(?:food|beverages?|drinks?)\b/i],
 ['home-living','ของใช้ในบ้าน','Home & Living', /ของใช้ในบ้าน|ของใช้ในครัวเรือน|\b(?:home|household)\b/i],
 ['otop','สินค้า OTOP','OTOP', /โอทอป|\botop\b/i],
 ['it-electronics','อุปกรณ์ไอที','IT & Electronics', /อุปกรณ์ไอที|คอมพิวเตอร์|อิเล็กทรอนิกส์|\b(?:electronics|computers?|laptops?)\b/i],
 ['home-appliances','เครื่องใช้ไฟฟ้า','Home Appliances', /เครื่องใช้ไฟฟ้า|\bappliances?\b/i],
 ['used-cars','รถยนต์','Cars', /รถยนต์|\bcars?\b/i],
 ['motorcycles','มอเตอร์ไซค์','Motorcycles', /มอเตอร์ไซค์|จักรยานยนต์|\bmotorcycles?\b/i],
 ['bicycles','จักรยาน','Bicycles', /จักรยาน|\bbicycles?\b/i],
 ['shoes','รองเท้า','Shoes', /รองเท้า|\b(?:shoes?|footwear)\b/i],
 ['bags-accessories','กระเป๋า','Bags', /กระเป๋า|\b(?:bags?|handbags?)\b/i],
 ['fashion-hats','หมวก','Hats', /หมวก|\b(?:hats?|caps?)\b/i],
 ['brandname','แบรนด์เนม','Brandname', /แบรนด์เนม|\bbrand[ -]?name\b/i],
 ['fashion','เสื้อผ้าแฟชั่น','Fashion', /เสื้อผ้า|แฟชั่น|\b(?:fashion|clothing)\b/i],
] as const satisfies readonly (readonly [keyof typeof categoryIconMap,string,string,RegExp])[];

export function suggestCategoryIconKey(nameTh:string,nameEn:string){
 for(const name of [nameTh,nameEn]){
  const match=categoryIconChoices.slice(1).find(([, , ,pattern])=>pattern.test(name.normalize('NFKC').trim()));
  if(match)return match[0];
 }
 return 'general';
}
