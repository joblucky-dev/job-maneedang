import {notFound} from 'next/navigation';
import {CompanyFinanceView} from '../company-finance-view';
const sections=['income', 'costs', 'profit-loss', 'receipts', 'payout-history', 'reports'];
export const dynamicParams=false;
export function generateStaticParams(){return sections.map(section=>({section}))}
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!sections.includes(section))notFound();return <CompanyFinanceView section={section}/>;}
