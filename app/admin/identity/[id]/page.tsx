import {AdminShell} from '../../admin-shell';
import IdentityDetail from './identity-detail';
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <AdminShell><IdentityDetail id={id}/></AdminShell>}
