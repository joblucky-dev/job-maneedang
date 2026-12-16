'use client';
import {AdminShell} from './admin-shell';
import {placeholderEntries} from './sidebar-structure';
import {useLocalePreference} from '../_i18n/locale-preference';
export function StructurePlaceholder({path}:{path:string}){const {locale}=useLocalePreference();const entry=placeholderEntries.find(item=>item.href===path);return <AdminShell><section className="panel"><h1>{locale==='th'?entry?.th:entry?.en}</h1><div className="admin-preview-empty" role="status"><h2>{locale==='th'?'ยังไม่เปิดใช้งาน':'Not available yet'}</h2><p>{locale==='th'?'เตรียมเมนูไว้สำหรับพัฒนาในอนาคต ขณะนี้ยังไม่เปิดให้ทำรายการหรือแสดงข้อมูล':'Prepared for a future release. Actions and data are not available.'}</p></div></section></AdminShell>}
