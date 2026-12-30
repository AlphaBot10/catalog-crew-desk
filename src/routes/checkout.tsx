import {useServerFn} from "@tanstack/react-start";
import {useMutation} from "@tanstack/react-query";
import { useState,useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { EmptyState, PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useCart } from "@/components/tpc/cart-provider";
import { useLanguage } from "@/components/tpc/language";
import { metadata, productsByIdsOptions } from "@/lib/tpc.queries";
import { formatPrice, localized, type Product } from "@/lib/tpc.types";
import { placeOrder, saveCart } from "@/lib/tpc.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: metadata(
      "Checkout",
      "Send your equipment order request to T.P.C Power Solutions.",
    ),
  }),
  component: Checkout,
});

function Checkout() {
  const { items, cartId, clear, hydrated } = useCart();
  const { lang, t } = useLanguage();
  const save=useServerFn(saveCart),place=useServerFn(placeOrder);
  const saveMutation=useMutation({mutationFn:save}),orderMutation=useMutation({mutationFn:place});
  const query = useQuery(productsByIdsOptions(items.map((i) => i.product_id)));
  const products = (query.data ?? []) as Product[];

  const [values, setValues] = useState({ name: "", email: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submitLock=useRef(false);
  const [sending, setSending] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const lines = items.flatMap((item) => {
    const product = products.find((p) => p.id === item.product_id);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const total = lines.reduce((sum, line) => sum + (line.product.price ?? 0) * line.quantity, 0);

  const set =
    (key: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if(submitLock.current)return;
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next['name'] = t("required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next['email'] = t("invalidEmail");
    if (values.phone.trim().length < 7) next['phone'] = t("required");
    if (values.address.trim().length < 10) next['address'] = t("required");
    setErrors(next);
    if (Object.keys(next).length || !lines.length) return;

    submitLock.current=true;
    setSending(true);
    try {
      await saveMutation.mutateAsync({
        data: {
          id: cartId,
          items: lines.map((line) => ({
            product_id: line.product.id,
            quantity: line.quantity,
          })),
        },
      });
      const result = await orderMutation.mutateAsync({
        data: {
          cart_id: cartId,
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          address: values.address.trim(),
        },
      });
      setOrderId(result.id);
      clear();
      toast(t("sentOrder"));
    } catch {
      toast(t("errorTitle"));
    } finally {
      submitLock.current=false;
      setSending(false);
    }
  }

  if (orderId) {
    return (
      <WorkspaceShell nav={siteNav}>
        <Panel className="flex max-w-2xl flex-col items-start gap-3">
          <span className="material-symbols-outlined text-[32px] text-ok-ink">task_alt</span>
          <h1 className="font-display text-headline-md text-ink">{t("sentOrder")}</h1>
          <p className="font-display text-label-md text-ink-muted tabular-nums">
            {t("adminOrders")}: {orderId}
          </p>
          <Link
            to="/"
            className="rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red hover:bg-signal-hover"
          >
            {t("backToSite")}
          </Link>
        </Panel>
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader kicker={t("checkout")} title={t("checkout")} />

      <p className="text-body-md text-ink-soft">{t("orderNote")}</p>
      <p className="border-l-2 border-signal pl-3 text-body-md text-ink-soft">{t("paymentUnavailable")}</p>
      {!hydrated || query.isPending ? <p>{t("loading")}</p> : query.isError ? <p>{t("errorTitle")}</p> : lines.length === 0 ? (
        <div className="flex flex-col gap-4">
          <EmptyState message={t("emptyCart")} />
          <Link
            to="/find"
            className="w-fit rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red hover:bg-signal-hover"
          >
            {t("continueShopping")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <form onSubmit={submit} className="panel flex flex-col gap-4 p-5 lg:p-6" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-display text-label-md text-ink">{t("fName")}</span>
                <input
                  className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
                  value={values.name}
                  onChange={set("name")}
                  aria-label={t("fName")} autoComplete="name"
                />
                {errors['name'] ? (
                  <span className="text-body-sm text-signal-ink">{errors['name']}</span>
                ) : null}
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-display text-label-md text-ink">{t("fEmail")}</span>
                <input
                  className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
                  type="email"
                  value={values.email}
                  onChange={set("email")}
                  aria-label={t("fEmail")} autoComplete="email"
                />
                {errors['email'] ? (
                  <span className="text-body-sm text-signal-ink">{errors['email']}</span>
                ) : null}
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-display text-label-md text-ink">{t("fPhone")}</span>
                <input
                  className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
                  value={values.phone}
                  onChange={set("phone")}
                  aria-label={t("fPhone")} autoComplete="tel"
                />
                {errors['phone'] ? (
                  <span className="text-body-sm text-signal-ink">{errors['phone']}</span>
                ) : null}
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-display text-label-md text-ink">{t("fAddress")}</span>
              <textarea
                className="min-h-28 rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
                value={values.address}
                onChange={set("address")}
                aria-label={t("fAddress")} autoComplete="street-address"
              />
              {errors['address'] ? (
                <span className="text-body-sm text-signal-ink">{errors['address']}</span>
              ) : null}
            </label>

            <button
              type="submit"
              disabled={sending}
              className="w-fit rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover disabled:bg-panel-high disabled:text-ink-muted"
            >
              {sending ? t("sending") : t("placeRequest")}
            </button>
          </form>

          <Panel className="flex h-fit flex-col gap-3">
            <h2 className="font-display text-title-md text-ink">{t("navCart")}</h2>
            <ul className="flex flex-col gap-2 border-y border-hairline py-3">
              {lines.map(({ product, quantity }) => (
                <li key={product.id} className="flex justify-between gap-2 text-body-md">
                  <span className="text-ink">
                    {localized(lang, product.name, product.name_ne)}
                    <span className="text-ink-muted tabular-nums"> ×{quantity}</span>
                  </span>
                  <span className="text-ink tabular-nums">
                    {formatPrice((product.price ?? 0) * quantity, lang)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between">
              <span className="font-display text-label-md text-ink-soft">{t("total")}</span>
              <span className="font-display text-title-md text-navy tabular-nums">
                {formatPrice(total, lang)}
              </span>
            </div>
          </Panel>
        </div>
      )}
    </WorkspaceShell>
  );
}
