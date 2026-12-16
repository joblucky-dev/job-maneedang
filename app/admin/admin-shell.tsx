'use client';

import Link from 'next/link';
import './control-standard.css';
import {adminRouteUnavailable} from './admin-release-readiness';
import {usePathname} from 'next/navigation';
import {createContext, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {Icon, type IconName} from '../_social/icons';
import {OfficialMdgLogo} from '../_brand/official-mdg-logo';
import {LEGACY_LOCALE_STORAGE_KEY, LOCALE_STORAGE_KEY, useLocalePreference} from '../_i18n/locale-preference';
import {activeAdminRoute,allowedAdminPage,canViewMarketing} from './admin-navigation';
import {adminText} from '../_i18n/admin-i18n';

import {memberEntries,financeEntries,isCompanyFinancePath} from './sidebar-structure';
const AdminAccessContext=createContext('loading');
export const useAdminAccess=()=>useContext(AdminAccessContext);

const links = [
  ['nav.dashboard', '/admin', 'home'],
  ['nav.identity', '/admin/identity', 'shield'],
  ['nav.marketplace', '/admin/marketplace', 'shop'],
  ['nav.companyProducts', '/admin/company-products', 'packageCheck'],
  ['nav.productCategories', '/admin/product-categories', 'packageCheck'],
  ['nav.brands', '/admin/brands', 'building'],
  ['nav.partnerShops', '/admin/partner-shops', 'partnerShop'],
  ['nav.partnerShopCategories', '/admin/partner-shop-categories', 'shop'],
  ['nav.sellerApplications', '/admin/seller-applications', 'userPlus'],
  ['nav.legacyActivation', '/admin/legacy-activation', 'wallet'],
  ['nav.pricing', '/admin/pricing', 'card'],
] as const satisfies readonly (readonly [string, string, IconName])[];

const ownerMenu = [
  {id: 'dashboard', th: 'Dashboard', en: 'Dashboard', href: '/admin', icon: 'home'},
  {id:'legacy-import',th:'นำเข้าสมาชิกเก่า',en:'Import legacy members',href:'/admin/legacy-import',icon:'users'},
  {id:'upgrade-packages',th:'แพ็กเกจอัปเกรด',en:'Upgrade packages',href:'/admin/upgrade-packages',icon:'packageCheck'},
  {id: 'company-products', th: 'สินค้าบริษัท', en: 'Company products', href: '/admin/company-products', icon: 'packageCheck'},
  {id: 'orders-payments', th: 'คำสั่งซื้อและชำระเงิน', en: 'Orders and payments', href: '/admin/orders', icon: 'card'},
  {id: 'company-finance', th: 'การเงินบริษัท', en: 'Company finance', icon: 'building'},
  {id: 'wallet', th: 'Wallet', en: 'Wallet', href: '/admin/wallet/withdrawals', icon: 'wallet'},
  {id: 'affiliate-binary-pv', th: 'ตรวจคอมมิชั่น', en: 'Commission review', href: '/admin/commissions', icon: 'unilevelSteps'},
  {id: 'add-days', th: 'เติมวัน', en: 'Add days', icon: 'calendar'},
  {id: 'add-pv', th: 'เติม PV', en: 'Add PV', icon: 'plus'},
  {id: 'add-points', th: 'เติมแต้ม', en: 'Add points', icon: 'trophy'},
  {id: 'withdraw', th: 'ถอนเงิน', en: 'Withdraw', icon: 'handMoney'},
  {id: 'add-rank', th: 'เติมตำแหน่ง', en: 'Add rank', href: '/admin/business-positions', icon: 'stCandidate'},
  {id: 'business-positions', th: 'ตำแหน่งธุรกิจ', en: 'Business positions', href: '/admin/business-positions', icon: 'sstCandidate'},
  {id: 'members-crm', th: 'สมาชิก / CRM', en: 'Members / CRM', icon: 'users'},
  {id: 'partner-shops', th: 'ร้านค้าพันธมิตร', en: 'Partner shops', icon: 'partnerShop'},
  {id:'company-employees',th:'พนักงานบริษัท',en:'Company employees',href:'/admin/company-employees',icon:'shield'},
  {id: 'staff-permissions', th: 'พนักงานและสิทธิ์', en: 'Staff and permissions', href: '/admin/staff', icon: 'shield'},
  {id: 'executive-reports', th: 'รายงานผู้บริหาร', en: 'Executive reports', icon: 'feed'},
  {id: 'settings-audit', th: 'ตั้งค่าระบบ / Audit', en: 'System settings / Audit', icon: 'settings'},
] as const;

const merchantStaffMenu = [
  {href: '/admin/product-categories', th: 'หมวดหมู่สินค้า', en: 'Product categories', icon: 'packageCheck'},
  {href: '/admin/orders', th: 'คำสั่งซื้อและชำระเงิน', en: 'Orders and payments', icon: 'card'},
  {href: '/admin/commissions', th: 'ตรวจคอมมิชั่น', en: 'Commission review', icon: 'unilevelSteps'},
  {href: '/admin/staff', th: 'พนักงานและสิทธิ์', en: 'Staff and permissions', icon: 'shield'},
] as const;

const financeMenu = [
  {href: '/admin/wallet/withdrawals', th: 'Wallet · จัดการถอนเงิน', en: 'Wallet · Manage withdrawals', icon: 'wallet'},
] as const;

type Session = {
  roles?: string[];
  corporateOwnerSession?: boolean;
  displayName?: string;
  userId?: string;
};
type Access = 'seller-reviewer' | 'importer' | 'employee' | 'loading' | 'owner' | 'finance' | 'staff' | 'admin' | 'unauthorized' | 'signed-out' | 'error';
type NavigationItem = {id: string; label: string; icon: IconName; href?: string};

function AdminLanguageSwitch() {
  const {locale, setLocale} = useLocalePreference();
  const t = (key: Parameters<typeof adminText>[1]) => adminText(locale, key);
  return <div className="admin-language-switch" role="group" aria-label={t('language.label')}>
    <button type="button" className={locale === 'th' ? 'active' : ''} aria-pressed={locale === 'th'} onClick={() => setLocale('th')}>{t('language.thai')}</button>
    <button type="button" className={locale === 'en' ? 'active' : ''} aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>{t('language.english')}</button>
  </div>;
}

export function AdminShell({children}: {children: React.ReactNode}) {
  const {locale, setLocale} = useLocalePreference();
  const pathname = usePathname();
  const t = (key: Parameters<typeof adminText>[1]) => adminText(locale, key);
  const sidebar=useRef<HTMLElement>(null),menuButton=useRef<HTMLButtonElement>(null);
  const [mobile,setMobile]=useState(false);
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [access, setAccess] = useState<Access>('loading');
  const [legacyImportAllowed,setLegacyImportAllowed]=useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [homeHref, setHomeHref] = useState('/admin');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!window.localStorage.getItem(LOCALE_STORAGE_KEY) && !window.localStorage.getItem(LEGACY_LOCALE_STORAGE_KEY)) setLocale('th');
  }, [setLocale]);

  useEffect(() => {
    const abort = new AbortController();
    void fetch('/api/auth/me', {credentials: 'include', cache: 'no-store', signal: abort.signal})
      .then(async response => {
        if(response.status===401)return null;
        if(response.status===403){setAccess('unauthorized');return null;}
        if (!response.ok) throw new Error('session');
        return response.json() as Promise<Session>;
      })
      .then(current => {
        if(!current){setAccess(value=>value==='unauthorized'?value:'signed-out');return;}
        const roles = current.roles ?? [];
        const corporateOwner = current.corporateOwnerSession === true && roles.includes('MERCHANT_OWNER');
        const financeStaff = roles.includes('COMMISSION_ADMIN');
        const merchantStaff = roles.some(role => ['MERCHANT_MANAGER', 'MERCHANT_STAFF'].includes(role));
        const backoffice = roles.some(role => ['ADMIN', 'SUPER_ADMIN', 'PRODUCT_ADMIN', 'PARTNER_ADMIN'].includes(role));
        setSession(current);
        setAccess(roles.includes('COMPANY_ADMIN') ? 'employee' : corporateOwner ? 'owner' : financeStaff ? 'finance' : merchantStaff ? 'staff' : backoffice ? 'admin' : 'unauthorized');
        setHomeHref(roles.includes('COMPANY_ADMIN') ? '/admin/company-workspace' : corporateOwner ? '/admin' : financeStaff ? '/admin/wallet/withdrawals' : merchantStaff ? '/admin/orders' : '/admin');
      })
      .catch(error => {
        if ((error as Error).name !== 'AbortError') setAccess('error');
      });
    return () => abort.abort();
  }, []);

  useEffect(()=>{const media=matchMedia('(max-width:767px)');const sync=()=>{setMobile(media.matches);if(!media.matches)setOpen(false)};sync();media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[]);
  useEffect(()=>{setOpen(false)},[pathname]);
  useEffect(()=>{
    if(!open||!mobile)return;
    const previous=document.body.style.overflow;document.body.style.overflow='hidden';
    const focusables=()=>Array.from(sidebar.current?.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),input:not(:disabled),[tabindex="0"]')??[]).filter(e=>e.getClientRects().length>0);
    focusables()[0]?.focus();
    const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();setOpen(false);return}if(event.key==='Tab'){const list=focusables(),first=list[0],last=list.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}};
    document.addEventListener('keydown',key);
    return()=>{document.body.style.overflow=previous;document.removeEventListener('keydown',key);menuButton.current?.focus()};
  },[open,mobile]);

  const [sellerAccess,setSellerAccess]=useState<{session:typeof session;allowed:boolean}|null>(null);
  const sellerAllowed=Boolean(sellerAccess?.session===session&&sellerAccess?.allowed);
  useEffect(()=>{
    if(!session)return;
    const controller=new AbortController();
    const check=()=>{void fetch('/api/v1/admin/seller-products/access',{credentials:'include',cache:'no-store',signal:controller.signal})
      .then(response=>{if(controller.signal.aborted)return;setSellerAccess({session,allowed:response.ok});if(response.ok){setAccess(current=>current==='unauthorized'?'seller-reviewer':current);setHomeHref(current=>current==='/admin'&&!session.corporateOwnerSession?'/admin/seller-products':current)}})
      .catch(()=>{if(!controller.signal.aborted)setSellerAccess({session,allowed:false})});};
    check();window.addEventListener('focus',check);
    return()=>{controller.abort();window.removeEventListener('focus',check)};
  },[session,pathname]);
  const [productAccess,setProductAccess]=useState<{session:typeof session;allowed:boolean}|null>(null);
  const needsProductCheck=(access==='staff'||access==='employee')&&Boolean(session?.roles?.includes('MERCHANT_MANAGER'));
  const productAllowed=Boolean(productAccess&&productAccess.session===session&&productAccess.allowed);
  useEffect(()=>{
    if(!needsProductCheck||!session)return;
    const controller=new AbortController();
    const record=(allowed:boolean)=>{if(!controller.signal.aborted)setProductAccess({session,allowed});};
    void fetch('/api/v1/admin/company-products/access',{credentials:'include',cache:'no-store',signal:controller.signal})
      .then(response=>record(response.ok)).catch(()=>record(false));
    return ()=>controller.abort();
  },[session,needsProductCheck]);
  const [categoryAllowed,setCategoryAllowed]=useState<boolean|null>(null);
  useEffect(()=>{
    if(!session)return;
    const controller=new AbortController();
    setCategoryAllowed(null);
    void fetch('/api/v1/admin/categories',{credentials:'include',cache:'no-store',signal:controller.signal})
      .then(response=>{if(!controller.signal.aborted)setCategoryAllowed(response.ok)})
      .catch(()=>{if(!controller.signal.aborted)setCategoryAllowed(false)});
    return ()=>controller.abort();
  },[session]);

  const baseItems = useMemo<NavigationItem[]>(() => {
    if(access==='employee')return [{id:'company-workspace',label:locale==='th'?'งานบริษัท':'Company workspace',icon:'building',href:'/admin/company-workspace'}];
    if (access === 'owner') {
      const shared=links.map(([key,href,icon])=>({id:href,label:t(key),icon,href}));
      const sharedHrefs=new Set<string>(shared.map(item=>item.href));
      return [...shared,...ownerMenu.filter(item=>item.id!=='partner-shops'&&(!('href' in item)||!sharedHrefs.has(item.href))).map(item=>({id:item.id,label:locale==='th'?item.th:item.en,icon:item.icon,...('href' in item?{href:item.href}:{})}))];
    }
    if (access === 'finance') return financeMenu.map(item => ({id: item.href, label: locale === 'th' ? item.th : item.en, icon: item.icon, href: item.href}));
    if (access === 'staff') return merchantStaffMenu.filter(item=>allowedAdminPage('staff',item.href,session?.roles)).map(item => ({id: item.href, label: locale === 'th' ? item.th : item.en, icon: item.icon, href: item.href}));
    if (access === 'admin') return links.map(([key, href, icon]) => ({id: href, label: t(key), icon, href}));
    return [];
  }, [access, locale,session]);

  useEffect(()=>{if(!session)return;const abort=new AbortController();void fetch('/api/v1/admin/legacy-members/imports',{credentials:'include',cache:'no-store',signal:abort.signal}).then(r=>{if(!r.ok)return;setLegacyImportAllowed(true);setAccess(current=>current==='unauthorized'?'importer':current)}).catch(()=>{});return()=>abort.abort()},[session]);
  const marketingItems:NavigationItem[]=canViewMarketing(access,session?.roles)?[
    {id:'promotions',label:locale==='th'?'โปรโมชั่น':'Promotions',icon:'tags',href:'/admin/promotions'},
    {id:'broadcast',label:locale==='th'?'ประกาศข่าวสาร':'Broadcast',icon:'megaphone',href:'/admin/broadcast'},
  ]:[];
  const productListItem:NavigationItem={id:'product-list',label:locale==='th'?'รายการสินค้า':'Product list',icon:'packageCheck',href:'/admin/product-list'};
  const inheritedItems:NavigationItem[]=legacyImportAllowed&&access!=='owner'?[...baseItems,{id:'legacy-import',label:locale==='th'?'นำเข้าสมาชิกเก่า':'Import legacy members',icon:'users',href:'/admin/legacy-import'}]:baseItems;
  const scopedItems:NavigationItem[]=access==='owner'||access==='admin'?inheritedItems.filter(item=>!['/admin/media','/admin/marketplace'].includes(item.href??'')).flatMap(item=>item.href==='/admin/company-products'?[productListItem]:[item]):inheritedItems;
  const items:NavigationItem[]=scopedItems.filter(item=>item.href!=='/admin/product-categories');
  if(productAllowed)items.push(productListItem);
  if(sellerAllowed)items.push({id:'seller-products',label:locale==='th'?'สินค้า Seller':'Seller products',icon:'packageCheck',href:'/admin/seller-products'});
  if(categoryAllowed)items.push({id:'product-categories',label:t('nav.productCategories'),icon:'packageCheck',href:'/admin/product-categories'});
  const dashboardItem=items.find(item=>item.href==='/admin');
  const visibleDashboard=dashboardItem&&(!search.trim()||dashboardItem.label.toLocaleLowerCase(locale).includes(search.trim().toLocaleLowerCase(locale)))?dashboardItem:null;
  const groupedHrefs=new Set([...memberEntries,...financeEntries].map(item=>item.href));
  const removedIds=new Set(['add-days','add-pv','add-points','add-rank','business-positions','company-finance','affiliate-binary-pv','withdraw','wallet']);
  const groups=[
   {id:'catalog',label:locale==='th'?'จัดการระบบและสินค้า':'System and products',icon:'shop' as IconName,items:items.filter(item=>item.href!=='/admin'&&!removedIds.has(item.id)&&(!item.href||(!groupedHrefs.has(item.href)&&!isCompanyFinancePath(item.href))))},
   {id:'members',label:locale==='th'?'จัดการสมาชิก':'Member management',icon:'users' as IconName,items:memberEntries.filter(item=>allowedAdminPage(access,item.href,session?.roles,legacyImportAllowed)).map(item=>({id:item.id,label:locale==='th'?item.th:item.en,icon:item.icon,href:item.href}))},
   {id:'finance',label:locale==='th'?'การเงินบริษัท':'Company finance',icon:'wallet' as IconName,items:access==='owner'?financeEntries.map(item=>({id:item.id,label:locale==='th'?item.th:item.en,icon:item.icon,href:item.href})):[]},
   {id:'marketing',label:locale==='th'?'การตลาดและสื่อสาร':'Marketing and communications',icon:'megaphone' as IconName,items:marketingItems},
  ];
  const allItems=[...(dashboardItem?[dashboardItem]:[]),...groups.flatMap(group=>group.items)];
  const [closedGroups,setClosedGroups]=useState<Record<string,boolean>>({});
  const filteredGroups=groups.map(group=>({...group,items:group.items.filter(item=>group.label.toLocaleLowerCase(locale).includes(search.trim().toLocaleLowerCase(locale))||item.label.toLocaleLowerCase(locale).includes(search.trim().toLocaleLowerCase(locale)))})).filter(group=>group.items.length);
  const roleLabel = access === 'seller-reviewer' ? 'Company Admin' : access === 'employee' ? 'Company Admin' : access === 'owner' ? 'Corporate OWNER' : access === 'finance' ? (locale === 'th' ? 'เจ้าหน้าที่การเงิน' : 'Finance staff') : access === 'staff' ? (locale === 'th' ? 'พนักงานร้านค้า' : 'Merchant staff') : access === 'admin' ? (locale === 'th' ? 'ผู้ดูแลระบบ' : 'Administrator') : '';
  const brand = <><OfficialMdgLogo className="admin-official-logo"/><span className="admin-brand-text">MDG Admin</span></>;
  const menuContent = access === 'loading'
    ? <p className="admin-nav-state" role="status">{locale === 'th' ? 'กำลังตรวจสอบสิทธิ์…' : 'Checking access…'}</p>
    : access === 'signed-out'
      ? <Link href="/corporate-owner/login">{locale==='th'?'เข้าสู่ระบบ OWNER':'OWNER sign in'}</Link>
    : access === 'error'
      ? <p className="admin-nav-state" role="alert">{locale === 'th' ? 'โหลดข้อมูลผู้ใช้ไม่สำเร็จ' : 'Could not load user access.'}</p>
      : access === 'unauthorized'
        ? <p className="admin-nav-state" role="alert">{locale === 'th' ? 'บัญชีนี้ไม่มีสิทธิ์ Back Office' : 'This account has no back-office access.'}</p>
        : filteredGroups.length||visibleDashboard ? <>{visibleDashboard&&<Link href="/admin" aria-label={visibleDashboard.label} title={visibleDashboard.label} aria-current={pathname==='/admin'?'page':undefined} onClick={()=>setOpen(false)}><Icon name="home"/><span className="admin-nav-label">{visibleDashboard.label}</span></Link>}{filteredGroups.map(group=><section key={group.id} className="admin-nav-group" data-group={group.id}>
          <button type="button" className="admin-group-toggle" aria-expanded={Boolean(search.trim())||!closedGroups[group.id]} aria-controls={`admin-group-${group.id}`} title={group.label} onClick={()=>setClosedGroups(current=>({...current,[group.id]:!current[group.id]}))}><Icon name={group.icon}/><span className="admin-nav-label">{group.label}</span><span aria-hidden="true">{closedGroups[group.id]?'+':'−'}</span></button>
          <div id={`admin-group-${group.id}`} hidden={!search.trim()&&Boolean(closedGroups[group.id])}>{group.items.map(item=>item.href?<Link href={item.href} key={item.id} aria-label={item.label} title={item.label} aria-current={pathname===item.href?'page':undefined} onClick={()=>setOpen(false)}><Icon name={item.icon}/><span className="admin-nav-label">{item.label}</span></Link>:<span className="admin-nav-unavailable" key={item.id} aria-disabled="true" title={item.label}><Icon name={item.icon}/><span className="admin-nav-label">{item.label}</span><small>{locale==='th'?'ยังไม่พร้อมใช้งาน':'Not available yet'}</small></span>)}</div>
        </section>)}</>:<p className="admin-nav-state">{locale==='th'?'ไม่พบเมนูที่ค้นหา':'No matching menu items.'}</p>;


  return <div className={`admin-shell${collapsed ? ' is-collapsed' : ''}`}>
    <header className="admin-mobile-header">
      <Link className="admin-brand" href={homeHref}>{brand}</Link>
      <div className="admin-header-controls">
        <AdminLanguageSwitch/>
        <button ref={menuButton} type="button" className="admin-menu-button" aria-label={locale === 'th' ? 'เปิดเมนูผู้ดูแลระบบ' : 'Open admin navigation'} aria-expanded={open} aria-controls="admin-navigation" onClick={() => setOpen(value => !value)}><span/><span/><span/></button>
      </div>
    </header>
    {open && <button type="button" tabIndex={-1} className="admin-nav-scrim" aria-label={locale === 'th' ? 'ปิดเมนูผู้ดูแลระบบ' : 'Close admin navigation'} onClick={() => setOpen(false)}/>}
    <aside ref={sidebar} inert={mobile&&!open?true:undefined} aria-hidden={mobile&&!open?true:undefined} role={mobile&&open?"dialog":undefined} aria-modal={mobile&&open?true:undefined} className={`admin-side${open ? ' open' : ''}`} id="admin-navigation" aria-label={t('nav.label')}>
      <div className="admin-sidebar-heading"><button type="button" className="admin-drawer-close" aria-label={locale==='th'?'ปิดแถบเมนู':'Close sidebar'} onClick={()=>setOpen(false)}><Icon name="back"/></button>
        <Link className="admin-brand" href={homeHref}>{brand}</Link>
        <button type="button" className="admin-collapse-button" aria-label={collapsed ? (locale === 'th' ? 'ขยายเมนู' : 'Expand navigation') : (locale === 'th' ? 'ย่อเมนู' : 'Collapse navigation')} aria-pressed={collapsed} onClick={() => setCollapsed(value => !value)}><Icon name="back"/></button>
      </div>
      <AdminLanguageSwitch/>
      <nav>{menuContent}</nav>
      <small className="admin-sidebar-note">RBAC · AUDIT</small>
    </aside>
    <main data-ui-controls={['/admin/seller-products','/admin/product-list','/admin/product-categories','/admin/company-products','/admin/marketplace'].includes(pathname)} className="admin-content" inert={mobile&&open?true:undefined}>
      <header className="admin-topbar">
        <label className="admin-quick-search"><Icon name="search"/><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={locale === 'th' ? 'ค้นหาเมนู…' : 'Search menus…'} aria-label={locale === 'th' ? 'ค้นหาเมนู Back Office' : 'Search back-office menus'}/></label>
        <div className="admin-user-context"><span className="admin-user-avatar">{(session?.displayName?.trim().charAt(0) || 'M').toLocaleUpperCase(locale)}</span><span><b>{session?.displayName || (locale === 'th' ? 'ผู้ใช้งาน' : 'Signed-in user')}</b><small>{roleLabel || (locale === 'th' ? 'กำลังตรวจสอบสิทธิ์' : 'Checking access')}</small></span></div>
      </header>
      <nav className="admin-breadcrumb" aria-label={locale==='th'?'เส้นทางนำทาง':'Breadcrumb'}><ol><li>{pathname==='/admin'?<span aria-current="page">Dashboard</span>:<Link href={homeHref}>MDG Admin</Link>}</li>{pathname!=='/admin'&&<li><span aria-current="page">{allItems.filter(item=>item.href&&activeAdminRoute(pathname,item.href)).sort((a,b)=>(b.href?.length??0)-(a.href?.length??0))[0]?.label??(locale==='th'?'หน้าผู้ดูแลระบบ':'Back Office')}</span></li>}</ol></nav>
      {(access==='loading'||(pathname==='/admin/seller-products'&&session&&sellerAccess?.session!==session)||(pathname==='/admin/product-list'&&needsProductCheck&&productAccess?.session!==session)||(pathname==='/admin/product-categories'&&session&&categoryAllowed===null))?<p role="status">{locale==='th'?'กำลังตรวจสอบสิทธิ์…':'Checking access…'}</p>:access==='signed-out'?<section className="panel"><h1>{locale==='th'?'กรุณาเข้าสู่ระบบ':'Please sign in'}</h1><p>{locale==='th'?'ยังไม่ได้เข้าสู่ระบบ หรือเซสชันหมดอายุ':'You are signed out or your session has expired.'}</p><Link className="button" href="/corporate-owner/login">{locale==='th'?'เข้าสู่ระบบ OWNER':'OWNER sign in'}</Link><Link href="/backoffice/login">{locale==='th'?'เข้าสู่ระบบผู้ดูแล':'Back-office sign in'}</Link></section>:access==='error'?<p role="alert">{locale==='th'?'โหลดข้อมูลผู้ใช้ไม่สำเร็จ':'Could not load user access.'}</p>:!allowedAdminPage(access,pathname,session?.roles,legacyImportAllowed,categoryAllowed===true,productAllowed,sellerAllowed)?<p role="alert">{locale==='th'?'บัญชีนี้ไม่มีสิทธิ์เข้าถึงหน้านี้':'No permission for this page.'}</p>:adminRouteUnavailable(pathname)?<section className="admin-preview-empty" role="status"><h1>ยังไม่เปิดใช้งานส่วนนี้</h1><p>{adminRouteUnavailable(pathname)}</p><Link className="button" href={homeHref}>กลับหน้าที่มีสิทธิ์ใช้งาน</Link></section>:<AdminAccessContext.Provider value={access}>{children}</AdminAccessContext.Provider>}
    </main>
  </div>;
}

