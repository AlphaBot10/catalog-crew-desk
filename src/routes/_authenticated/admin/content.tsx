import {createFileRoute} from '@tanstack/react-router';
import {AdminResource,resourceOptions} from '@/components/tpc/admin-resource';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/content')({head:()=>({meta:metadata('Manage content','Manage bilingual TPC content.')}),loader:({context})=>context.queryClient.ensureQueryData(resourceOptions('content')),component:Page});
function Page(){return <AdminResource kind="content"/>;}
