'use client';
import {useEffect,useId,useRef,type ReactNode} from 'react';
import {createPortal} from 'react-dom';

/** Uses the existing MDG social dialog surface, outside the product form. */
export function PickerDialog({title,busy,onClose,children}:{title:string;busy:boolean;onClose:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null),titleId=useId();
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;const dialog=ref.current;dialog?.showModal();return()=>{dialog?.close();previous?.focus()}},[]);
 return createPortal(<dialog ref={ref} className="social-dialog company-picker-dialog" aria-labelledby={titleId} aria-busy={busy} onCancel={event=>{event.preventDefault();if(!busy)onClose()}}>
  <header><div><span className="company-dialog-eyebrow">MDG OFFICIAL</span><h2 id={titleId}>{title}</h2></div><button type="button" className="secondary" aria-label="ปิดหน้าต่าง" disabled={busy} onClick={onClose}>×</button></header>
  {children}
 </dialog>,document.body);
}
