import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { EmptyState, PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useCart } from "@/components/tpc/cart-provider";
import { useLanguage } from "@/components/tpc/language";
import { metadata, productsByIdsOptions } from "@/lib/tpc.queries";
import { formatPrice, localized, type Product } from "@/lib/tpc.types";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: metadata("Cart", "Review the equipment in your T.P.C Power Solutions cart."),
  }),
  component: Cart,
});

function Cart() {
  const { items, setQuantity, remove, count,syncing } = useCart();
  const { lang, t } = useLanguage();
  const query = useQuery(productsByIdsOptions(items.map((i) => i.product_id)));
  const products = (query.data ?? []) as Product[];

  const lines = items.flatMap((item) => {
    const product = products.find((p) => p.id === item.product_id);
    return product ? [{ product, quantity: item.quantity }] : [];
  });

  const total = lines.reduce(
    (sum, line) => sum + (line.product.price ?? 0) * line.quantity,
    0,
  );

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader kicker={t("navCart")} title={t("navCart")} body={`${count} ${t("results")}`} />

      <p role="status" className="text-body-sm text-ink-soft">{t(syncing?"saving":"cartSaved")}</p>
      {query.isPending ? <p>{t("loading")}</p> : query.isError ? <p>{t("errorTitle")}</p> : lines.length === 0 ? (
        <div className="flex flex-col gap-4">
          <EmptyState message={t("emptyCart")} />
          <Link
            to="/find"
            className="w-fit rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover"
          >
            {t("continueShopping")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Panel className="flex flex-col gap-4 p-0">
            {lines.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-4 sm:flex border-b border-hairline p-4 last:border-b-0"
              >
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded border border-hairline bg-panel-low">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={localized(lang, product.name, product.name_ne)}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-title-md text-ink">
                    {localized(lang, product.name, product.name_ne)}
                  </h2>
                  <p className="text-body-sm text-ink-muted tabular-nums">
                    {formatPrice(product.price, lang)}
                  </p>
                </div>
                <label className="flex items-center gap-2">
                  <span className="sr-only">{t("quantity")}</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(product.id, Number(event.target.value) || 1)
                    }
                    className="w-20 rounded border border-hairline bg-panel px-2 py-1 text-body-md text-ink tabular-nums focus:border-navy focus:outline-none"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => remove(product.id)}
                  className="rounded border border-hairline px-3 py-1.5 font-display text-label-sm text-signal-ink hover:bg-signal-subtle"
                >
                  {t("removeFromCart")}
                </button>
              </div>
            ))}
          </Panel>

          <Panel className="flex h-fit flex-col gap-3">
            <h2 className="font-display text-title-md text-ink">{t("subtotal")}</h2>
            <p className="font-display text-headline-md text-navy tabular-nums">
              {formatPrice(total, lang)}
            </p>
            <Link
              to="/checkout"
              className="rounded bg-signal px-4 py-2.5 text-center font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover"
            >
              {t("checkout")}
            </Link>
            <Link to="/quote" search={{cart:true}} className="tpc-secondary text-center">{t("quoteCart")}</Link>
            <Link
              to="/find"
              className="rounded border border-hairline bg-panel px-4 py-2 text-center font-display text-label-md text-navy hover:bg-panel-low"
            >
              {t("continueShopping")}
            </Link>
          </Panel>
        </div>
      )}
    </WorkspaceShell>
  );
}
