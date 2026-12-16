import {WithdrawalHistory} from '../withdrawal-pages';
import {loadCurrentWithdrawalFoundation} from '../withdrawal-server';

export default async function Page(){return <WithdrawalHistory initial={await loadCurrentWithdrawalFoundation()}/>}
