import {SupplyNote} from "@/components/tpc/corporate";
import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { useSuspenseQuery } from "@tanstack/react-query";

import { EmptyState, ErrorState, PageHeader, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useLanguage } from "@/components/tpc/language";
import { catalogOptions, metadata, siteOptions } from "@/lib/tpc.queries";
import { ProductCard } from "@/components/tpc/product-card";
import { localized, type Category, type Product } from "@/lib/tpc.types";

export const Route = createFileRoute("/find")({
  head: () => ({
    meta: metadata(
      "Find Equipment",
      "Search the T.P.C Power Solutions equipment catalog by name, category, capacity and availability.",
    ),
  }),
  validateSearch: z.object({q:z.string().optional(),category:z.string().optional(),page:z.number().default(1).catch(1),sort:z.string().default("name").catch("name"),stock:z.boolean().default(false).catch(false)}),
  loaderDeps: ({search})=>search,
  errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader: async ({ context,deps }) => {await Promise.all([context.queryClient.ensureQueryData(siteOptions),context.queryClient.ensureQueryData(catalogOptions(deps))]);},
  component: Find,
});

const PAGE_SIZE = 12;

function Find() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { lang, t } = useLanguage();
  const { data: site } = useSuspenseQuery(siteOptions);
  const categories = (site.categories ?? []) as Category[];
  const catalog = useSuspenseQuery(catalogOptions(search));

  const products = (catalog.data?.products ?? []) as Product[];
  const count = catalog.data?.count ?? 0;
  const page=catalog.data.page;
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader
        kicker={t("navFind")}
        title={t("navFind")}
        body={t("catalogIntro")}
      />

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="panel flex h-fit flex-col gap-4 p-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-display text-label-md text-ink" htmlFor="category-filter">
              {t("category")}
            </label>
            <select
              id="category-filter"
              value={search['category'] ?? ""}
              onChange={(event) => {void navigate({to:"/find",search:{...search,category:event.target.value,page:1}});}}
              className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
            >
              <option value="">{t("allCategories")}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {localized(lang, category.name, category.name_ne)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-display text-label-md text-ink" htmlFor="sort-filter">
              {t("sortBy")}
            </label>
            <select
              id="sort-filter"
              value={search['sort']}
              onChange={(event) => {void navigate({to:"/find",search:{...search,sort:event.target.value,page:1}});}}
              className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
            >
              <option value="relevance">{t("sortRelevance")}</option>
              <option value="price_desc">{t("sortPriceDesc")}</option>
              <option value="name">{t("sortName")}</option>
              <option value="price">{t("sortPrice")}</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-body-md text-ink">
            <input
              type="checkbox"
              checked={search['stock']}
              onChange={(event) => {void navigate({to:"/find",search:{...search,stock:event.target.checked,page:1}});}}
              className="h-4 w-4 rounded border-hairline text-navy focus:ring-navy"
            />
            {t("inStockOnly")}
          </label>

          {search['q'] || search['category'] || search['stock'] || search['sort'] !== "name" ? (
            <Link
              to="/find"
              search={{page:1,sort:"name",stock:false}}
              className="rounded border border-hairline bg-panel px-3 py-2 text-center font-display text-label-md text-navy hover:bg-panel-low"
            >
              {t("clearFilters")}
            </Link>
          ) : null}
        </aside>

        <div className="flex flex-col gap-4">
          <form
            onSubmit={(event)=>{event.preventDefault();const form=new FormData(event.currentTarget);void navigate({to:"/find",search:{...search,q:String(form.get("q")??""),page:1}});}}
            className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]"
          >
            <input type="hidden" name="category" value={search['category'] ?? ""} />
            <input type="hidden" name="sort" value={search['sort']} />
            {search['stock'] ? <input type="hidden" name="stock" value="true" /> : null}
            <input
              name="q"
              type="search"
              aria-label={t("search")}
              defaultValue={search['q'] ?? ""}
              placeholder={t("searchPlaceholder")}
              className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink placeholder:text-ink-muted focus:border-navy focus:outline-none"
            />
            <button
              type="submit"
              className="rounded bg-navy px-4 py-2 font-display text-label-md text-on-navy hover:bg-navy-hover"
            >
              {t("search")}
            </button>
          </form>

          <p className="border-l-2 border-signal pl-3 text-body-sm text-ink-soft">{t("sampleNotice")}</p>
          {catalog.isError ? (
            <ErrorState message={t("errorTitle")} />
          ) : products.length === 0 ? (
            <EmptyState message={t("noResults")} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product,index) => (
                <ProductCard key={product.id} product={product} priority={index===0} />
              ))}
            </div>
          )}

          {pages > 1 ? (
            <nav className="flex items-center justify-between gap-2 border-t border-hairline pt-4">
              {page > 1 ? (
                <Link
                  to="/find"
                  search={{ ...search, page: page - 1 }}
                  className="rounded border border-hairline bg-panel px-3 py-1.5 font-display text-label-md text-navy hover:bg-panel-low"
                >
                  {t("previous")}
                </Link>
              ) : (
                <span />
              )}
              <span className="font-display text-label-md text-ink-muted tabular-nums">
                {page} / {pages}
              </span>
              {page < pages ? (
                <Link
                  to="/find"
                  search={{ ...search, page: page + 1 }}
                  className="rounded border border-hairline bg-panel px-3 py-1.5 font-display text-label-md text-navy hover:bg-panel-low"
                >
                  {t("next")}
                </Link>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </div>
      </div>
      <SupplyNote/>
    </WorkspaceShell>
  );
}
