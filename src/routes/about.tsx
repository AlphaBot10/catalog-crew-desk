import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import { createFileRoute, Link } from "@tanstack/react-router";
import {CorporateCapabilities} from "@/components/tpc/corporate";

import { PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useLanguage } from "@/components/tpc/language";
import { metadata, siteOptions } from "@/lib/tpc.queries";


export const Route = createFileRoute("/about")({
  head: () => ({
    meta: metadata(
      "Company Profile",
      "T.P.C Power Solutions: power equipment supply, customized sourcing and technical solutions for residential, commercial and industrial customers across Nepal, by agreed arrangements.",
    ),
  }),
  errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader: ({ context }) => context.queryClient.ensureQueryData(siteOptions),
  component: About,
});

function About() {
  const { t } = useLanguage();
  return <WorkspaceShell nav={siteNav}>
    <PageHeader kicker={t("companyProfile")} title={t("brand")} body={t("brandTag")} />
    <section className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div><p className="corporate-kicker">{t("homeAbout")}</p><h2 className="mt-4 font-display text-[32px] font-semibold leading-tight text-navy">{t("companyApproach")}</h2><p className="mt-6 text-body-lg leading-8 text-ink-soft">{t("companyIntro")}</p><p className="mt-4 text-body-lg leading-8 text-ink-soft">{t("corporateSupport")}</p></div>
      <Panel className="border-t-2 border-t-signal"><h2 className="font-display text-title-lg font-semibold text-navy">{t("navContact")}</h2><p className="mt-4 text-body-md leading-6 text-ink-soft">{t("brandNote")}</p><a href="tel:9855052410" className="mt-5 block text-title-lg text-navy">9855052410</a><a href="mailto:info.tpc.np@gmail.com" className="mt-3 block break-all text-body-md text-navy">info.tpc.np@gmail.com</a><Link to="/quote" className="tpc-primary mt-6 inline-flex">{t("discussRequirements")} →</Link></Panel>
    </section>
    <CorporateCapabilities/>
  </WorkspaceShell>;
}
