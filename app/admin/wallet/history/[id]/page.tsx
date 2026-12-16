import {AdminShell} from '../../../admin-shell';
import {WithdrawalHistoryView} from '../../../../me/wallet/withdrawal-history';
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <AdminShell><WithdrawalHistoryView admin id={id}/></AdminShell>}
