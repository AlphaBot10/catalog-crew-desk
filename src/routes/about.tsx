import {LoadFailure,MissingPage} from "@/components/tpc/chrome";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useLanguage } from "@/components/tpc/language";
import { metadata, siteOptions } from "@/lib/tpc.queries";
import { localized, type SiteContent } from "@/lib/tpc.types";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: metadata(
      "About TPC",
      "T.P.C Power Solutions provides power backup and electrical solutions in Nepal.",
    ),
  }),
  errorComponent:LoadFailure,notFoundComponent:MissingPage,
  loader: ({ context }) => context.queryClient.ensureQueryData(siteOptions),
  component: About,
});

function About() {
  const { data } = useSuspenseQuery(siteOptions);
  const { lang, t } = useLanguage();
  const about = data.about as SiteContent | null;

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader kicker={t("navAbout")} title={t("navAbout")} />

      <Panel className="flex max-w-3xl flex-col gap-3">
        <h2 className="font-display text-headline-lg text-ink">
          {about ? localized(lang, about.title, about.title_ne) : t("navAbout")}
        </h2>
        <p className="text-body-lg text-ink-soft">
          {about
            ? localized(lang, about.body, about.body_ne)
            : lang === "ne"
              ? "यो पृष्ठका लागि सामग्री अझै थपिएको छैन।"
              : "Website content for this page has not been added yet."}
        </p>
        <Link
          to="/contact"
          className="mt-2 inline-flex w-fit items-center gap-2 rounded bg-signal px-4 py-2 font-display text-label-md text-on-red transition-colors duration-100 hover:bg-signal-hover"
        >
          <span className="material-symbols-outlined text-[18px]">call</span>
          {t("homeContact")}
        </Link>
      </Panel>
    </WorkspaceShell>
  );
}
