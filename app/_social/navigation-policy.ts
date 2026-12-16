export const globalBottomNavRoutes=['/','/shops','/feed','/ai','/me'] as const;
const shoppingBottomNavRoutes=[
  /^\/categories\/?$/,
  /^\/category\/[^/]+\/?$/,
  /^\/thai-goods(?:\/[^/]+)?\/?$/,
  /^\/search\/?$/,
  /^\/store\/[^/]+\/?$/,
  /^\/shops\/(?!apply(?:\/|$)|packages(?:\/|$)|package-orders(?:\/|$))[^/]+\/?$/,
  /^\/cart\/?$/,
] as const;
export const primaryNavItems=[
  {href:'/',icon:'home',labelKey:'home'},
  {href:'/shops',icon:'partnerShop',labelKey:'shop'},
  {href:'/feed',icon:'feed',labelKey:'feed'},
  {href:'/ai',icon:'ai',labelKey:'ai'},
  {href:'/me',icon:'me',labelKey:'me'},
] as const;
export const backFallbacks:[RegExp,string][]=[[/^\/register$/,'/me'],[/^\/wishlist$/,'/me'],[/^\/me\/settings\/.+$/,'/me/settings'],[/^\/me\/settings$/,'/me'],[/^\/me\/(profile|team|earnings\/[^/]+)$/,'/me'],[/^\/orders\/.+$/,'/orders'],[/^\/orders$/,'/me'],[/^\/shops\/.+$/,'/shops'],[/^\/product\/.+$/,'/'],[/^\/category\/.+$/,'/categories'],[/^\/categories$/,'/'],[/^\/thai-goods\/.+$/,'/thai-goods'],[/^\/thai-goods$/,'/'],[/^\/search$/,'/'],[/^\/chat\/.+$/,'/chat'],[/^\/chat$/,'/feed'],[/^\/friends$/,'/feed'],[/^\/(notifications|cart|checkout)$/,'/']];
export const nestedRoutesRequiringBack=['/categories','/category/[slug]','/thai-goods','/thai-goods/[region]','/search','/product/[slug]','/me/profile','/me/settings','/me/settings/*','/me/team','/me/earnings/[type]','/orders','/orders/[id]','/chat','/chat/[conversation]','/friends','/shops/[slug]','/notifications','/cart','/checkout','/wishlist'] as const;

export function shouldShowGlobalBottomNav(pathname:string){
  const normalized=pathname.length>1?pathname.replace(/\/+$/,''):pathname;
  return globalBottomNavRoutes.some(route=>route===normalized)||shoppingBottomNavRoutes.some(pattern=>pattern.test(normalized));
}
export function isPrimaryNavActive(pathname:string,href:(typeof primaryNavItems)[number]['href']){
  return primaryNavHrefForPath(pathname)===href;
}
export function primaryNavHrefForPath(pathname:string):(typeof primaryNavItems)[number]['href']|null{
  const normalized=pathname.length>1?pathname.replace(/\/+$/,''):pathname;
  if(normalized==='/')return '/';
  if(/^\/(?:shops|store|categories|category|thai-goods|search|cart)(?:\/|$)/.test(normalized))return '/shops';
  for(const href of ['/feed','/ai','/me'] as const)if(normalized===href||normalized.startsWith(`${href}/`))return href;
  return null;
}
export function effectivePrimaryNavHref(pathname:string,pendingHref:string|null){return primaryNavHrefForPath(pendingHref??pathname)}
export function backFallbackFor(pathname:string){return backFallbacks.find(([pattern])=>pattern.test(pathname))?.[1]??'/'}
export function isNestedMemberRoute(pathname:string){return backFallbacks.some(([pattern])=>pattern.test(pathname))||pathname.startsWith('/u/')}
export function isShoppingBrowsingRoute(pathname:string){return /^\/(?:cart|categories|category\/[^/]+|thai-goods(?:\/[^/]+)?|search|product\/[^/]+|store\/[^/]+|shops(?:\/[^/]+)?|brands?(?:\/[^/]+)?|promotions?(?:\/[^/]+)?)\/?$/.test(pathname)}
