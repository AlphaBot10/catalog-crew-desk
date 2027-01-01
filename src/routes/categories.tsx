import {SupplyNote} from "@/components/tpc/corporate";
import servoPhoto from "@/assets/tpc-servo.asset.json";
import upsPhoto from "@/assets/tpc-ups.asset.json";
import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { PageHeader, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useLanguage } from "@/components/tpc/language";
import { metadata, siteOptions } from "@/lib/tpc.queries";
import { localized, type Category } from "@/lib/tpc.types";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: metadata(
      "Product Categories",
      "Servo stabilizers, UPS systems, variable frequency drives, inverters, batteries and solar products from T.P.C Power Solutions.",
    ),
  }),
  errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader: ({ context }) => context.queryClient.ensureQueryData(siteOptions),
  component: Categories,
});

function Categories() {
  const { data } = useSuspenseQuery(siteOptions);
  const { lang, t } = useLanguage();
  const categories = (data.categories ?? []) as Category[];

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader kicker={t("navCategories")} title={t("navCategories")} body={t("catalogIntro")} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category, index) => (
          <Link
            key={category.id}
            to="/find" search={{category:category.slug}}
            className="panel group flex flex-col overflow-hidden transition-colors duration-100 hover:bg-panel-low"
          >
            <div className="aspect-[16/9] w-full border-b border-hairline bg-panel-low">
              {category.image_url ? (
                <img
                  src={category.slug === "ups-systems" ? upsPhoto.url : category.slug === "servo-stabilizers" ? servoPhoto.url : category.image_url}
                  alt={localized(lang, category.name, category.name_ne)}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"} width={800} height={600}
                  className="h-full w-full object-contain p-6"
                />
              ) : null}
            </div>
            <div className="flex flex-1 flex-col gap-1 p-4">
              <h2 className="font-display text-title-md text-ink">
                {localized(lang, category.name, category.name_ne)}
              </h2>
              <p className="text-body-md text-ink-muted">
                {localized(lang, category.description, category.description_ne)}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 font-display text-label-md text-signal-ink">
                {t("browseCategory")}
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </span>
            </div>
          </Link>
        ))}
      </div>
      <SupplyNote/>
    </WorkspaceShell>
  );
}
