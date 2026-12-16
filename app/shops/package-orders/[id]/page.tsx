import {PartnerPackageOrderPage} from './partner-package-order-page';
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <PartnerPackageOrderPage id={id}/>}
