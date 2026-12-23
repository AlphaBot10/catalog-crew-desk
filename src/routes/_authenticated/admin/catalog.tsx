import {createFileRoute} from '@tanstack/react-router';
import {AdminResource,resourceOptions} from '@/components/tpc/admin-resource';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/catalog')({head:()=>({meta:metadata('Manage catalog','Manage bilingual TPC catalog.')}),loader:({context})=>context.queryClient.ensureQueryData(resourceOptions('catalog')),component:Page});
function Page(){return <AdminResource kind="catalog"/>;}
