import {SupplyNote} from "@/components/tpc/corporate";
import {useState} from "react";
import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useCart } from "@/components/tpc/cart-provider";
import { useLanguage } from "@/components/tpc/language";
import { metadata, productOptions } from "@/lib/tpc.queries";
import { formatPrice, localized, type Product } from "@/lib/tpc.types";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$slug")({
  head: ({ loaderData }) => {
    const product = loaderData as unknown as Product | null;
    const name = product ? product.name : "Equipment";
    return {
      meta: metadata(
        name,
        product?.description?.slice(0, 160) ||
          "Equipment details from the T.P.C Power Solutions catalog.",
      ),
    };
  },
  errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productOptions(params.slug)),
  component: ProductDetail,
});

function ProductDetail() {
  const { slug } = Route.useParams();
  const [imageIndex,setImageIndex]=useState(0);
  const { data } = useSuspenseQuery(productOptions(slug));
  const product = data as Product | null;
  const { lang, t } = useLanguage();
  const { add, compareIds, toggleCompare,hydrated } = useCart();

  if (!product) throw notFound();

  const images=[product.image_url,...(product.gallery_urls??[])].filter(Boolean);
  const buyable = product.price !== null && product.price > 0 && product.stock > 0;
  const inCompare = compareIds.includes(product.id);
  const specs = lang === "ne" ? product.specifications_ne : product.specifications;

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader
        kicker={t("navFind")}
        title={localized(lang, product.name, product.name_ne)}
        action={
          <Link
            to="/find"
            className="inline-flex items-center gap-1 font-display text-label-md text-navy underline-offset-4 hover:underline"
          >
            {t("continueShopping")}
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Panel className="overflow-hidden p-0">
          <div className="aspect-[4/3] w-full bg-panel-low">
            {product.image_url ? (
              <img
                fetchPriority="high" width={800} height={600}
                src={images[imageIndex]??product.image_url}
                alt={localized(lang, product.name, product.name_ne)}
                className="product-photograph h-full w-full object-contain"
              />
            ) : null}
          </div>
          {images.length>1&&<div role="group" aria-label={t("gallery")} className="flex flex-wrap gap-3 border-t border-hairline p-4">{images.map((url,index)=><button key={url} aria-label={`${t("gallery")} ${index+1}`} aria-pressed={imageIndex===index} onClick={()=>setImageIndex(index)} className="h-20 w-20 rounded border border-hairline p-1"><img src={url} alt="" width={80} height={80} loading="lazy" className="product-photograph h-full w-full object-contain"/></button>)}</div>}
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-headline-md text-navy tabular-nums">
                {formatPrice(product.price, lang)}
              </span>
              <span
                className={
                  buyable
                    ? "rounded bg-ok-subtle px-2 py-1 font-display text-label-sm text-ok-ink"
                    : "rounded bg-warn-subtle px-2 py-1 font-display text-label-sm text-warn-ink"
                }
              >
                {buyable ? t("inStock") : t("outOfStock")}
              </span>
            </div>
            <p className="text-body-md text-ink-soft">
              {localized(lang, product.description, product.description_ne)}
            </p>
            <p className="border-l-2 border-signal pl-3 text-body-sm leading-6 text-ink-soft">{t("sampleNotice")}</p>
            <p className="text-body-sm leading-6 text-ink-soft">{t("confirmationNote")}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={!buyable||!hydrated}
                onClick={() => {
                  add(product.id);
                  toast(t("addedToCart"));
                }}
                className="rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover disabled:bg-panel-high disabled:text-ink-muted"
              >
                {t("addToCart")}
              </button>
              <button
                type="button"
                aria-pressed={inCompare}
                disabled={!inCompare&&compareIds.length>=4}
                onClick={() => {
                  toggleCompare(product.id);
                  toast(t("compareSelected"));
                }}
                className="rounded border border-hairline bg-panel px-4 py-2.5 font-display text-label-lg text-navy transition-colors duration-100 hover:bg-panel-low"
              >
                {t("addToCompare")}
              </button>
              <Link
                to="/quote" search={{subject:localized(lang,product.name,product.name_ne)}}
                className="rounded border border-hairline bg-panel px-4 py-2.5 font-display text-label-lg text-navy transition-colors duration-100 hover:bg-panel-low"
              >
                {t("askTechnicalTeam")}
              </Link>
            </div>
          </Panel>

          <Panel className="flex flex-col gap-2">
            <h2 className="font-display text-title-md text-ink">{t("specifications")}</h2>
            <dl className="grid grid-cols-1 gap-px overflow-hidden rounded border border-hairline bg-hairline sm:grid-cols-2">
              {Object.entries(specs ?? {}).length ? (
                Object.entries(specs ?? {}).map(([key, value]) => (
                  <div key={key} className="flex justify-between gap-3 bg-panel p-3">
                    <dt className="text-body-md text-ink-muted">{key}</dt>
                    <dd className="text-body-md text-ink tabular-nums">{value}</dd>
                  </div>
                ))
              ) : (
                <div className="bg-panel p-3 text-body-md text-ink-muted">{t("noRecords")}</div>
              )}
            </dl>
          </Panel>
        </div>
      </div>
      <SupplyNote/>
    </WorkspaceShell>
  );
}
