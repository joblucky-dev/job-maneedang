import 'server-only';
import {cookies} from 'next/headers';
import {loadWithdrawalFoundation} from './withdrawal-loader';

export async function loadCurrentWithdrawalFoundation(){
 const session=(await cookies()).get('mdg_session')?.value;
 return loadWithdrawalFoundation(session);
}
