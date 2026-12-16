import {WithdrawalReceipt} from '../../../withdrawal-pages';
import {loadCurrentWithdrawalFoundation} from '../../../withdrawal-server';

export default async function Page(){return <WithdrawalReceipt initial={await loadCurrentWithdrawalFoundation()}/>}
