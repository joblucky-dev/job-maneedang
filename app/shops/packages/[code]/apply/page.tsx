import {PartnerPackageApplication} from './partner-package-application';
export default async function Page({params}:{params:Promise<{code:string}>}){const {code}=await params;return <PartnerPackageApplication code={code}/>}
