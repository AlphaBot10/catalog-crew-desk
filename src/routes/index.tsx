import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useLanguage } from "@/components/tpc/language";
import { siteOptions } from "@/lib/tpc.queries";
import { localized, type Category, type Service, type SiteContent } from "@/lib/tpc.types";
import { metadata } from "@/lib/tpc.queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: metadata(
      "Power Hub",
      "Search T.P.C Power Solutions equipment capacities, compare specifications and request a quotation in English or Nepali.",
    ),
  }),
  errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader: ({ context }) => context.queryClient.ensureQueryData(siteOptions),
  component: Overview,
});

function Overview() {
  const { data } = useSuspenseQuery(siteOptions);
  const { lang, t } = useLanguage();
  const categories = (data.categories ?? []) as Category[];
  const services = (data.services ?? []) as Service[];
  const about = data.about as SiteContent | null;

  return (
    <WorkspaceShell nav={siteNav}>
      <section className="overflow-hidden rounded-md border border-navy-hover bg-navy text-on-navy">
        <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:p-10">
          <div>
            <p className="font-display text-label-md text-signal">{t("homeKicker")}</p>
            <h1 className="mt-3 max-w-2xl font-display text-[32px] leading-10 font-bold tracking-tight lg:text-[36px] lg:leading-11">
              {t("homeTitle")}
            </h1>
            <p className="mt-4 max-w-xl text-body-lg text-navy-subtle">{t("homeBody")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/find"
                className="inline-flex items-center gap-2 rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover"
              >
                <span className="material-symbols-outlined text-[20px]">manage_search</span>
                {t("navFind")}
              </Link>
              <Link
                to="/quote"
                className="inline-flex items-center gap-2 rounded border border-navy-hover bg-navy-hover px-5 py-2.5 font-display text-label-lg text-on-navy transition-colors duration-100 hover:bg-navy"
              >
                <span className="material-symbols-outlined text-[20px]">request_quote</span>
                {t("navQuote")}
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded border border-navy-hover bg-navy-hover">
            {[
              { label: t("navCategories"), value: String(categories.length), icon: "category" },
              { label: t("navServices"), value: String(services.length), icon: "engineering" },
              { label: t("navCompare"), value: "4", icon: "compare_arrows" },
              { label: t("language"), value: "EN / नेपाली", icon: "translate" },
            ].map((item) => (
              <div key={item.label} className="bg-navy p-4">
                <span className="material-symbols-outlined text-[20px] text-navy-subtle">
                  {item.icon}
                </span>
                <dd className="mt-2 font-display text-title-lg tabular-nums">{item.value}</dd>
                <dt className="font-display text-label-sm text-navy-subtle">{item.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <PageHeader
          kicker={t("homeCategories")}
          title={t("navCategories")}
          action={
            <Link
              to="/categories"
              className="inline-flex items-center gap-1 font-display text-label-md text-navy underline-offset-4 hover:underline"
            >
              {t("browseCategory")}
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category,index) => (
            <Link
              key={category.id}
              to="/find" search={{category:category.slug}}
              className="panel group flex flex-col overflow-hidden transition-colors duration-100 hover:bg-panel-low"
            >
              <div className="aspect-[16/9] w-full border-b border-hairline bg-panel-low">
                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt={localized(lang, category.name, category.name_ne)}
                    loading={index===0?"eager":"lazy"} fetchPriority={index===0?"high":"auto"} width={800} height={450}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="flex flex-1 flex-col gap-1 p-4">
                <h3 className="font-display text-title-md text-ink">
                  {localized(lang, category.name, category.name_ne)}
                </h3>
                <p className="text-body-md text-ink-muted">
                  {localized(lang, category.description, category.description_ne)}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 font-display text-label-md text-signal-ink">
                  {t("browseCategory")}
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-0.5">
                    arrow_forward
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <PageHeader kicker={t("homeServices")} title={t("navServices")} />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <Panel key={service.id} className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-signal">bolt</span>
                <h3 className="font-display text-title-md text-ink">
                  {localized(lang, service.name, service.name_ne)}
                </h3>
              </div>
              <p className="text-body-md text-ink-muted">
                {localized(lang, service.description, service.description_ne)}
              </p>
              <Link
                to="/quote" search={{service:service.slug}}
                className="mt-auto inline-flex items-center gap-1 pt-2 font-display text-label-md text-navy underline-offset-4 hover:underline"
              >
                {t("requestService")}
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </Panel>
          ))}
        </div>
      </section>

      {about ? (
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <Panel className="flex flex-col justify-center gap-2 bg-navy text-on-navy">
            <p className="font-display text-label-md text-signal">{t("homeAbout")}</p>
            <h2 className="font-display text-headline-lg">
              {localized(lang, about.title, about.title_ne)}
            </h2>
          </Panel>
          <Panel className="flex flex-col justify-center">
            <p className="text-body-lg text-ink-soft">
              {localized(lang, about.body, about.body_ne)}
            </p>
            <Link
              to="/contact"
              className="mt-4 inline-flex w-fit items-center gap-2 rounded bg-signal px-4 py-2 font-display text-label-md text-on-red transition-colors duration-100 hover:bg-signal-hover"
            >
              <span className="material-symbols-outlined text-[18px]">call</span>
              {t("homeContact")}
            </Link>
          </Panel>
        </section>
      ) : null}
    </WorkspaceShell>
  );
}
