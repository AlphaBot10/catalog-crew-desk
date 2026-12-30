import {useServerFn} from "@tanstack/react-start";
import {useMutation} from "@tanstack/react-query";
import { useState,useRef } from "react";
import { toast } from "sonner";

import { useLanguage } from "@/components/tpc/language";
import { sendInquiry } from "@/lib/tpc.functions";

type Kind = "contact" | "quote" | "service";

export function InquiryForm({
  kind,
  defaultSubject = "",
  defaultMessage = "",
}: {
  kind: Kind;
  defaultSubject?: string;
  defaultMessage?: string;
}) {
  const { lang, t } = useLanguage();
  const send=useServerFn(sendInquiry);
  const mutation=useMutation({mutationFn:send});
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    subject: defaultSubject,
    message: defaultMessage,
    trap: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submitLock=useRef(false);
  const submissionId=useRef<string|undefined>(undefined);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if(submitLock.current)return;
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next['name'] = t("required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next['email'] = t("invalidEmail");
    if (values.message.trim().length < 10) next['message'] = t("tooShort");
    setErrors(next);
    if (Object.keys(next).length) return;

    submitLock.current=true;
    submissionId.current??=crypto.randomUUID();
    setSending(true);
    try {
      await mutation.mutateAsync({
        data: {
          submission_id:submissionId.current,
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          subject: values.subject.trim() || t(kind==="contact"?"navContact":"navQuote"),
          message: values.message.trim(),
          kind,
          language: lang,
          trap: values.trap,
        },
      });
      setDone(true);
      setValues({ name: "", email: "", phone: "", subject: "", message: "", trap: "" });
      toast(t("sentQuote"));
    } catch {
      toast(t("errorTitle"));
    } finally {
      submitLock.current=false;
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="panel flex flex-col items-start gap-3 p-6">
        <span className="material-symbols-outlined text-[28px] text-ok-ink">task_alt</span>
        <p className="font-display text-title-md text-ink">{t("sentQuote")}</p>
        <button
          type="button"
          onClick={() => {submissionId.current=undefined;setDone(false);}}
          className="rounded border border-hairline bg-panel px-4 py-2 font-display text-label-md text-navy hover:bg-panel-low"
        >
          {t("navQuote")}
        </button>
      </div>
    );
  }

  const field =
    "w-full rounded border border-hairline bg-panel px-3 py-2 text-body-md text-ink placeholder:text-ink-muted focus:border-navy focus:outline-none";

  return (
    <form onSubmit={submit} className="panel flex flex-col gap-4 p-5 lg:p-6" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="font-display text-label-md text-ink">{t("fName")}</span>
          <input className={field} value={values.name} onChange={set("name")} aria-label={t("fName")} autoComplete="name" maxLength={100} />
          {errors['name'] ? <span className="text-body-sm text-signal-ink">{errors['name']}</span> : null}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-display text-label-md text-ink">{t("fEmail")}</span>
          <input
            className={field}
            type="email"
            value={values.email}
            onChange={set("email")}
            maxLength={254}
            aria-label={t("fEmail")} autoComplete="email"
          />
          {errors['email'] ? <span className="text-body-sm text-signal-ink">{errors['email']}</span> : null}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-display text-label-md text-ink">{t("fPhone")}</span>
          <input className={field} value={values.phone} onChange={set("phone")} aria-label={t("fPhone")} autoComplete="tel" maxLength={30} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-display text-label-md text-ink">{t("fSubject")}</span>
          <input className={field} value={values.subject} aria-label={t("fSubject")} onChange={set("subject")} maxLength={200} />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="font-display text-label-md text-ink">{t("fMessage")}</span>
        <textarea
          className={`${field} min-h-36`}
          aria-label={t("fMessage")} maxLength={3000}
          value={values.message}
          onChange={set("message")}
        />
        {errors['message'] ? (
          <span className="text-body-sm text-signal-ink">{errors['message']}</span>
        ) : null}
      </label>

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        value={values.trap}
        onChange={set("trap")}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <button
        type="submit"
        disabled={sending}
        className="w-fit rounded bg-signal px-5 py-2.5 font-display text-label-lg text-on-red transition-colors duration-100 hover:bg-signal-hover disabled:bg-panel-high disabled:text-ink-muted"
      >
        {sending ? t("sending") : t(kind==="contact"?"sendInquiry":"navQuote")}
      </button>
    </form>
  );
}
