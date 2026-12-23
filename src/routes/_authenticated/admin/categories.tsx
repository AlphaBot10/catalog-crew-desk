import {createFileRoute} from '@tanstack/react-router';
import {AdminResource,resourceOptions} from '@/components/tpc/admin-resource';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/categories')({head:()=>({meta:metadata('Manage categories','Manage bilingual TPC categories.')}),loader:({context})=>context.queryClient.ensureQueryData(resourceOptions('categories')),component:Page});
function Page(){return <AdminResource kind="categories"/>;}
