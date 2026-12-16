export type CartPriceState={total:string|null;groups:ReadonlyArray<{items:ReadonlyArray<{lineTotal:string|null}>}>};
export function cartPricingAvailable(cart:CartPriceState):boolean {
 return cart.total!==null&&cart.groups.every(group=>group.items.every(item=>item.lineTotal!==null));
}
