import {previewMode} from '../_preview/demo-data';
import {emptySellerCenter} from '../me/seller/seller-center-loader';
import {loadCurrentSellerCenter} from '../me/seller/seller-center-server';
import SellerManagement from './seller-management';

export default async function Merchant(){
 const initial=previewMode?emptySellerCenter:await loadCurrentSellerCenter();
 return <SellerManagement initial={initial}/>;
}
