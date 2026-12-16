import {previewMode} from '../../_preview/demo-data';
import SellerCenter from './seller-center';
import {emptySellerCenter} from './seller-center-loader';
import {loadCurrentSellerCenter} from './seller-center-server';

export default async function SellerCenterPage(){
 const initial=previewMode?emptySellerCenter:await loadCurrentSellerCenter();
 return <SellerCenter initial={initial}/>;
}
