import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { InquiryForm } from "@/components/tpc/inquiry-form";
import { useLanguage } from "@/components/tpc/language";
import { metadata } from "@/lib/tpc.queries";

type QuoteSearch = { service?: string|undefined;subject?:string|undefined };

export const Route = createFileRoute("/quote")({
  head: () => ({
    meta: metadata(
      "Request a Quote",
      "Request a quotation for T.P.C Power Solutions equipment or technical services.",
    ),
  }),
  validateSearch: (search: Record<string, unknown>): QuoteSearch => ({
    subject: typeof search["subject"]==="string"?search["subject"].slice(0,200):undefined,
    service: typeof search['service'] === "string" ? search['service'].slice(0, 100) : undefined,
  }),
  component: Quote,
});

function Quote() {
  const { service,subject } = Route.useSearch();
  const { t } = useLanguage();

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader
        kicker={t("navQuote")}
        title={t("navQuote")}
        body={service ? `${t("fService")}: ${service}` : t("quoteFor")}
      />
      <InquiryForm kind="quote" defaultSubject={subject || (service ? `${t("fService")}: ${service}` : "")} />
    </WorkspaceShell>
  );
}
