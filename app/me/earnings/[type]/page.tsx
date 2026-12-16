import {notFound} from 'next/navigation';
import {incomeCategories} from '../../member-dashboard-model';
import {EarningsDetail} from './preview';
export function generateStaticParams(){return incomeCategories.map(type=>({type}))}
export default async function Page({params}:{params:Promise<{type:string}>}){const {type}=await params;if(!incomeCategories.includes(type as (typeof incomeCategories)[number]))notFound();return <EarningsDetail type={type as (typeof incomeCategories)[number]}/>}
