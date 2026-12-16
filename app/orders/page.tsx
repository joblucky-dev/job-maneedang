import {Suspense} from 'react';
import {OrderCenter} from './order-center';
export default function Page(){return <Suspense fallback={<main className="member-subpage" aria-busy="true"/>}><OrderCenter/></Suspense>}
