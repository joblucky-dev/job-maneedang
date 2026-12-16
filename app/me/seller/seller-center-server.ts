import 'server-only';
import {cookies} from 'next/headers';
import {loadSellerCenter} from './seller-center-loader';

export async function loadCurrentSellerCenter(){
 const session=(await cookies()).get('mdg_session')?.value;
 return loadSellerCenter(session);
}
