import {queryOptions} from '@tanstack/react-query';
import {getSite,getCatalog,getProduct} from './tpc.functions';
export const siteOptions=queryOptions({queryKey:['site'],queryFn:()=>getSite(),staleTime:60000});
export const catalogOptions=(data:{q?:string;category?:string;page?:number;sort?:string;stock?:boolean})=>queryOptions({queryKey:['catalog',data],queryFn:()=>getCatalog({data})});
export const productOptions=(slug:string)=>queryOptions({queryKey:['product',slug],queryFn:()=>getProduct({data:{slug}})});
export function metadata(title:string,description:string){return {meta:[{title:`${title} | T.P.C Power Solutions`},{name:'description',content:description},{property:'og:title',content:`${title} | T.P.C Power Solutions`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]};}
