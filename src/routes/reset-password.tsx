import { useEffect, useState } from "react";
import { createFileRoute, useNavigate,Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { PageHeader, Panel, WorkspaceShell, siteNav } from "@/components/tpc/chrome";
import { useLanguage } from "@/components/tpc/language";
import { metadata } from "@/lib/tpc.queries";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: metadata("Set a new password", "Set a new password for your T.P.C staff account."),
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const type=new URLSearchParams(window.location.hash.slice(1)).get("type");
    const recovery=type==="recovery"||type==="invite";
    if(recovery)sessionStorage.setItem("tpc-recovery","true");
    import("@/integrations/supabase/client")
      .then(async ({ supabase }) => {
        const { data } = await supabase.auth.getSession();
        if (!cancelled) setReady(Boolean(data.session)&&(recovery||sessionStorage.getItem("tpc-recovery")==="true"));
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 10) {
      setError(t("passwordShort"));
      return;
    }
    if (password !== confirm) {
      setError(t("passwordMismatch"));
      return;
    }
    setSending(true);
    setError("");
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(t("errorTitle"));
        return;
      }
      sessionStorage.removeItem("tpc-recovery");
      toast(t("passwordUpdated"));
      await navigate({ to: "/admin" });
    } catch {
      setError(t("errorTitle"));
    } finally {
      setSending(false);
    }
  }

  return (
    <WorkspaceShell nav={siteNav}>
      <PageHeader kicker={t("navAdmin")} title={t("updatePassword")} />
      <Panel className="flex max-w-md flex-col gap-4">
        {ready ? (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-display text-label-md text-ink">{t("newPassword")}</span>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-display text-label-md text-ink">{t("confirmPassword")}</span>
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className="rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink focus:border-navy focus:outline-none"
              />
            </label>
            {error ? <p className="text-body-sm text-signal-ink">{error}</p> : null}
            <button
              type="submit"
              disabled={sending}
              className="rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover disabled:bg-panel-high disabled:text-ink-muted"
            >
              {sending ? t("sending") : t("updatePassword")}
            </button>
          </form>
        ) : (
          <div><p className="text-body-md text-ink-muted">{t("recoveryExpired")}</p><Link to="/auth" className="tpc-secondary mt-4 inline-flex">{t("navSignIn")}</Link></div>
        )}
      </Panel>
    </WorkspaceShell>
  );
}
