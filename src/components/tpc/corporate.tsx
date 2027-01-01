import { Link } from "@tanstack/react-router";
import { useLanguage } from "./language";

export function CorporateCapabilities() {
  const { t } = useLanguage();
  const pillars = [
    ["01", "supplyTitle", "supplyBody", "/categories"],
    ["02", "sourcingTitle", "sourcingBody", "/quote"],
    ["03", "technicalTitle", "technicalBody", "/services"],
    ["04", "solutionsTitle", "solutionsBody", "/contact"],
  ] as const;
  return <section className="corporate-capabilities">
    <div className="mb-8 grid gap-4 lg:grid-cols-2">
      <div><p className="corporate-kicker">{t("capabilitiesKicker")}</p><h2 className="mt-3 font-display text-[30px] font-semibold leading-tight text-navy sm:text-[36px]">{t("capabilitiesTitle")}</h2></div>
      <p className="max-w-xl self-end text-body-lg leading-7 text-ink-soft">{t("companyIntro")}</p>
    </div>
    <div className="grid border-t border-hairline sm:grid-cols-2 lg:grid-cols-4">
      {pillars.map(([number, title, body, to]) => <article key={number} className="border-b border-hairline py-7 sm:pr-6">
        <span className="font-display text-label-md text-signal-ink">{number}</span>
        <h3 className="mt-5 font-display text-title-lg font-semibold text-navy">{t(title)}</h3>
        <p className="mt-3 text-body-md leading-6 text-ink-soft">{t(body)}</p>
        <Link to={to} className="mt-5 inline-flex font-display text-label-md text-navy underline underline-offset-4">{t("exploreCapability")} →</Link>
      </article>)}
    </div>
    <SupplyNote />
  </section>;
}

export function SupplyNote() {
  const { t } = useLanguage();
  return <aside className="corporate-supply-note">
    <div><p className="corporate-kicker">{t("nationwideTitle")}</p><p className="mt-2 max-w-3xl text-body-md leading-6 text-ink-soft">{t("nationwideBody")}</p></div>
    <Link to="/quote" className="shrink-0 font-display text-label-lg text-navy underline underline-offset-4">{t("discussRequirements")} →</Link>
  </aside>;
}

export function QuoteProcess() {
  const { t } = useLanguage();
  return <aside className="border-l-2 border-signal bg-panel-low p-6 lg:p-8">
    <p className="corporate-kicker">{t("quoteProcessTitle")}</p>
    {["quoteStepOne", "quoteStepTwo", "quoteStepThree"].map((key, index) => <div key={key} className="mt-6 grid grid-cols-[24px_minmax(0,1fr)] gap-3"><span className="font-display text-label-md text-signal-ink">0{index + 1}</span><p className="text-body-md leading-6 text-ink-soft">{t(key as "quoteStepOne" | "quoteStepTwo" | "quoteStepThree")}</p></div>)}
    <p className="mt-8 border-t border-hairline pt-5 text-body-sm leading-6 text-ink-soft">{t("confirmationNote")}</p>
  </aside>;
}