import {z} from 'zod';
export const inquirySchema=z.object({submission_id:z.uuid().optional(),name:z.string().trim().min(2).max(100),email:z.email().max(254),phone:z.string().trim().max(30),message:z.string().trim().min(10).max(3000),kind:z.enum(['contact','quote','service']),subject:z.string().max(200),language:z.enum(['en','ne']),trap:z.string().max(200)});
export const cartSchema=z.object({id:z.uuid(),items:z.array(z.object({product_id:z.uuid(),quantity:z.number().int().min(1).max(100)})).max(50).refine(items=>new Set(items.map(i=>i.product_id)).size===items.length,"Duplicate equipment is not allowed")});
export const orderSchema=z.object({cart_id:z.uuid(),name:z.string().trim().min(2).max(100),email:z.email().max(254),phone:z.string().trim().min(7).max(30),address:z.string().trim().min(10).max(500)});
export function canBuy(p:{published:boolean;price:number|null;stock:number},qty=1){return p.published && p.price!==null && p.price>0 && p.stock>=qty && Number.isInteger(qty) && qty>0;}
export function permitted(role:string,permissions:string[],active:boolean,area:string){return active&&(role==='super_admin'||(area!=='staff'&&permissions.includes(area)));}

export function catalogPage(requested:number|undefined,count:number){return Math.min(Math.max(1,Math.floor(Number.isFinite(requested)?requested!:1)),Math.max(1,Math.ceil(count/12)));}
