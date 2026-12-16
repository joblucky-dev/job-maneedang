import assert from 'node:assert/strict';
import {categoryIconName,resolvedCategoryIconName} from './category-icon-map.js';

const expected={health:'heart',skincare:'leaf','personal-care':'personCare','food-beverages':'restaurant','home-living':'home',otop:'partnerShop','it-electronics':'laptop','home-appliances':'plug','used-cars':'car',motorcycles:'motorcycle',bicycles:'bicycle',fashion:'shirt','clothing-fashion':'shirt',shoes:'shoe',bags:'handbag','bags-accessories':'handbag','fashion-hats':'hat','hat-fashion':'hat',hats:'hat',brandname:'premium'} as const;
for(const [iconKey,icon] of Object.entries(expected))assert.equal(categoryIconName(iconKey),icon);
for(const iconKey of ['',null,undefined,'<svg onload=alert(1)>','unknown'])assert.equal(categoryIconName(iconKey),'shop');
const nameFallbacks={สุขภาพ:'heart',สกินแคร์:'leaf',ของใช้ในบ้าน:'home','สินค้า OTOP':'partnerShop',เสื้อผ้าแฟชั่น:'shirt',กระเป๋า:'handbag',รองเท้า:'shoe',หมวกแฟชั่น:'hat'} as const;
for(const [name,icon] of Object.entries(nameFallbacks))assert.equal(resolvedCategoryIconName(null,name),icon);
assert.equal(resolvedCategoryIconName('health','รองเท้า'),'heart');
assert.equal(resolvedCategoryIconName(null,'สินค้า QA Preview'),'shop');
console.log('Category icon allowlist and safe fallback contracts passed');
