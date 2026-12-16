import {WithdrawalDetail} from '../../withdrawal-pages';
import {loadCurrentWithdrawalFoundation} from '../../withdrawal-server';

export default async function Page(){return <WithdrawalDetail initial={await loadCurrentWithdrawalFoundation()}/>}
