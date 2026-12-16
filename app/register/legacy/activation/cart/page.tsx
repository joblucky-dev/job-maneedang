import {legacyServerGet} from '../../legacy-server';
import {LegacyActivationUnavailable,type LegacyCart} from '../legacy-activation-client';
import {LegacyCartClient} from '../legacy-cart-client';

export const dynamic='force-dynamic';
export default async function LegacyActivationCartPage(){try{return <LegacyCartClient initialCart={await legacyServerGet<LegacyCart>('/cart')}/>;}catch{return <LegacyActivationUnavailable/>}}
