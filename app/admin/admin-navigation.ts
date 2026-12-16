import {isCompanyFinancePath} from './sidebar-structure';
/** UI-only access/active mapping. Backend remains authoritative. No new permissions. */
export function activeAdminRoute(path:string,href:string){return path===href||(href==='/admin/wallet/withdrawals'&&path.startsWith('/admin/wallet/'))||(href!=='/admin'&&path.startsWith(`${href}/`))}
export function canViewMarketing(access:string,roles:readonly string[]=[]){return access==='owner'||(access==='employee'&&roles.includes('COMPANY_ADMIN'))||(access==='admin'&&roles.some(role=>['ADMIN','SUPER_ADMIN'].includes(role)))}
export function allowedAdminPage(access:string,path:string,roles:readonly string[]=[],legacyImportAllowed=false,categoryAllowed=false,productAllowed=false,sellerAllowed=false){
 if(path==='/admin/seller-products'||path.startsWith('/admin/seller-products/'))return sellerAllowed;
 if(path==='/admin/product-list'&&roles.includes('MERCHANT_MANAGER')&&(access==='staff'||access==='employee'))return productAllowed;
 if(path==='/admin/product-categories')return categoryAllowed;
 if(path==='/admin/upgrade-packages'||path.startsWith('/admin/upgrade-packages/'))return access==='owner';
 if(isCompanyFinancePath(path))return access==='owner'&&!roles.includes('COMPANY_ADMIN');
 if(path==='/admin/members'||path.startsWith('/admin/members/'))return access==='owner';
 if(path==='/admin/legacy-activation'&&access==='owner')return true;
 if(['/admin/promotions','/admin/broadcast'].some(root=>path===root||path.startsWith(root+'/')))return canViewMarketing(access,roles);
 if(path==='/admin/legacy-import'||path.startsWith('/admin/legacy-import/'))return access==='owner';
 if(path==='/admin/company-employees'||path.startsWith('/admin/company-employees/'))return access==='owner';
 if(path==='/admin/company-workspace'||path.startsWith('/admin/company-workspace/'))return access==='employee'&&roles.includes('COMPANY_ADMIN');
 if(roles.includes('COMPANY_ADMIN')||access==='employee')return path==='/admin/company-workspace';
 if(access==='admin')return path==='/admin'||path.startsWith('/admin/');
 const roots=access==='owner'?['/admin','/admin/identity','/admin/marketplace','/admin/product-categories','/admin/brands','/admin/partner-shops','/admin/partner-shop-categories','/admin/seller-applications','/admin/media','/admin/pricing','/admin/company-products','/admin/product-list','/admin/orders','/admin/wallet','/admin/commissions','/admin/business-positions','/admin/staff','/admin/company-employees']:access==='staff'?(roles.includes('MERCHANT_MANAGER')?['/admin/orders','/admin/commissions','/admin/staff']:['/admin/orders']):access==='finance'?['/admin/wallet']:[];
 return roots.some(root=>path===root||(root!=='/admin'&&path.startsWith(`${root}/`)));
}
