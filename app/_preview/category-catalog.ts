export type PreviewCategory={slug:string;nameTh:string;nameEn:string;iconKey:string;active:boolean;featured:boolean;archived:boolean;sortOrder:number};

// Preview/bootstrap data only. Production uses API category objects; their slug and
// publication fields remain authoritative and are not restricted to this seed list.
export const previewCategories=[
 {slug:'health',nameTh:'สุขภาพ',nameEn:'Health',iconKey:'health',active:true,featured:true,archived:false,sortOrder:1},
 {slug:'skincare',nameTh:'สกินแคร์',nameEn:'Skincare',iconKey:'skincare',active:true,featured:true,archived:false,sortOrder:2},
 {slug:'personal-care',nameTh:'ของใช้ส่วนตัว',nameEn:'Personal Care',iconKey:'personal-care',active:true,featured:true,archived:false,sortOrder:3},
 {slug:'food-beverages',nameTh:'อาหารและเครื่องดื่ม',nameEn:'Food & Beverages',iconKey:'food-beverages',active:true,featured:true,archived:false,sortOrder:4},
 {slug:'home-living',nameTh:'ของใช้ในบ้าน',nameEn:'Home & Living',iconKey:'home-living',active:true,featured:true,archived:false,sortOrder:5},
 {slug:'otop',nameTh:'สินค้า OTOP',nameEn:'OTOP Products',iconKey:'otop',active:true,featured:true,archived:false,sortOrder:6},
 {slug:'it-electronics',nameTh:'อุปกรณ์ไอที',nameEn:'IT & Electronics',iconKey:'it-electronics',active:true,featured:false,archived:false,sortOrder:7},
 {slug:'home-appliances',nameTh:'เครื่องใช้ไฟฟ้า',nameEn:'Home Appliances',iconKey:'home-appliances',active:true,featured:false,archived:false,sortOrder:8},
 {slug:'used-cars',nameTh:'รถยนต์มือสอง',nameEn:'Used Cars',iconKey:'used-cars',active:true,featured:false,archived:false,sortOrder:9},
 {slug:'motorcycles',nameTh:'มอเตอร์ไซค์',nameEn:'Motorcycles',iconKey:'motorcycles',active:true,featured:false,archived:false,sortOrder:10},
 {slug:'bicycles',nameTh:'จักรยาน',nameEn:'Bicycles',iconKey:'bicycles',active:true,featured:false,archived:false,sortOrder:11},
 {slug:'fashion',nameTh:'แฟชั่น',nameEn:'Fashion',iconKey:'fashion',active:true,featured:false,archived:false,sortOrder:12},
 {slug:'shoes',nameTh:'รองเท้า',nameEn:'Shoes',iconKey:'shoes',active:true,featured:false,archived:false,sortOrder:13},
 {slug:'bags-accessories',nameTh:'กระเป๋า & เครื่องประดับ',nameEn:'Bags & Accessories',iconKey:'bags-accessories',active:true,featured:false,archived:false,sortOrder:14},
 {slug:'brandname',nameTh:'แบรนด์เนม',nameEn:'Brandname',iconKey:'brandname',active:true,featured:false,archived:false,sortOrder:15},
] as const satisfies readonly PreviewCategory[];

export type PreviewCategorySlug=(typeof previewCategories)[number]['slug'];
export const previewCategorySlugs=previewCategories.map(category=>category.slug);
export const previewCategoryStaticParams=()=>previewCategories.map(category=>({slug:category.slug}));
export function previewCategoryBySlug(slug:string){return previewCategories.find(category=>category.slug===slug)}
export function categoryHref(category:Pick<PreviewCategory,'slug'>){return `/category/${category.slug}` as const}
