'use client';

import {useEffect} from 'react';
import {currentSessionWasLoggedOut} from './current-session-logout';

/** Prevent Safari/other BFCache restores from making a logged-out private page usable. */
export function CurrentSessionBoundary(){
 useEffect(()=>{
  const revalidate=(event:PageTransitionEvent)=>{
   if(event.persisted&&currentSessionWasLoggedOut(window.sessionStorage))window.location.replace('/me');
  };
  window.addEventListener('pageshow',revalidate);
  return()=>window.removeEventListener('pageshow',revalidate);
 },[]);
 return null;
}
