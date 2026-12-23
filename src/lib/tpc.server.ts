import { createClient } from '@supabase/supabase-js';
import { getRequestHeader } from '@tanstack/react-start/server';
import type { Database } from '@/integrations/supabase/types';
export function db(privileged=false, token?: string) {
 const key=privileged ? process.env['SUPABASE_SERVICE_ROLE_KEY']! : (process.env['SUPABASE_PUBLISHABLE_KEY'] || process.env['SUPABASE_ANON_KEY'])!;
 return createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_') && h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');if(token)h.set('Authorization',`Bearer ${token}`);h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
}
export async function requirePermission(area:string) {
 const token=getRequestHeader('Authorization')?.replace(/^Bearer /,''); if(!token)throw new Error('Please sign in.');
 const client=db(false,token);const {data:{user},error}=await client.auth.getUser(token);if(error||!user)throw new Error('Please sign in.');
 const {data:roles}=await client.from('user_roles').select('role,permissions').eq('user_id',user.id).single();
 const {data:profile}=await client.from('profiles').select('active').eq('id',user.id).single();
 if(!profile?.active || !roles || (roles.role!=='super_admin' && (area!=='account'&&(area==='staff'||!roles.permissions.includes(area)))))throw new Error('You do not have permission.');
 return {user,client};
}
