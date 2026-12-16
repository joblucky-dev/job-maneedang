import {loadCurrentTopIncomeRanking} from './top-income-server';
import {TopIncomeRanking} from './top-income-ranking';

type SearchParams=Promise<Record<string,string|string[]|undefined>>;
const first=(value:string|string[]|undefined)=>Array.isArray(value)?value[0]:value;

export default async function TopIncomePage({searchParams}:{searchParams:SearchParams}){
 const params=await searchParams;
 const initial=await loadCurrentTopIncomeRanking(first(params.period),first(params.tier));
 return <TopIncomeRanking initial={initial}/>;
}
