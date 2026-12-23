import {queryOptions} from '@tanstack/react-query';
import {getSite,getCatalog,getProduct,getProductsByIds} from './tpc.functions';

export const siteOptions=queryOptions({queryKey:['site'],queryFn:()=>getSite(),staleTime:60000});

export const catalogOptions=(data:{q?:string|undefined;category?:string|undefined;page?:number|undefined;sort?:string|undefined;stock?:boolean|undefined})=>
  queryOptions({queryKey:['catalog',data],queryFn:()=>getCatalog({data}),staleTime:30000});

export const productOptions=(slug:string)=>
  queryOptions({queryKey:['product',slug],queryFn:()=>getProduct({data:{slug}}),staleTime:30000});

export const productsByIdsOptions=(ids:string[])=>
  queryOptions({
    queryKey:['products-by-ids',ids],
    queryFn:()=>(ids.length?getProductsByIds({data:{ids}}):Promise.resolve([])),
    staleTime:30000,
  });

export function metadata(title:string,description:string){
  return [
      {title:`${title} | T.P.C Power Solutions`},
      {name:'description',content:description},
      {property:'og:title',content:`${title} | T.P.C Power Solutions`},
      {property:'og:description',content:description},
      {property:'og:type',content:'website'},
      {name:'twitter:card',content:'summary_large_image'},
  ];
}
