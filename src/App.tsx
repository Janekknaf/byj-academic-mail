import { useState, type FormEvent } from "react";

const MAX_CHARS = 1000;

type Recipient = "professor" | "doctor" | "lecturer" | "deans_office";
type Language = "auto" | "pl" | "en";
type EmailResult = { subject: string; body: string };

const RECIPIENT_OPTIONS: { value: Recipient; label: string }[] = [
  { value: "professor", label: "Professor (Prof. dr hab.)" },
  { value: "doctor", label: "Doctor (Dr / Dr hab.)" },
  { value: "lecturer", label: "Lecturer (Mgr)" },
  { value: "deans_office", label: "Dean's Office (Dziekanat)" },
];

const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
  { value: "auto", label: "Auto-detect" },
  { value: "pl", label: "Polish" },
  { value: "en", label: "English" },
];

const PRESETS: { label: string; recipient: Recipient; note: string }[] = [
  {
    label: "Missed midterm - illness",
    recipient: "professor",
    note: "hi prof, i missed the corporate finance midterm last thursday bc i had the flu, i have a doctors note. is there any way i could take it another day? its for prof. Zielinski",
  },
  {
    label: "Office hours request",
    recipient: "doctor",
    note: "dzien dobry, chcialbym przyjsc na konsultacje w sprawie projektu zaliczeniowego z marketingu, czy pani doktor ma czas w przyszlym tygodniu? dr Nowakowska",
  },
  {
    label: "USOS grade inquiry",
    recipient: "lecturer",
    note: "hello, my grade for business statistics still isnt showing in USOS and i need it for the scholarship application due friday. could you check pls? mr Wisniewski",
  },
];

function formatForClipboard({ subject, body }: EmailResult) {
  return `Subject: ${subject}\n\n${body}`;
}

function buildMailto({ subject, body }: EmailResult) {
  const crlf = (s: string) => s.replace(/\r?\n/g, "\r\n");
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(crlf(body))}`;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // Fallback for older mobile browsers / non-secure contexts.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

const fieldClass =
  "block w-full min-h-12 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 shadow-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";

const labelClass = "mb-2 block text-sm font-semibold text-navy";

export default function App() {
  const [recipient, setRecipient] = useState<Recipient>("professor");
  const [language, setLanguage] = useState<Language>("auto");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EmailResult | null>(null);
  const [copied, setCopied] = useState(false);

  const remaining = MAX_CHARS - note.length;
  const canSubmit = note.trim().length > 0 && !loading;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    setCopied(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note, recipient, language }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<EmailResult> & { error?: string };
      if (!res.ok || !data.subject || !data.body) {
        throw new Error(data.error || `Something went wrong (HTTP ${res.status}). Please try again.`);
      }
      setResult({ subject: data.subject, body: data.body });
      requestAnimationFrame(() =>
        document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    await copyText(formatForClipboard(result));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  function applyPreset(p: (typeof PRESETS)[number]) {
    setNote(p.note);
    setRecipient(p.recipient);
    setError(null);
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden">
      {/* Header */}
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-5 sm:py-7">
          <div
            aria-hidden
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-gold text-gold"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3 7l9 6 9-6" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold leading-tight sm:text-2xl">BYJ Academic Mail Assistant</h1>
            <p className="mt-0.5 text-sm text-slate-300">Kozminski University • Student Communication Tool</p>
          </div>
        </div>
        <div className="h-1 bg-gold" />
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 py-5 sm:py-8">
        {/* Input card */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
        >
          <div>
            <label htmlFor="recipient" className={labelClass}>
              Recipient Title
            </label>
            <div className="relative">
              <select
                id="recipient"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value as Recipient)}
                className={`${fieldClass} cursor-pointer appearance-none pr-10`}
              >
                {RECIPIENT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden
                viewBox="0 0 20 20"
                className="pointer-events-none absolute top-1/2 right-3 h-5 w-5 -translate-y-1/2 fill-navy"
              >
                <path d="M5.5 7.5l4.5 5 4.5-5z" />
              </svg>
            </div>
          </div>

          <fieldset>
            <legend className={labelClass}>Language</legend>
            <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-300 bg-slate-50 p-1">
              {LANGUAGE_OPTIONS.map((o) => {
                const active = language === o.value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setLanguage(o.value)}
                    className={`min-h-11 rounded-lg px-2 text-sm font-semibold transition ${
                      active ? "bg-navy text-white shadow" : "text-slate-600 hover:bg-white"
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <div className="mb-2 flex items-end justify-between gap-2">
              <label htmlFor="note" className="block text-sm font-semibold text-navy">
                Your casual note
              </label>
              <span
                aria-live="polite"
                className={`text-xs font-medium tabular-nums ${
                  remaining < 50 ? "text-red-600" : remaining < 150 ? "text-gold-dark" : "text-slate-500"
                }`}
              >
                {note.length} / {MAX_CHARS}
              </span>
            </div>
            <textarea
              id="note"
              value={note}
              maxLength={MAX_CHARS}
              onChange={(e) => setNote(e.target.value.slice(0, MAX_CHARS))}
              rows={6}
              placeholder="e.g. hi prof, i was sick and missed the exam, can i take it another day?"
              className={`${fieldClass} resize-y leading-relaxed`}
            />
            <p className="mt-3 mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Try a demo</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="min-h-11 rounded-full border border-gold/60 bg-gold/10 px-4 text-sm font-medium text-navy transition hover:bg-gold/20 active:scale-[0.98]"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-navy px-6 text-base font-semibold text-white shadow-md transition hover:bg-navy-light focus:outline-none focus:ring-4 focus:ring-gold/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-gold" />
                Generating…
              </>
            ) : (
              "Generate Formal Email"
            )}
          </button>
        </form>

        {/* Result card */}
        {result && (
          <section
            id="result"
            aria-labelledby="result-title"
            className="scroll-mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex items-center gap-2 border-b border-slate-200 border-l-4 border-l-gold px-4 py-3 sm:px-6">
              <h2 id="result-title" className="text-base font-bold text-navy">
                Your formal email
              </h2>
              <span className="ml-auto text-xs text-slate-500">Edit [placeholders] before sending</span>
            </div>
            <div className="space-y-4 p-4 sm:p-6">
              <div>
                <label htmlFor="subject" className={labelClass}>
                  Subject
                </label>
                <input
                  id="subject"
                  value={result.subject}
                  onChange={(e) => setResult({ ...result, subject: e.target.value })}
                  className={`${fieldClass} font-medium`}
                />
              </div>
              <div>
                <label htmlFor="body" className={labelClass}>
                  Body
                </label>
                <textarea
                  id="body"
                  value={result.body}
                  onChange={(e) => setResult({ ...result, body: e.target.value })}
                  rows={14}
                  className={`${fieldClass} resize-y whitespace-pre-wrap break-words leading-relaxed`}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`min-h-12 rounded-xl border-2 px-4 text-base font-semibold transition ${
                    copied
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "border-navy bg-white text-navy hover:bg-slate-50"
                  }`}
                >
                  {copied ? "Copied!" : "Copy Email"}
                </button>
                <a
                  href={buildMailto(result)}
                  className="flex min-h-12 items-center justify-center rounded-xl bg-gold px-4 text-base font-semibold text-navy transition hover:bg-gold-dark hover:text-white"
                >
                  Open in Mail App
                </a>
              </div>
            </div>
          </section>
        )}

        <footer className="pb-6 text-center text-xs leading-relaxed text-slate-500">
          Always review the email before sending. This tool only formats university correspondence.
          <br />
          Not an official Kozminski University service.
        </footer>
      </main>
    </div>
  );
}
