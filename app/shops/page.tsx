import {PartnerShopsPreview} from './partner-shops-preview';
import {initialPartnerShopData} from './partner-shop-server';
export const metadata={title:'MDG Partner Shops — Preview'};
export default async function PartnerShopsPage(){const initialData=await initialPartnerShopData().catch(()=>undefined);return <PartnerShopsPreview initialData={initialData}/>}
