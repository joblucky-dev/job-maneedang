import {WithdrawalGate} from '../withdrawal-pages';
import {loadCurrentWithdrawalFoundation} from '../withdrawal-server';

export default async function Page(){return <WithdrawalGate initial={await loadCurrentWithdrawalFoundation()}/>}
