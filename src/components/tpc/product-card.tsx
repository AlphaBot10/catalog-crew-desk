import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { useCart } from "@/components/tpc/cart-provider";
import { useLanguage } from "@/components/tpc/language";
import { formatPrice, localized, type Product } from "@/lib/tpc.types";
import { cn } from "@/lib/utils";

export function ProductCard({ product,priority=false }: { product: Product;priority?:boolean }) {
  const { lang, t } = useLanguage();
  const { add, compareIds, toggleCompare,hydrated } = useCart();
  const inCompare = compareIds.includes(product.id);
  const buyable = product.published && product.price !== null && product.price > 0 && product.stock > 0;

  return (
    <article className="panel flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] w-full border-b border-hairline bg-panel-low">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={localized(lang, product.name, product.name_ne)}
            loading={priority?"eager":"lazy"}
            fetchPriority={priority?"high":"auto"} width={800} height={600}
            className="product-photograph h-full w-full object-contain"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-ink-muted">
            <span className="material-symbols-outlined text-[40px]">build</span>
          </div>
        )}
        <span
          className={cn(
            "absolute left-2 top-2 rounded px-2 py-1 font-display text-label-sm",
            buyable ? "bg-ok-subtle text-ok-ink" : "bg-warn-subtle text-warn-ink",
          )}
        >
          {buyable ? t("inStock") : t("outOfStock")}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="font-display text-title-md font-semibold text-navy">
          {localized(lang, product.name, product.name_ne)}
        </h3>
        <p className="line-clamp-2 text-body-md text-ink-muted">
          {localized(lang, product.description, product.description_ne)}
        </p>

        <dl className="grid grid-cols-1 gap-x-3 gap-y-1 border-t border-hairline pt-3 text-body-sm">
          {Object.entries(lang==="ne"?product.specifications_ne:product.specifications)
            .slice(0, 4)
            .map(([key, value]) => (
              <div key={key} className="flex justify-between gap-2">
                <dt className="text-ink-muted">{key}</dt>
                <dd className="text-ink tabular-nums">{value}</dd>
              </div>
            ))}
        </dl>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="font-display text-title-md text-navy tabular-nums">
            {formatPrice(product.price, lang)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                toggleCompare(product.id);
                toast(t("compareSelected"));
              }}
              disabled={!inCompare&&compareIds.length>=4}
              aria-pressed={inCompare}
              className={cn(
                "rounded border px-2.5 py-1.5 font-display text-label-sm transition-colors duration-100",
                inCompare
                  ? "border-navy bg-navy-subtle text-navy"
                  : "border-hairline bg-panel text-ink-soft hover:bg-panel-low",
              )}
            >
              {t("addToCompare")}
            </button>
            <button
              type="button"
              disabled={!buyable||!hydrated}
              onClick={() => {
                add(product.id);
                toast(t("addedToCart"));
              }}
              className="rounded bg-signal px-3 py-1.5 font-display text-label-sm text-on-red transition-colors duration-100 hover:bg-signal-hover disabled:cursor-not-allowed disabled:bg-panel-high disabled:text-ink-muted"
            >
              {t("addToCart")}
            </button>
          </div>
        </div>

        <Link
          to="/products/$slug"
          params={{ slug: product.slug }}
          className="inline-flex items-center gap-1 font-display text-label-md text-navy underline-offset-4 hover:underline"
        >
          {t("viewDetails")}
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </Link>
      </div>
    </article>
  );
}
