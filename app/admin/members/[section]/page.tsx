import {notFound} from 'next/navigation';
import {MemberManagement} from '../member-management';
const sections=['add-days', 'add-points', 'add-pv','grant-tier','activate'];
export const dynamicParams=false;
export function generateStaticParams(){return sections.map(section=>({section}))}
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!sections.includes(section))notFound();const kinds={'add-days':'DAYS','add-points':'POINTS','add-pv':'ADMIN_PV','grant-tier':'TIER',activate:'ACTIVATE'} as const;return <MemberManagement initialKind={kinds[section as keyof typeof kinds]}/>;}
