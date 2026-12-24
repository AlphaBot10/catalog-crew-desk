import {z} from 'zod';
import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import {createFileRoute} from '@tanstack/react-router';
import {AdminRequests,requestsOptions} from '@/components/tpc/admin-requests';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/orders')({head:()=>({meta:metadata('Manage orders','Review TPC customer orders.')}),errorComponent:LoadFailure,notFoundComponent:MissingPage,
  validateSearch:z.object({page:z.number().default(1).catch(1),q:z.string().default("").catch("")}),loaderDeps:({search})=>search,loader:({context,deps})=>context.queryClient.ensureQueryData(requestsOptions('orders',deps.page)),component:Page});
function Page(){return <AdminRequests kind="orders"/>;}
