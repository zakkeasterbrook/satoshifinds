import test from "node:test";
import assert from "node:assert/strict";
import {purchaseCost} from "../src/lib/buying-cost.mjs";
const input={price:100,premiumRate:20,shipping:8,taxRate:8,other:0,budget:150,taxPremium:true,taxShipping:false};
test("premium and tax example produces 137.60 with a 109.56 maximum item price",()=>{const r=purchaseCost(input);assert.ok(!("error" in r));assert.ok(Math.abs(r.total-137.6)<1e-8);assert.equal(r.maxPrice,109.56);assert.ok(purchaseCost({...input,price:r.maxPrice}).total<=150)});
test("tax-base switches independently include premium and shipping",()=>{assert.ok(Math.abs(purchaseCost({...input,taxPremium:false,taxShipping:true}).tax-8.64)<1e-8)});
test("budget below fixed costs has no affordable bid",()=>{assert.equal(purchaseCost({...input,budget:4}).maxPrice,null)});
test("invalid and non-finite inputs cannot produce a quote",()=>{for(const price of [-1,NaN,Infinity,100000001])assert.ok("error" in purchaseCost({...input,price}));assert.ok("error" in purchaseCost({...input,premiumRate:101}))});
test("zero rates and rounding never exceed the declared budget",()=>{const r=purchaseCost({...input,premiumRate:0,taxRate:0,shipping:0,budget:19.99});assert.equal(r.maxPrice,19.99);assert.equal(r.total,100)});
