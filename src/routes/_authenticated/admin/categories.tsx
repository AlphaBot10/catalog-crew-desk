import {z} from 'zod';
import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import {createFileRoute} from '@tanstack/react-router';
import {AdminResource,resourceOptions} from '@/components/tpc/admin-resource';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/categories')({head:()=>({meta:metadata('Manage categories','Manage bilingual TPC categories.')}),errorComponent:LoadFailure,notFoundComponent:MissingPage,
  validateSearch:z.object({page:z.number().default(1).catch(1),q:z.string().default("").catch("")}),loaderDeps:({search})=>search,loader:({context,deps})=>context.queryClient.ensureQueryData(resourceOptions('categories',deps.page,deps.q)),component:Page});
function Page(){return <AdminResource kind="categories"/>;}
