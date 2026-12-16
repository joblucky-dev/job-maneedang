import 'server-only';
import {cookies} from 'next/headers';
import {loadTopIncomeRanking} from './top-income-loader';

export async function loadCurrentTopIncomeRanking(period?:string,tier?:string){
 const session=(await cookies()).get('mdg_session')?.value;
 return loadTopIncomeRanking(session,period,tier);
}
