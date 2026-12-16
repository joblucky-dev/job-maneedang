import ActivationClient from './activation-client';
export const dynamic='force-dynamic';
export const metadata={title:'Corporate OWNER activation',robots:{index:false,follow:false,nocache:true}};
export default function ActivateCorporateOwner(){return <ActivationClient enabled={process.env.MDG_CORPORATE_ACTIVATION_FORM_ENABLED==='true'}/>}
