import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import {createFileRoute,Link} from '@tanstack/react-router';
import {useSuspenseQuery,queryOptions} from '@tanstack/react-query';
import {dashboardCounts} from '@/lib/tpc.admin.functions';
import {PageHeader,Panel} from '@/components/tpc/chrome';
import {useLanguage} from '@/components/tpc/language';
import {metadata} from '@/lib/tpc.queries';
const options=queryOptions({queryKey:['admin','counts'],queryFn:()=>dashboardCounts()});
export const Route=createFileRoute('/_authenticated/admin/')({head:()=>({meta:metadata('Staff dashboard','Manage TPC equipment, content and customer requests.')}),errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader:({context})=>context.queryClient.ensureQueryData(options),component:Dashboard});
function Dashboard(){const {t}=useLanguage();const {data}=useSuspenseQuery(options);return <><PageHeader title={t('adminDashboard')}/><div className="grid gap-4 sm:grid-cols-3">{[['adminCatalog',data.products],['adminOrders',data.orders],['adminInquiries',data.inquiries]].map(([label,count])=><Panel key={String(label)}><p className="text-label-md text-ink-muted">{t(label as 'adminCatalog'|'adminOrders'|'adminInquiries')}</p><p className="mt-3 font-display text-headline-lg text-navy">{count}</p></Panel>)}</div><Panel><p>{t('sampleNotice')}</p><Link to="/admin/account" className="mt-4 inline-block tpc-secondary">{t('adminAccount')}</Link></Panel></>;}
