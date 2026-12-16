import {demoProfiles} from '../../_social/demo-social';
import {ProfilePreview} from '../../_social/social-preview';
export function generateStaticParams(){return demoProfiles.map(profile=>({handle:profile.handle}))}
export default async function Page({params}:{params:Promise<{handle:string}>}){return <ProfilePreview handle={(await params).handle}/>}
