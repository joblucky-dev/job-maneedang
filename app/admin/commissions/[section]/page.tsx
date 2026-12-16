import {notFound} from 'next/navigation';
import {CompanyFinanceView} from '../../finance/company-finance-view';
const sections=['personal', 'referral', 'pairing', 'unilevel'];
export const dynamicParams=false;
export function generateStaticParams(){return sections.map(section=>({section}))}
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!sections.includes(section))notFound();return <CompanyFinanceView section={section}/>;}
