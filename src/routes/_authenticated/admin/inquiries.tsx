import {createFileRoute} from '@tanstack/react-router';
import {AdminRequests,requestsOptions} from '@/components/tpc/admin-requests';
import {metadata} from '@/lib/tpc.queries';
export const Route=createFileRoute('/_authenticated/admin/inquiries')({head:()=>({meta:metadata('Manage inquiries','Review TPC customer inquiries.')}),loader:({context})=>context.queryClient.ensureQueryData(requestsOptions('inquiries')),component:Page});
function Page(){return <AdminRequests kind="inquiries"/>;}
