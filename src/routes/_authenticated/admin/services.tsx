import {createFileRoute} from '@tanstack/react-router';
import {AdminResource,resourceOptions} from '@/components/tpc/admin-resource';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/services')({head:()=>({meta:metadata('Manage services','Manage bilingual TPC services.')}),loader:({context})=>context.queryClient.ensureQueryData(resourceOptions('services')),component:Page});
function Page(){return <AdminResource kind="services"/>;}
