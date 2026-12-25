import {describe,it,expect} from 'vitest';
import {canBuy,permitted,cartSchema,orderSchema,inquirySchema,catalogPage} from '@/lib/tpc.schemas';
describe('TPC purchasing rules',()=>{
 it('only permits published equipment with a real positive price and enough stock',()=>{expect(canBuy({published:true,price:18000,stock:2},2)).toBe(true);expect(canBuy({published:false,price:18000,stock:2})).toBe(false);expect(canBuy({published:true,price:null,stock:2})).toBe(false);expect(canBuy({published:true,price:0,stock:2})).toBe(false);expect(canBuy({published:true,price:18000,stock:1},2)).toBe(false);});
 it('requires positive whole quantities',()=>{expect(canBuy({published:true,price:10,stock:3},0)).toBe(false);expect(canBuy({published:true,price:10,stock:3},1.5)).toBe(false);});
 it('rejects quantities over the order limit',()=>{expect(cartSchema.safeParse({id:'00000000-0000-4000-8000-000000000001',items:[{product_id:'00000000-0000-4000-8000-000000000002',quantity:101}]}).success).toBe(false);});
 it('rejects duplicate cart lines that could bypass stock checks',()=>{const item={product_id:'00000000-0000-4000-8000-000000000002',quantity:1};expect(cartSchema.safeParse({id:'00000000-0000-4000-8000-000000000001',items:[item,item]}).success).toBe(false);});
 it('requires customer contact details and delivery address',()=>{expect(orderSchema.safeParse({cart_id:'00000000-0000-4000-8000-000000000001',name:'Test customer',email:'invalid',phone:'',address:''}).success).toBe(false);});
 it('rejects invalid inquiry email and short messages',()=>{expect(inquirySchema.safeParse({name:'Test',email:'invalid',phone:'',message:'short',kind:'quote',subject:'',language:'en',trap:''}).success).toBe(false);});
});
describe('TPC staff permissions',()=>{
 it('Super Admin can manage staff, but staff cannot grant themselves access',()=>{expect(permitted('super_admin',[],true,'staff')).toBe(true);expect(permitted('staff',['staff'],true,'staff')).toBe(false);});
 it('deactivated accounts cannot act even if they are Super Admin',()=>{expect(permitted('super_admin',['catalog'],false,'catalog')).toBe(false);});
 it('each staff member only accesses granted areas',()=>{expect(permitted('staff',['catalog'],true,'catalog')).toBe(true);expect(permitted('staff',['catalog'],true,'orders')).toBe(false);});
});

describe('TPC catalog pages',()=>{
 it('clamps missing, invalid and out-of-range pages to available pages',()=>{expect(catalogPage(undefined,12)).toBe(1);expect(catalogPage(-2,24)).toBe(1);expect(catalogPage(9,25)).toBe(3);expect(catalogPage(2,0)).toBe(1);expect(catalogPage(1.8,24)).toBe(1);});
});
