import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import {createFileRoute,Outlet} from '@tanstack/react-router';
import {queryOptions,useSuspenseQuery} from '@tanstack/react-query';
import {getStaffContext} from '@/lib/tpc.admin.functions';
import {WorkspaceShell,adminNav} from '@/components/tpc/chrome';
export const staffOptions=queryOptions({queryKey:['admin','identity'],queryFn:()=>getStaffContext()});
export const Route=createFileRoute('/_authenticated/admin')({errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader:({context})=>context.queryClient.ensureQueryData(staffOptions),component:AdminLayout});
function AdminLayout(){const {data}=useSuspenseQuery(staffOptions);const nav=adminNav.filter(item=>{if(item.to==='/admin/staff')return data.role==='super_admin';const area=item.to.split('/')[2];const permission=area==='categories'?'catalog':area==='services'?'content':area;return item.to==='/admin'||permission==='account'||data.role==='super_admin'||data.permissions.includes(permission??'');});return <WorkspaceShell nav={nav} admin><div className="flex items-center justify-between border-b border-hairline pb-3 text-body-sm text-ink-soft"><span>{data.displayName||data.name||data.email}</span><span>{data.role==='super_admin'?'Super Admin':data.role==='admin'?'Admin':'Staff'}</span></div><Outlet/></WorkspaceShell>;}
