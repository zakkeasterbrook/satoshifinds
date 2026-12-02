export type PurchaseInput = { price:number; premiumRate:number; shipping:number; taxRate:number; other:number; budget:number; taxPremium:boolean; taxShipping:boolean };
export type PurchaseResult = { error:string } | { premium:number; taxable:number; tax:number; total:number; overhead:number; remaining:number; maxPrice:number|null; affordable:boolean };
export function purchaseCost(input:PurchaseInput):PurchaseResult;
