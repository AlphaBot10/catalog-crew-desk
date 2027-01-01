import {QuoteProcess,SupplyNote} from "@/components/tpc/corporate";
import {useQuery} from "@tanstack/react-query";
import {useCart} from "@/components/tpc/cart-provider";
import {productsByIdsOptions} from "@/lib/tpc.queries";
import {localized} from "@/lib/tpc.types";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { InquiryForm } from "@/components/tpc/inquiry-form";
import { useLanguage } from "@/components/tpc/language";
import { metadata } from "@/lib/tpc.queries";

type QuoteSearch = { cart?:boolean; service?: string|undefined;subject?:string|undefined };

export const Route = createFileRoute("/quote")({
  head: () => ({
    meta: metadata(
      "Request a Quote",
      "Request a quotation for T.P.C Power Solutions equipment or technical services.",
    ),
  }),
  validateSearch: (search: Record<string, unknown>): QuoteSearch => ({
    cart:search["cart"]===true,
    subject: typeof search["subject"]==="string"?search["subject"].slice(0,200):undefined,
    service: typeof search['service'] === "string" ? search['service'].slice(0, 100) : undefined,
  }),
  component: Quote,
});

function Quote() {
  const { service,subject,cart } = Route.useSearch();
  const {lang,t}=useLanguage();
  const {items}=useCart();const {data:products}=useQuery(productsByIdsOptions(cart?items.map(i=>i.product_id):[]));
  const cartMessage=cart?items.map(i=>{const p=products?.find(p=>p.id===i.product_id);return p?`${localized(lang,p.name,p.name_ne)} × ${i.quantity} (${p.slug})`:"";}).filter(Boolean).join("\n"):"";

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader
        kicker={t("navQuote")}
        title={t("navQuote")}
        body={t("quoteIntro")}
      />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"><InquiryForm key={cartMessage||subject||service||"quote"} kind="quote" defaultMessage={cartMessage} defaultSubject={subject || (service ? `${t("fService")}: ${service}` : "")} /><QuoteProcess/></div>
      <SupplyNote/>
    </WorkspaceShell>
  );
}
