import {notFound} from 'next/navigation';
import {loadCurrentMemberDashboard} from '../../member-dashboard-server';
import {PositionUpgradeSelection,type UpgradePosition} from '../position-upgrade-selection';
const positions:readonly string[]=['mc','md','st','sst'];
export default async function Page({params}:{params:Promise<{position:string}>}){const {position}=await params;if(!positions.includes(position))notFound();const initial=await loadCurrentMemberDashboard().catch(()=>null);return <PositionUpgradeSelection position={position as UpgradePosition} sessionState={initial?.sessionState??'error'}/>}
