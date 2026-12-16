import {ProductReviewStatus} from './product-review-status';

export default async function ProductStatusPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 return <ProductReviewStatus productId={id}/>;
}

