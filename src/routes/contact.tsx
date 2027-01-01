import {SupplyNote} from "@/components/tpc/corporate";
import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { InquiryForm } from "@/components/tpc/inquiry-form";
import { useLanguage } from "@/components/tpc/language";
import { metadata } from "@/lib/tpc.queries";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: metadata(
      "Contact TPC",
      "Contact the T.P.C Power Solutions technical team in Nepal about equipment and services.",
    ),
  }),
  component: Contact,
});

function Contact() {
  const { t } = useLanguage();

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader
        kicker={t("navContact")}
        title={t("homeContact")}
        body={t("contactBody")}
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <InquiryForm kind="contact" />
        <div className="panel flex flex-col gap-3 p-5">
          <h2 className="font-display text-title-md text-ink">{t("brand")}</h2>
          <p className="text-body-md text-ink-muted">{t("corporateSupport")}</p>
          <a href="tel:9855052410" className="text-title-lg text-navy">9855052410</a>
          <a href="mailto:info.tpc.np@gmail.com" className="break-all text-body-lg text-navy">info.tpc.np@gmail.com</a>
          <p className="text-body-md text-ink-soft">{t("brandNote")}</p>
          <Link
            to="/quote"
            className="mt-auto inline-flex w-fit items-center gap-2 rounded bg-navy px-4 py-2 font-display text-label-md text-on-navy transition-colors duration-100 hover:bg-navy-hover"
          >
            <span className="material-symbols-outlined text-[18px]">request_quote</span>
            {t("navQuote")}
          </Link>
        </div>
      </div>
      <SupplyNote/>
    </WorkspaceShell>
  );
}
