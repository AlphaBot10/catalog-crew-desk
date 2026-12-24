import {z} from 'zod';
import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import {createFileRoute} from '@tanstack/react-router';
import {AdminResource,resourceOptions} from '@/components/tpc/admin-resource';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/services')({head:()=>({meta:metadata('Manage services','Manage bilingual TPC services.')}),errorComponent:LoadFailure,notFoundComponent:MissingPage,
  validateSearch:z.object({page:z.number().default(1).catch(1),q:z.string().default("").catch("")}),loaderDeps:({search})=>search,loader:({context,deps})=>context.queryClient.ensureQueryData(resourceOptions('services',deps.page,deps.q)),component:Page});
function Page(){return <AdminResource kind="services"/>;}
