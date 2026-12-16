export const checkoutDeliveryMethods=['OFFICE_PICKUP','DELIVERY'] as const;
export type CheckoutDeliveryMethod=(typeof checkoutDeliveryMethods)[number];

export const checkoutPaymentMethods=['BANK_TRANSFER','CARD_PAYMENT_GATEWAY','QR_PAYMENT_GATEWAY','COD'] as const;
export type CheckoutPaymentMethod=(typeof checkoutPaymentMethods)[number];

const upgradeTargets=new Set(['MC','MD','ST','SST','ST_CANDIDATE','SST_CANDIDATE']);
export function isUpgradeCheckout(upgradePackage:string|null){return Boolean(upgradePackage&&upgradeTargets.has(upgradePackage))}

export function paymentMethodsForCheckout(upgradePackage:string|null,deliveryMethod:CheckoutDeliveryMethod='DELIVERY'):readonly CheckoutPaymentMethod[]{
  const methods=checkoutPaymentMethods.filter(method=>method!=='COD'||deliveryMethod==='DELIVERY');
  return isUpgradeCheckout(upgradePackage)?methods.filter(method=>method!=='COD'):methods;
}
