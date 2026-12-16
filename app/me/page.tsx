import {DemoNotice} from '../_preview/storefront';
import {previewMode} from '../_preview/demo-data';
import MemberDashboard from './member-dashboard';
import {loadCurrentMemberDashboard} from './member-dashboard-server';

export default async function Me(){const initial=previewMode?undefined:await loadCurrentMemberDashboard();return <><DemoNotice/><MemberDashboard initial={initial}/></>}
