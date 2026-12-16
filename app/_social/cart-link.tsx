'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {cartQuantity,getCart,type CartData} from '../_marketplace/cart-api';
import {Icon} from './icons';

export function CartLink({label='Cart',className}:{label?:string;className?:string}){
 const [count,setCount]=useState(0);
 useEffect(()=>{let active=true;void getCart().then(cart=>{if(active)setCount(cartQuantity(cart))}).catch(()=>undefined);const updated=(event:Event)=>setCount(cartQuantity((event as CustomEvent<CartData>).detail));window.addEventListener('mdg:cart-updated',updated);return()=>{active=false;window.removeEventListener('mdg:cart-updated',updated)}},[]);
 return <Link href="/cart" className={[className,'shopping-cart-action'].filter(Boolean).join(' ')} aria-label={count?`${label} ${count}`:label}><Icon name="cart"/>{count>0&&<i aria-hidden="true">{count>99?'99+':count}</i>}</Link>;
}
