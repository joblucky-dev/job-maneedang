import { PrismaClient, RoleCode } from '@prisma/client';
const prisma=new PrismaClient();
const permissions=[
  ['profile:read','Read own profile'],['profile:update','Update own profile'],
  ['partners:read','Read partners'],['partners:manage','Manage partners'],
  ['branches:manage','Manage branches'],['staff:manage','Manage merchant staff'],
  ['users:manage','Manage users'],['members:manage','Manage members'],
  ['structure:manage','Manage sponsor and binary placement data'],
  ['roles:manage','Manage roles and permissions'],['audit:read','Read audit logs'],
  ['catalog:read','Read product catalog'],['catalog:manage','Manage own partner catalog'],
  ['inventory:read','Read own partner inventory'],['inventory:adjust','Adjust own partner inventory'],
  ['product-review:manage','Review and publish products'],['catalog-config:manage','Manage categories and compliance requirements'],
  ['product-category:manage','Manage product categories'],['partner-shop:view','View partner shop applications'],['partner-shop:review','Review partner shop applications'],['partner-shop:approve','Approve partner shops'],['partner-shop:suspend','Suspend partner shops'],['partner-shop-category:manage','Manage partner shop categories'],['media:moderate','Moderate uploaded media']
  ,['pricing:preview','Preview configured pricing and PV'],['pricing:manage','Manage pricing, PV, and active-day policies']
] as const;
const map:Record<RoleCode,string[]>={
  CUSTOMER:['profile:read','profile:update'],MEMBER:['profile:read','profile:update'],
  MERCHANT_OWNER:['profile:read','profile:update','partners:read','partners:manage','branches:manage','staff:manage','catalog:read','catalog:manage','inventory:read','inventory:adjust','pricing:preview'],
  MERCHANT_MANAGER:['profile:read','profile:update','partners:read','branches:manage','staff:manage','catalog:read','catalog:manage','inventory:read','inventory:adjust','pricing:preview'],
  MERCHANT_STAFF:['profile:read','profile:update','partners:read','catalog:read','inventory:read','pricing:preview'],
  ADMIN:['users:manage','members:manage','partners:read','audit:read','catalog:read','product-review:manage','catalog-config:manage','product-category:manage','partner-shop:view','partner-shop:review','partner-shop:approve','partner-shop:suspend','partner-shop-category:manage','media:moderate','inventory:read','pricing:preview','pricing:manage'],
  PRODUCT_ADMIN:['partners:read','catalog:read','product-review:manage','catalog-config:manage','product-category:manage','inventory:read','pricing:preview','pricing:manage'],PARTNER_ADMIN:['partners:read','partners:manage','catalog:read','partner-shop:view','partner-shop:review','partner-shop:approve','partner-shop:suspend','partner-shop-category:manage','media:moderate'],
  STRUCTURE_ADMIN:['members:manage','structure:manage','audit:read'],
  COMMISSION_ADMIN:['members:manage','audit:read'],
  SUPER_ADMIN:permissions.map(([code])=>code),
};
async function main(){
  for(const [code,description] of permissions) await prisma.permission.upsert({where:{code},update:{description},create:{code,description}});
  for(const code of Object.values(RoleCode)){
    const role=await prisma.role.upsert({where:{code},update:{name:code},create:{code,name:code}});
    for(const permissionCode of map[code]){const permission=await prisma.permission.findUniqueOrThrow({where:{code:permissionCode}});await prisma.rolePermission.upsert({where:{roleId_permissionId:{roleId:role.id,permissionId:permission.id}},update:{},create:{roleId:role.id,permissionId:permission.id}});}
  }
  const categories=[['health-supplement','สุขภาพ','Health','health'],['skincare','สกินแคร์','Skincare','skincare'],['personal-care','ของใช้ส่วนตัว','Personal Care','personal-care'],['food-beverage','อาหารและเครื่องดื่ม','Food & Beverages','food-beverage'],['household','ของใช้ในบ้าน','Home & Living','home'],['otop','สินค้า OTOP','OTOP Products','otop'],['it-electronics','อุปกรณ์ไอที','IT & Electronics','laptop'],['home-appliances','เครื่องใช้ไฟฟ้า','Home Appliances','appliance'],['used-cars','รถยนต์มือสอง','Used Cars','car'],['motorcycles','มอเตอร์ไซค์','Motorcycles','motorcycle'],['bicycles','จักรยาน','Bicycles','bicycle'],['fashion','แฟชั่น','Fashion','shirt'],['shoes','รองเท้า','Shoes','shoe'],['bags-accessories','กระเป๋า & เครื่องประดับ','Bags & Accessories','bag'],['brandname','แบรนด์เนม','Brandname','premium'],['general-marketplace','สินค้าทั่วไป','General Marketplace','shop']] as const;
  for(const [sortOrder,[slug,nameTh,nameEn,iconKey]] of categories.entries()) await prisma.productCategory.upsert({where:{slug},update:{nameTh,nameEn,iconKey,sortOrder,isFeatured:sortOrder<6,description:'DEVELOPMENT SEED'},create:{slug,nameTh,nameEn,iconKey,sortOrder,isFeatured:sortOrder<6,description:'DEVELOPMENT SEED'}});
  const partnerShopCategories=[['restaurant','ร้านอาหาร','Restaurant','restaurant'],['cafe','คาเฟ่','Cafe','cafe'],['beauty','เสริมสวย','Beauty','beauty'],['massage-spa','นวด & สปา','Massage & Spa','WELLNESS'],['accommodation','ที่พัก','Accommodation','accommodation'],['fitness','ฟิตเนส','Fitness','fitness'],['activities','กิจกรรม','Activities','activities'],['other-services','บริการอื่น ๆ','Other Services','other']] as const;
  for(const [slug,nameTh,nameEn,taxonomyCode] of partnerShopCategories)await prisma.partnerShopCategory.upsert({where:{slug},update:{nameTh,nameEn,taxonomyCode,description:'DEVELOPMENT SEED'},create:{slug,nameTh,nameEn,taxonomyCode,description:'DEVELOPMENT SEED'}});
  const requirements=[['FDA_NUMBER','เลข อย.','FDA Number','TEXT'],['NOTIFICATION_NUMBER','เลขจดแจ้ง','Notification Number','TEXT'],['LICENSE','ใบอนุญาต','License','FILE'],['BRAND_AUTHORIZATION','หนังสือรับรองแบรนด์','Brand Authorization','FILE'],['CERTIFICATE','เอกสารรับรองมาตรฐาน','Certificate','FILE']] as const;
  for(const [code,nameTh,nameEn,fieldType] of requirements) await prisma.complianceRequirement.upsert({where:{code},update:{nameTh,nameEn,fieldType,description:'DEVELOPMENT SEED'},create:{code,nameTh,nameEn,fieldType,description:'DEVELOPMENT SEED'}});
  const seedUser=await prisma.user.upsert({where:{email:'phase3-policy-seed@mdg.invalid'},update:{displayName:'DEVELOPMENT SEED — Phase 3 Policy Owner',status:'DISABLED'},create:{email:'phase3-policy-seed@mdg.invalid',displayName:'DEVELOPMENT SEED — Phase 3 Policy Owner',passwordHash:'TEST-DATA-NOT-A-LOGIN-HASH',status:'DISABLED'}});
  const pricing=await prisma.pricingPolicyVersion.upsert({where:{versionCode:'DEV-PRICING-001'},update:{name:'DEVELOPMENT SEED Pricing',maximumDiscountPercent:40},create:{versionCode:'DEV-PRICING-001',name:'DEVELOPMENT SEED Pricing',status:'ACTIVE',maximumDiscountPercent:40,effectiveFrom:new Date('2026-01-01T00:00:00Z'),isActive:true,createdById:seedUser.id,approvedById:seedUser.id}});
  const devDiscounts={MC:'0',MD:'5',ST:'10',SST:'15'} as const;
  for(const [tier,discountValue] of Object.entries(devDiscounts))await prisma.rankPriceRule.upsert({where:{policyVersionId_tier:{policyVersionId:pricing.id,tier:tier as keyof typeof devDiscounts}},update:{discountValue},create:{policyVersionId:pricing.id,tier:tier as keyof typeof devDiscounts,discountType:'PERCENTAGE',discountValue}});
  await prisma.pvPolicyVersion.upsert({where:{versionCode:'DEV-PV-001'},update:{name:'DEVELOPMENT SEED PV'},create:{versionCode:'DEV-PV-001',name:'DEVELOPMENT SEED PV',status:'ACTIVE',globalMinBahtPerPv:5,effectiveFrom:new Date('2026-01-01T00:00:00Z'),isActive:true,createdById:seedUser.id,approvedById:seedUser.id}});
  await prisma.activeDayPolicyVersion.upsert({where:{versionCode:'DEV-ACTIVE-001'},update:{name:'DEVELOPMENT SEED Active Days'},create:{versionCode:'DEV-ACTIVE-001',name:'DEVELOPMENT SEED Active Days',status:'ACTIVE',pvStep:10,daysPerStep:5,minimumPv:10,initialMcDays:30,initialMdDays:60,partnerRewardDays:10,mdQualificationPv:1000,effectiveFrom:new Date('2026-01-01T00:00:00Z'),isActive:true,createdById:seedUser.id}});
}
main().finally(()=>prisma.$disconnect());
