import {SupplyNote} from "@/components/tpc/corporate";
import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useLanguage } from "@/components/tpc/language";
import { metadata, siteOptions } from "@/lib/tpc.queries";
import { localized, type Service } from "@/lib/tpc.types";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: metadata(
      "Technical Services",
      "Installation, repair, maintenance, site survey and consultation services from T.P.C Power Solutions.",
    ),
  }),
  errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader: ({ context }) => context.queryClient.ensureQueryData(siteOptions),
  component: Services,
});

function Services() {
  const { data } = useSuspenseQuery(siteOptions);
  const { lang, t } = useLanguage();
  const services = (data.services ?? []) as Service[];

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader kicker={t("navServices")} title={t("navServices")} body={t("serviceIntro")} />

      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => (
          <Panel key={service.id} className="flex flex-col gap-4 border-t-2 border-t-navy">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded bg-navy-subtle text-navy">
                <span className="material-symbols-outlined text-[20px]">engineering</span>
              </span>
              <h2 className="font-display text-title-md text-ink">
                {localized(lang, service.name, service.name_ne)}
              </h2>
            </div>
            <p className="text-body-md text-ink-muted">
              {localized(lang, service.description, service.description_ne)}
            </p>
            <Link
              to="/quote" search={{service:service.slug}}
              className="mt-auto inline-flex w-fit items-center gap-1 rounded border border-hairline bg-panel px-3 py-2 font-display text-label-md text-navy transition-colors duration-100 hover:bg-panel-low"
            >
              {t("requestService")}
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </Panel>
        ))}
      </div>
      <SupplyNote/>
    </WorkspaceShell>
  );
}
