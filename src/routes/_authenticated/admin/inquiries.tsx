import {z} from 'zod';
import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import {createFileRoute} from '@tanstack/react-router';
import {AdminRequests,requestsOptions} from '@/components/tpc/admin-requests';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/inquiries')({head:()=>({meta:metadata('Manage inquiries','Review TPC customer inquiries.')}),errorComponent:LoadFailure,notFoundComponent:MissingPage,
  validateSearch:z.object({page:z.number().default(1).catch(1),q:z.string().default("").catch("")}),loaderDeps:({search})=>search,loader:({context,deps})=>context.queryClient.ensureQueryData(requestsOptions('inquiries',deps.page)),component:Page});
function Page(){return <AdminRequests kind="inquiries"/>;}
