import {demoConversations} from '../../_social/demo-social';
import {ChatPreview} from '../../_social/social-preview';
import {products} from '../../_preview/demo-data';
import {demoPartnerShops} from '../../shops/demo-shops';
import {BusinessChatPreview} from './business-chat-preview';
export function generateStaticParams(){return [...demoConversations.map(conversation=>({conversation:conversation.id})),...products.map(product=>({conversation:`product-${product.slug}`})),...demoPartnerShops.map(shop=>({conversation:`partner-shop-${shop.slug}`}))]}
export default async function Page({params}:{params:Promise<{conversation:string}>}){const {conversation}=await params;const product=products.find(item=>conversation===`product-${item.slug}`);if(product)return <BusinessChatPreview kind="product" product={product}/>;const shop=demoPartnerShops.find(item=>conversation===`partner-shop-${item.slug}`);if(shop)return <BusinessChatPreview kind="partner-shop" shop={shop}/>;return <ChatPreview/>}
