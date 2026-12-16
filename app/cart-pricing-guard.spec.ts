import assert from 'node:assert/strict';
import {test} from 'node:test';
import {cartPricingAvailable} from './_marketplace/cart-pricing';
import {displayPrice,type MarketSku} from './_marketplace/marketplace-api';

const sku={retailPrice:'150.00',finalPrice:null} as MarketSku;
test('Guest sees retail reference while Member cannot receive a retail fallback as Member price',()=>{
 assert.equal(displayPrice(sku,false),150);
 assert.equal(displayPrice(sku,true),null);
 assert.equal(displayPrice({...sku,finalPrice:'120.00'},true),120);
});
test('Cart and Checkout both block an unpriced item and allow authoritative 120 THB',()=>{
 assert.equal(cartPricingAvailable({total:null,groups:[{items:[{lineTotal:null}]}]}),false);
 assert.equal(cartPricingAvailable({total:'0.00',groups:[{items:[{lineTotal:null}]}]}),false);
 assert.equal(cartPricingAvailable({total:'120.00',groups:[{items:[{lineTotal:'120.00'}]}]}),true);
});
