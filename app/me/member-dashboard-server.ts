import 'server-only';
import {cookies} from 'next/headers';
import {loadMemberDashboard} from './member-dashboard-loader';

export async function loadCurrentMemberDashboard(){
 const session=(await cookies()).get('mdg_session')?.value;
 return loadMemberDashboard(session);
}
