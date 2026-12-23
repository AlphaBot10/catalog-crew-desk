import {createFileRoute} from '@tanstack/react-router';
import {AdminRequests,requestsOptions} from '@/components/tpc/admin-requests';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/orders')({head:()=>({meta:metadata('Manage orders','Review TPC customer orders.')}),loader:({context})=>context.queryClient.ensureQueryData(requestsOptions('orders')),component:Page});
function Page(){return <AdminRequests kind="orders"/>;}
