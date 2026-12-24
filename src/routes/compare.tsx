import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { EmptyState, PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useCart } from "@/components/tpc/cart-provider";
import { useLanguage } from "@/components/tpc/language";
import { metadata, productsByIdsOptions } from "@/lib/tpc.queries";
import { formatPrice, localized, type Product } from "@/lib/tpc.types";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: metadata(
      "Compare Products",
      "Compare T.P.C Power Solutions equipment specifications side by side.",
    ),
  }),
  component: Compare,
});

function Compare() {
  const { compareIds, clearCompare } = useCart();
  const { lang, t } = useLanguage();
  const query = useSuspenseQuery(productsByIdsOptions(compareIds));
  const products = (query.data ?? []) as Product[];

  const specKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys((lang==="ne"?p.specifications_ne:p.specifications) ?? {}))),
  );

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader
        kicker={t("navCompare")}
        title={t("navCompare")}
        action={
          products.length ? (
            <button
              type="button"
              onClick={clearCompare}
              className="rounded border border-hairline bg-panel px-3 py-2 font-display text-label-md text-navy hover:bg-panel-low"
            >
              {t("clearCompare")}
            </button>
          ) : null
        }
      />

      {products.length === 0 ? (
        <EmptyState message={t("noCompare")} />
      ) : (
        <Panel className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] border-collapse text-body-md">
            <thead>
              <tr className="bg-navy text-on-navy">
                <th className="p-3 text-left font-display text-label-md">{t("specifications")}</th>
                {products.map((product) => (
                  <th key={product.id} className="p-3 text-left font-display text-label-md">
                    {localized(lang, product.name, product.name_ne)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-hairline">
                <th className="p-3 text-left font-display text-label-md text-ink-soft">
                  {t("price")}
                </th>
                {products.map((product) => (
                  <td key={product.id} className="p-3 tabular-nums text-ink">
                    {formatPrice(product.price, lang)}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-hairline">
                <th className="p-3 text-left font-display text-label-md text-ink-soft">
                  {t("stock")}
                </th>
                {products.map((product) => (
                  <td key={product.id} className="p-3 tabular-nums text-ink">
                    {product.stock > 0 ? t("inStock") : t("outOfStock")}
                  </td>
                ))}
              </tr>
              {specKeys.map((key) => (
                <tr key={key} className="border-b border-hairline">
                  <th className="p-3 text-left font-display text-label-md text-ink-soft">{key}</th>
                  {products.map((product) => (
                    <td key={product.id} className="p-3 tabular-nums text-ink">
                      {lang === "ne"
                        ? (product.specifications_ne?.[key] ?? product.specifications?.[key] ?? "—")
                        : (product.specifications?.[key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th className="p-3" />
                {products.map((product) => (
                  <td key={product.id} className="p-3">
                    <Link
                      to="/products/$slug"
                      params={{ slug: product.slug }}
                      className="inline-flex items-center gap-1 font-display text-label-md text-navy underline-offset-4 hover:underline"
                    >
                      {t("viewDetails")}
                      <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Panel>
      )}
    </WorkspaceShell>
  );
}
