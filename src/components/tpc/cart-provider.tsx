import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {toast} from 'sonner';
import {CART_ID_STORAGE_KEY,COMPARE_STORAGE_KEY,isUuid,readJson,sanitizeIds,writeJson,type CartItem} from '@/lib/tpc.cart';
import {getCart,saveCart} from '@/lib/tpc.functions';
import {useLanguage} from './language';
type CartValue={items:CartItem[];cartId:string;count:number;hydrated:boolean;syncing:boolean;add:(id:string,qty?:number)=>void;setQuantity:(id:string,qty:number)=>void;remove:(id:string)=>void;clear:()=>void;compareIds:string[];toggleCompare:(id:string)=>void;clearCompare:()=>void};
const CartContext=createContext<CartValue|null>(null);
export function CartProvider({children}:{children:ReactNode}){
 const [items,setItems]=useState<CartItem[]>([]),[cartId,setCartId]=useState(''),[compareIds,setCompareIds]=useState<string[]>([]),[hydrated,setHydrated]=useState(false);
 const [syncing,setSyncing]=useState(false);const persist=useServerFn(saveCart);const {t}=useLanguage();const pending=useRef(Promise.resolve());const dirty=useRef(false);
 useEffect(()=>{let live=true;async function restore(){let stored:string|null=null;try{stored=window.localStorage.getItem(CART_ID_STORAGE_KEY);}catch{}const id=isUuid(stored)?stored:crypto.randomUUID();try{window.localStorage.setItem(CART_ID_STORAGE_KEY,id);}catch{}setCartId(id);setCompareIds(sanitizeIds(readJson(COMPARE_STORAGE_KEY,[])).slice(0,4));try{const lines=await getCart({data:{id}});if(live){setItems(lines.map(line=>({product_id:line.product.id,quantity:line.quantity})));setHydrated(true);}}catch{if(live){setHydrated(true);toast(t('errorTitle'));}}}void restore();return ()=>{live=false;};},[]);
 useEffect(()=>{if(hydrated&&dirty.current){dirty.current=false;setSyncing(true);pending.current=pending.current.then(async()=>{await persist({data:{id:cartId,items}});}).catch(()=>{toast(t('errorTitle'));}).finally(()=>setSyncing(false));}},[items,cartId,hydrated,persist,t]);
 useEffect(()=>{if(hydrated)writeJson(COMPARE_STORAGE_KEY,compareIds);},[compareIds,hydrated]);
 const add=useCallback((id:string,qty=1)=>{dirty.current=true;setItems(old=>{const found=old.find(i=>i.product_id===id);return found?old.map(i=>i.product_id===id?{...i,quantity:Math.min(100,i.quantity+qty)}:i):[...old,{product_id:id,quantity:Math.max(1,Math.min(100,Math.trunc(qty)))}];});},[]);
 const setQuantity=useCallback((id:string,qty:number)=>{dirty.current=true;setItems(old=>qty<1?old.filter(i=>i.product_id!==id):old.map(i=>i.product_id===id?{...i,quantity:Math.min(100,Math.max(1,Math.trunc(qty)))}:i));},[]);
 const remove=useCallback((id:string)=>{dirty.current=true;setItems(old=>old.filter(i=>i.product_id!==id));},[]);
 const clear=useCallback(()=>{dirty.current=false;setItems([]);const id=crypto.randomUUID();setCartId(id);try{window.localStorage.setItem(CART_ID_STORAGE_KEY,id);}catch{}},[]);
 const toggleCompare=useCallback((id:string)=>setCompareIds(old=>old.includes(id)?old.filter(i=>i!==id):old.length<4?[...old,id]:old),[]);
 const clearCompare=useCallback(()=>setCompareIds([]),[]);
 const value=useMemo(()=>({items,cartId,syncing,count:items.reduce((sum,i)=>sum+i.quantity,0),hydrated,add,setQuantity,remove,clear,compareIds,toggleCompare,clearCompare}),[items,cartId,hydrated,syncing,add,setQuantity,remove,clear,compareIds,toggleCompare,clearCompare]);
 return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart(){const value=useContext(CartContext);if(!value)throw new Error('Cart provider missing');return value;}
