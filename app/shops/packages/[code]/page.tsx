import {PartnerPackageDetail} from './partner-package-detail';
export default async function Page({params}:{params:Promise<{code:string}>}){const {code}=await params;return <PartnerPackageDetail code={code}/>}
