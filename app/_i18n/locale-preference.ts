'use client';

import {useEffect,useSyncExternalStore} from 'react';
import {resolveLocale,type Locale} from './member-i18n';

export const LOCALE_STORAGE_KEY='mdg-locale';
export const LEGACY_LOCALE_STORAGE_KEY='mdg_locale';
export const LOCALE_CHANGE_EVENT='mdg:locale-change';

function browserLocale():Locale{
  if(typeof window==='undefined')return 'th';
  return resolveLocale(
    window.localStorage.getItem(LOCALE_STORAGE_KEY)??window.localStorage.getItem(LEGACY_LOCALE_STORAGE_KEY),
    window.navigator.language,
  );
}

function subscribeLocale(onChange:()=>void){
  if(typeof window==='undefined')return()=>undefined;
  const handleStorage=(event:StorageEvent)=>{
    if(event.key===LOCALE_STORAGE_KEY||event.key===LEGACY_LOCALE_STORAGE_KEY)onChange();
  };
  window.addEventListener('storage',handleStorage);
  window.addEventListener(LOCALE_CHANGE_EVENT,onChange);
  return()=>{
    window.removeEventListener('storage',handleStorage);
    window.removeEventListener(LOCALE_CHANGE_EVENT,onChange);
  };
}

export function setLocalePreference(locale:Locale){
  window.localStorage.setItem(LOCALE_STORAGE_KEY,locale);
  window.localStorage.setItem(LEGACY_LOCALE_STORAGE_KEY,locale);
  document.documentElement.lang=locale;
  window.dispatchEvent(new CustomEvent(LOCALE_CHANGE_EVENT,{detail:{locale}}));
}

export function useLocalePreference(){
  const locale=useSyncExternalStore(subscribeLocale,browserLocale,()=> 'th' as Locale);
  useEffect(()=>{document.documentElement.lang=locale},[locale]);
  return {locale,setLocale:setLocalePreference};
}
