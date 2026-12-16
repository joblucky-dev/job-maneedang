import {Suspense} from 'react';
import {demoMode} from '../_preview/data-mode';
import {ChatListPreview} from '../_social/social-preview';
import {SocialRouteHeader} from '../_social/social-route-header';
import {BusinessChatContext} from './business-chat-context';
import {RealChatCenter} from './real-chat-center';

export default function Page(){
  if(!demoMode)return <Suspense fallback={null}><RealChatCenter/></Suspense>;
  return <div className="phase6f-nested"><SocialRouteHeader kind="chat"/><Suspense fallback={null}><BusinessChatContext/></Suspense><ChatListPreview/></div>;
}
