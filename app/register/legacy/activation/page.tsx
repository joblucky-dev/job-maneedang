import {legacyServerGet} from '../legacy-server';
import {LegacyActivationClient,LegacyActivationUnavailable,type LegacyCart,type LegacyContext,type LegacyProduct} from './legacy-activation-client';

export const dynamic='force-dynamic';
export default async function LegacyActivationPage(){try{const cart=await legacyServerGet<LegacyCart>('/cart');const products=cart.application.sponsor?await legacyServerGet<{application:LegacyContext;items:LegacyProduct[];nextCursor:null}>('/products'):{application:cart.application,items:[],nextCursor:null as null};return <LegacyActivationClient initialProducts={products} initialCart={cart}/>;}catch{return <LegacyActivationUnavailable/>}}
