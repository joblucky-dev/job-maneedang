export type CartSku={skuCode?:string;available?:boolean;pv?:number|null;accumulationDays?:number|null;safetyStatus?:'SAFE'|'INVALID'|null;id:string;name:string;stockAvailable:number;inStock:boolean;finalPrice:string|null;retailPrice:string};
export type CartItem={id:string;quantity:number;lineTotal:string|null;priceChanged:boolean;product:{id:string;slug:string;name:string;imageUrl:string|null};sku:CartSku};
export type CartGroup={merchant:{id:string;businessName:string};items:CartItem[]};
export type CartData={id:string;expiresAt:string;groups:CartGroup[];total:string|null;stockReserved:boolean};

const endpoint='/api/v1/cart';
let currentRequest:Promise<CartData>|null=null;

async function parse(response:Response){
 if(!response.ok){const body=await response.json().catch(()=>({message:'Cart unavailable'})) as {message?:string};throw new Error(body.message??`Cart unavailable (${response.status})`)}
 return response.json() as Promise<CartData>;
}

export function getCart(){
 if(!currentRequest)currentRequest=fetch(endpoint,{credentials:'include',cache:'no-store'}).then(parse).finally(()=>{currentRequest=null});
 return currentRequest;
}

async function mutate(path:string,init:RequestInit){
 const response=await fetch(`${endpoint}${path}`,{...init,credentials:'include',headers:{'content-type':'application/json',...(init.headers??{})}});
 const cart=await parse(response);
 window.dispatchEvent(new CustomEvent<CartData>('mdg:cart-updated',{detail:cart}));
 return cart;
}

export function addCartItem(skuId:string,quantity:number){return mutate('/items',{method:'POST',body:JSON.stringify({skuId,quantity})});}
export function updateCartItem(cartItemId:string,quantity:number){return mutate(`/items/${encodeURIComponent(cartItemId)}`,{method:'PATCH',body:JSON.stringify({quantity})});}
export function removeCartItem(cartItemId:string){return mutate(`/items/${encodeURIComponent(cartItemId)}`,{method:'DELETE'});}
export function cartQuantity(cart:CartData|null){return cart?.groups.reduce((sum,group)=>sum+group.items.reduce((groupSum,item)=>groupSum+item.quantity,0),0)??0;}
