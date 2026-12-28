import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Mail, Phone } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { useLanguage } from "../i18n/LanguageContext";
import {
  InquirySubmissionError,
  submitProjectInquiry,
} from "../lib/inquiry";

const EMAIL = "nhv0410@gmail.com";
const PHONE_DISPLAY = "+84 327 151 625";
const PHONE_HREF = "tel:+84327151625";

const COOLDOWN_STORAGE_KEY = "portfolio-inquiry-last-sent";
const COOLDOWN_MS = 60_000;
const MIN_FILL_TIME_MS = 1_500;

type FormStatus = "idle" | "submitting" | "success" | "error";

interface ContactProps {
  suggestedBrief: string;
}

function getLastSentAt(): number {
  try {
    const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function recordLastSentAt(timestamp: number): void {
  try {
    window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(timestamp));
  } catch {
    // Ignore storage access errors in private browsing.
  }
}

export function Contact({ suggestedBrief }: ContactProps) {
  const { language, t } = useLanguage();
  const { ref, isVisible } = useReveal<HTMLElement>();

  const mountedAtRef = useRef<number>(Date.now());
  const lastAppliedBriefRef = useRef<string>("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [brief, setBrief] = useState("");
  const [website, setWebsite] = useState("");
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (
      suggestedBrief &&
      suggestedBrief !== lastAppliedBriefRef.current &&
      brief.trim() === ""
    ) {
      lastAppliedBriefRef.current = suggestedBrief;
      setBrief(suggestedBrief);
    }
  }, [suggestedBrief, brief]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  };

  const resetFields = () => {
    setName("");
    setEmail("");
    setCompany("");
    setBrief("");
    setWebsite("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    // Layer 2 anti-spam: honeypot field filled by automated bots.
    if (website.trim() !== "") {
      resetFields();
      setStatus("success");
      setStatusMessage(t.contact.form.success);
      return;
    }

    // Layer 2 anti-spam: reject instant automated submissions.
    if (Date.now() - mountedAtRef.current < MIN_FILL_TIME_MS) {
      setStatus("error");
      setStatusMessage(t.contact.form.errorRateLimit);
      return;
    }

    // Layer 2 anti-spam: 60-second client-side cooldown.
    if (Date.now() - getLastSentAt() < COOLDOWN_MS) {
      setStatus("error");
      setStatusMessage(t.contact.form.errorCooldown);
      return;
    }

    setStatus("submitting");
    setStatusMessage("");

    try {
      await submitProjectInquiry({
        name,
        email,
        company,
        brief,
        language,
      });

      recordLastSentAt(Date.now());
      resetFields();
      setStatus("success");
      setStatusMessage(t.contact.form.success);
    } catch (error) {
      setStatus("error");
      if (error instanceof InquirySubmissionError) {
        if (error.code === "rate_limit") {
          setStatusMessage(t.contact.form.errorRateLimit);
        } else if (error.code === "duplicate") {
          setStatusMessage(t.contact.form.errorDuplicate);
        } else {
          setStatusMessage(t.contact.form.errorGeneric);
        }
      } else {
        setStatusMessage(t.contact.form.errorGeneric);
      }
    }
  };

  const isSubmitting = status === "submitting";

  return (
    <section
      id="contact"
      ref={ref}
      className={`band band-surface reveal${isVisible ? " is-visible" : ""}`}
    >
      <div className="wrap contact-grid">
        <div>
          <div className="section-kicker">
            <span className="section-index">{t.contact.index}</span>
            <span>{t.contact.label}</span>
          </div>
          <h2 className="section-heading">{t.contact.heading}</h2>
          <p className="section-intro">{t.contact.intro}</p>

          <div className="direct-list" aria-label={t.contact.directLabel}>
            <div className="direct-row">
              <a className="direct-value" href={`mailto:${EMAIL}`}>
                <Mail size={16} aria-hidden="true" />
                <span>{EMAIL}</span>
              </a>
              <button
                type="button"
                className={`copy-btn${copied ? " is-copied" : ""}`}
                onClick={handleCopyEmail}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? t.contact.copied : t.contact.copyEmail}</span>
              </button>
            </div>
            <div className="direct-row">
              <a className="direct-value" href={PHONE_HREF}>
                <Phone size={16} aria-hidden="true" />
                <span>{PHONE_DISPLAY}</span>
              </a>
            </div>
          </div>
        </div>

        <form id="inquiry" className="inquiry-form" onSubmit={handleSubmit}>
          <div className="inquiry-honeypot" aria-hidden="true">
            <label htmlFor="inquiry-website">Website</label>
            <input
              id="inquiry-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="inquiry-name">{t.contact.form.name}</label>
            <input
              id="inquiry-name"
              name="name"
              autoComplete="name"
              maxLength={120}
              placeholder={t.contact.form.namePlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="inquiry-email">{t.contact.form.email}</label>
            <input
              id="inquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              placeholder={t.contact.form.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field field-wide">
            <label htmlFor="inquiry-company">{t.contact.form.company}</label>
            <input
              id="inquiry-company"
              name="company"
              autoComplete="organization"
              maxLength={160}
              placeholder={t.contact.form.companyPlaceholder}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>

          <div className="field field-wide">
            <label htmlFor="inquiry-brief">{t.contact.form.brief}</label>
            <textarea
              id="inquiry-brief"
              name="brief"
              maxLength={3000}
              placeholder={t.contact.form.briefPlaceholder}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              required
            />
          </div>

          {status === "success" && statusMessage && (
            <p className="form-status form-status-success" role="status">
              {statusMessage}
            </p>
          )}

          {status === "error" && statusMessage && (
            <p className="form-status form-status-error" role="alert">
              {statusMessage}
            </p>
          )}

          <div className="form-footer">
            <p className="form-note">{t.contact.form.note}</p>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? t.contact.form.submitting : t.contact.form.submit}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
