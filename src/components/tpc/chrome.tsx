import logo from "@/assets/tpc-logo.asset.json";
import { useState, type ReactNode } from "react";
import { Link, linkOptions, useNavigate, useRouterState,useRouter } from "@tanstack/react-router";
import { toast } from "sonner";

import { useLanguage } from "@/components/tpc/language";
import { useCart } from "@/components/tpc/cart-provider";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Key } from "@/lib/tpc.i18n";
import { PublicMotion } from "./public-motion";

export type NavItem = (typeof siteNav)[number] & {
  icon: string;
  label: Key;
  badge?: "cart";
};

export const siteNav = [
  { ...linkOptions({ to: "/" }), icon: "dashboard", label: "navOverview" as const },
  { ...linkOptions({ to: "/find" }), icon: "manage_search", label: "navFind" as const },
  { ...linkOptions({ to: "/categories" }), icon: "category", label: "navCategories" as const },
  { ...linkOptions({ to: "/compare" }), icon: "compare_arrows", label: "navCompare" as const },
  { ...linkOptions({ to: "/services" }), icon: "engineering", label: "navServices" as const },
  { ...linkOptions({ to: "/about" }), icon: "menu_book", label: "navAbout" as const },
  { ...linkOptions({ to: "/contact" }), icon: "call", label: "navContact" as const },
  { ...linkOptions({ to: "/cart" }), icon: "shopping_cart", label: "navCart" as const, badge: "cart" as const },
];

export const adminNav = [
  { ...linkOptions({ to: "/admin" }), icon: "dashboard", label: "adminDashboard" as const },
  { ...linkOptions({ to: "/admin/catalog" }), icon: "inventory_2", label: "adminCatalog" as const },
  { ...linkOptions({ to: "/admin/categories" }), icon: "category", label: "adminCategories" as const },
  { ...linkOptions({ to: "/admin/services" }), icon: "engineering", label: "adminServices" as const },
  { ...linkOptions({ to: "/admin/content" }), icon: "article", label: "adminContent" as const },
  { ...linkOptions({ to: "/admin/orders" }), icon: "receipt_long", label: "adminOrders" as const },
  { ...linkOptions({ to: "/admin/inquiries" }), icon: "assignment", label: "adminInquiries" as const },
  { ...linkOptions({ to: "/admin/staff" }), icon: "groups", label: "adminStaff" as const },
  { ...linkOptions({ to: "/admin/account" }), icon: "lock", label: "adminAccount" as const },
];

function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <span aria-hidden className={cn("material-symbols-outlined", className)}>
      {name}
    </span>
  );
}

export function LanguageSwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { lang, setLang, t } = useLanguage();
  const base =
    tone === "dark"
      ? "px-2.5 py-1 rounded font-display text-label-sm transition-colors duration-100"
      : "px-2.5 py-1.5 font-display text-label-sm transition-colors duration-100";
  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn(
        "flex items-center gap-1",
        tone === "dark" ? "bg-navy-hover rounded p-1" : "border border-hairline rounded overflow-hidden",
      )}
    >
      {(["en", "ne"] as const).map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            className={cn(
              base,
              active
                ? tone === "dark"
                  ? "bg-panel text-navy"
                  : "bg-navy text-on-navy"
                : tone === "dark"
                  ? "text-on-navy hover:bg-navy"
                  : "bg-panel text-ink hover:bg-panel-low",
            )}
          >
            {code === "en" ? "EN" : "नेपाली"}
          </button>
        );
      })}
    </div>
  );
}

function RailBody({
  nav,
  onNavigate,
}: {
  nav: ReadonlyArray<{to: (typeof siteNav)[number]["to"] | (typeof adminNav)[number]["to"]; icon: string; label: Key; badge?: "cart"}>;
  onNavigate?: () => void;
}) {
  const { t } = useLanguage();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count } = useCart();

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="border-b border-navy-hover px-5 py-5">
          <Link to="/" onClick={onNavigate} className="flex items-center gap-3">
            <img src={logo.url} alt="" width={48} height={48} className="h-12 w-12 rounded bg-panel object-contain"/>
            <span className="flex flex-col">
              <span className="font-display text-title-md text-on-navy">{t("brand")}</span>
              <span className="font-display text-label-sm text-navy-subtle">{t("brandTag")}</span>
            </span>
          </Link>
        </div>

        <nav className="flex flex-col gap-1 p-3" aria-label="Primary">
          {nav.map((item) => {
            const active =
              item.to === "/"
                ? pathname === "/"
                : pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                {...item}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded px-3 py-2.5 font-display text-label-lg transition-colors duration-100",
                  active
                    ? "border-l-2 border-signal bg-navy-hover text-on-navy"
                    : "text-navy-subtle hover:bg-navy-hover hover:text-on-navy",
                )}
              >
                <Icon name={item.icon} className="text-[20px]" />
                <span className="flex-1">{t(item.label)}</span>
                {item.badge === "cart" && count > 0 ? (
                  <span className="rounded bg-signal px-1.5 py-0.5 font-display text-label-sm text-on-red tabular-nums">
                    {count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-3 border-t border-navy-hover p-4">
        <div className="flex items-center justify-between gap-2 rounded bg-navy-hover p-1.5">
          <span className="pl-2 font-display text-label-sm text-navy-subtle">{t("language")}</span>
          <LanguageSwitcher tone="dark" />
        </div>
        <Link
          to="/quote"
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 rounded bg-signal px-3 py-2.5 font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover"
        >
          <Icon name="request_quote" className="text-[20px]" />
          {t("navQuote")}
        </Link>
      </div>
    </div>
  );
}

function SearchBox() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        void navigate({ to: "/find", search: value.trim() ? { q: value.trim() } : {} });
      }}
      className="flex w-full max-w-xl items-center rounded border border-hairline bg-panel-low transition-colors duration-100 focus-within:border-navy focus-within:bg-panel"
    >
      <Icon name="search" className="pl-3 text-[20px] text-ink-muted" />
      <input
        type="search"
        aria-label={t("search")}
        placeholder={t("searchPlaceholder")}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="w-full border-0 bg-transparent px-3 py-2 font-body text-body-md text-ink placeholder:text-ink-muted focus:outline-none"
      />
    </form>
  );
}

function PublicShell({children}:{children:ReactNode}) {
  const {t}=useLanguage();const {count}=useCart();const [open,setOpen]=useState(false);
  const mainNav=siteNav.filter(item=>['/','/find','/services','/about','/contact'].includes(item.to));
  return <div className="corporate-site min-h-screen bg-panel">
    <PublicMotion/>
    <div className="bg-navy text-on-navy"><div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-5 py-2 text-label-sm"><span>{t('nationwideTitle')}</span><a className="shrink-0" href="tel:9855052410">9855052410</a></div></div>
    <header className="sticky top-0 z-20 border-b border-hairline bg-panel">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-5 py-5">
        <Link to="/" className="flex min-w-0 items-center gap-2 font-display text-[14px] font-bold leading-tight tracking-tight text-navy sm:gap-3 sm:text-[22px]"><span className="corporate-logo-frame"><img src={logo.url} alt="" width={56} height={56} className="h-10 w-10 object-contain sm:h-14 sm:w-14"/></span><span className="min-w-0">{t('brand')}<span className="mt-1 hidden max-w-sm text-label-sm font-medium leading-5 tracking-normal text-ink-soft sm:block">{t('brandTag')}</span></span></Link>
        <div className="flex shrink-0 items-center gap-2"><LanguageSwitcher/><Link to="/cart" aria-label={t('navCart')} className="relative rounded border border-hairline p-2.5 text-navy"><Icon name="shopping_cart" className="text-[20px]"/>{count>0&&<span className="absolute -right-1 -top-1 rounded bg-signal px-1 text-label-sm text-on-red">{count}</span>}</Link>
        <Sheet open={open} onOpenChange={setOpen}><SheetTrigger aria-label={t('openMenu')} className="rounded border border-hairline p-2.5 text-navy lg:hidden"><Icon name="menu" className="text-[20px]"/></SheetTrigger><SheetContent side="right" className="bg-panel"><SheetTitle>{t('brand')}</SheetTitle><nav aria-label={t('navigation')} className="mt-6 flex flex-col gap-1">{siteNav.map(item=><Link key={item.to} to={item.to} onClick={()=>setOpen(false)} className="border-b border-hairline py-3 font-display text-navy">{t(item.label)}</Link>)}<Link to="/quote" onClick={()=>setOpen(false)} className="tpc-primary mt-4">{t('navQuote')}</Link></nav></SheetContent></Sheet>
        <Link to="/quote" className="tpc-primary ml-2 hidden lg:inline-flex">{t('navQuote')}</Link></div>
      </div>
      <div className="border-t border-hairline"><div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-5 py-3"><nav aria-label={t('navigation')} className="hidden shrink-0 items-center gap-6 lg:flex">{mainNav.map(item=><Link key={item.to} to={item.to} activeOptions={{exact:item.to==='/'}} className="font-display text-label-lg text-ink-soft [&.active]:font-bold [&.active]:text-signal-ink hover:text-navy">{t(item.label)}</Link>)}</nav><div className="w-full lg:max-w-xs"><SearchBox/></div></div></div>
    </header>
    <main className="mx-auto flex min-h-[50vh] w-full max-w-[1280px] flex-col gap-10 px-5 py-8 lg:gap-14 lg:py-12">{children}</main>
    <footer className="bg-navy text-on-navy"><div className="mx-auto grid max-w-[1280px] gap-8 px-5 py-12 md:grid-cols-[1.3fr_1fr_1fr]"><div><div className="flex items-center gap-3"><span className="corporate-logo-frame corporate-logo-footer"><img src={logo.url} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 object-contain"/></span><h2 className="font-display text-title-lg font-bold">{t('brand')}</h2></div><p className="mt-3 max-w-sm text-body-md text-navy-subtle">{t('footerBody')}</p><p className="mt-5 text-body-md text-navy-subtle">{t('brandNote')}</p></div><nav aria-label={t('footerNavigation')} className="grid content-start gap-3 text-body-md">{siteNav.filter(item=>['/find','/categories','/services','/about','/contact','/compare'].includes(item.to)).map(item=><Link key={item.to} to={item.to} className="hover:underline">{t(item.label)}</Link>)}</nav><div className="flex flex-col items-start gap-3 text-body-md"><h3 className="font-display font-bold">{t('navContact')}</h3><a href="tel:9855052410">9855052410</a><a href="mailto:info.tpc.np@gmail.com" className="break-all">info.tpc.np@gmail.com</a><Link to="/quote" className="mt-2 border-b border-signal pb-1">{t('navQuote')} →</Link></div></div><div className="border-t border-navy-hover"><div className="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-3 px-5 py-5 text-label-sm text-navy-subtle"><span>© {t('brand')}</span><Link to="/admin">{t('navAdmin')}</Link><a href="https://tpcpowersolutions.com/" target="_blank" rel="noreferrer">tpcpowersolutions.com</a></div></div></footer>
  </div>;
}

export function WorkspaceShell({
  nav,
  children,
  admin = false,
}: {
  nav: ReadonlyArray<{to: (typeof siteNav)[number]["to"] | (typeof adminNav)[number]["to"]; icon: string; label: Key; badge?: "cart"}>;
  children: ReactNode;
  admin?: boolean;
}) {
  const { t } = useLanguage();
  const { count } = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!admin) return <PublicShell>{children}</PublicShell>;
  return (
    <div className="flex min-h-screen flex-col bg-ground lg:flex-row">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-navy-hover bg-navy text-on-navy lg:flex">
        <RailBody nav={nav} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-hairline bg-panel px-4 py-3 lg:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger
                aria-label={t("openMenu")}
                className="inline-flex items-center justify-center rounded border border-hairline p-2 text-navy hover:bg-panel-low lg:hidden"
              >
                <Icon name="menu" className="text-[22px]" />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 border-r border-navy-hover bg-navy p-0 text-on-navy">
                <SheetTitle className="sr-only">{t("brand")}</SheetTitle>
                <RailBody nav={nav} onNavigate={() => setDrawerOpen(false)} />
              </SheetContent>
            </Sheet>
            <SearchBox />
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            {admin ? (
              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded border border-hairline bg-panel px-3 py-2 font-display text-label-md text-navy transition-colors duration-100 hover:bg-panel-low md:inline-flex"
              >
                <Icon name="open_in_new" className="text-[18px]" />
                {t("backToSite")}
              </Link>
            ) : (
              <>
                <Link
                  to="/contact"
                  className="hidden items-center gap-1.5 rounded border border-hairline bg-panel px-3 py-2 font-display text-label-md text-navy transition-colors duration-100 hover:bg-panel-low md:inline-flex"
                >
                  <Icon name="headset_mic" className="text-[18px]" />
                  {t("navSupport")}
                </Link>
                <Link
                  to="/quote"
                  className="inline-flex items-center gap-1.5 rounded bg-signal px-4 py-2 font-display text-label-md text-on-red transition-colors duration-100 hover:bg-signal-hover"
                >
                  <Icon name="request_quote" className="text-[18px]" />
                  <span className="hidden sm:inline">{t("navQuote")}</span>
                </Link>
              </>
            )}
            {admin ? null : (
              <Link
                to="/cart"
                aria-label={t("navCart")}
                className="relative inline-flex items-center justify-center rounded border border-hairline p-2 text-navy hover:bg-panel-low"
              >
                <Icon name="shopping_cart" className="text-[20px]" />
                {count > 0 ? (
                  <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded bg-signal px-1 font-display text-[10px] text-on-red tabular-nums">
                    {count}
                  </span>
                ) : null}
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 p-4 lg:p-6">
          {children}
        </main>

        <footer className="border-t border-hairline bg-panel px-4 py-5 lg:px-6">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-2 text-body-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
            <span className="font-display text-label-md text-navy">
              {t("brand")} — {t("brandNote")}
            </span>
            <Link to="/admin" className="font-display text-label-md text-navy">{t("navAdmin")}</Link>
            <a
              href="https://tpcpowersolutions.com/"
              className="underline-offset-4 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              tpcpowersolutions.com
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("panel p-5 lg:p-6", className)}>{children}</div>;
}

export function PageHeader({
  kicker,
  title,
  body,
  action,
}: {
  kicker?: string;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="corporate-page-heading flex flex-col justify-between gap-3 md:flex-row md:items-end">
      <div>
        {kicker ? (
          <p className="font-display text-label-md text-signal-ink">{kicker}</p>
        ) : null}
        <h1 className="mt-1 font-display text-[28px] leading-9 font-bold tracking-tight text-ink">
          {title}
        </h1>
        {body ? <p className="mt-2 max-w-2xl text-body-md text-ink-soft">{body}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded border border-dashed border-hairline bg-panel-low px-6 py-12 text-center">
      <Icon name="search_off" className="text-[28px] text-ink-muted" />
      <p className="text-body-md text-ink-muted">{message}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const {t}=useLanguage();
  return (
    <div className="flex flex-col items-center gap-3 rounded border border-signal-subtle bg-signal-subtle px-6 py-10 text-center">
      <Icon name="error" className="text-[28px] text-signal-ink" />
      <p className="text-body-md text-signal-ink">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded border border-hairline bg-panel px-4 py-2 font-display text-label-md text-navy hover:bg-panel-low"
        >
          {t("retry")}
        </button>
      ) : null}
    </div>
  );
}

export function notify(text: string) {
  toast(text);
}

export function LoadFailure({reset}:{reset:()=>void}) {const {t}=useLanguage();const router=useRouter();return <div className="panel m-6 p-6"><h1 className="font-display text-headline-md">{t('errorTitle')}</h1><p className="my-4 text-ink-soft">{t('restricted')}</p><button className="tpc-primary" onClick={()=>{void router.invalidate().then(reset);}}>{t('retry')}</button><Link to="/" className="tpc-secondary ml-2">{t('backToSite')}</Link></div>;}
export function MissingPage(){const {t}=useLanguage();return <div className="panel m-6 p-6"><h1>404</h1><Link to="/" className="tpc-secondary">{t('backToSite')}</Link></div>;}
