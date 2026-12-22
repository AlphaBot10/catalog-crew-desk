import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useLanguage } from "@/components/tpc/language";
import { metadata } from "@/lib/tpc.queries";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: metadata("Staff Sign In", "Sign in to the T.P.C Power Solutions staff workspace."),
  }),
  component: Auth,
});

function Auth() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      await navigate({ to: "/admin" });
    } catch {
      setError(t("errorTitle"));
    } finally {
      setSending(false);
    }
  }

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader kicker={t("navAdmin")} title={t("authTitle")} body={t("authBody")} />
      <Panel className="flex max-w-md flex-col gap-4">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-display text-label-md text-ink">{t("fEmail")}</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-display text-label-md text-ink">{t("newPassword")}</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
            />
          </label>

          {error ? <p className="text-body-sm text-signal-ink">{error}</p> : null}

          <button
            type="submit"
            disabled={sending}
            className="rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover disabled:bg-panel-high disabled:text-ink-muted"
          >
            {sending ? t("sending") : t("signIn")}
          </button>
        </form>

        <a
          href="/reset-password"
          className="font-display text-label-md text-navy underline-offset-4 hover:underline"
        >
          {t("updatePassword")}
        </a>
      </Panel>
    </WorkspaceShell>
  );
}
