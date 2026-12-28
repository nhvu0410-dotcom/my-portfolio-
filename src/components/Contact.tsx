import { useEffect, useState, type FormEvent } from "react";
import { Check, Copy, Mail, Phone } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { useLanguage } from "../i18n/LanguageContext";

const EMAIL = "nhv0410@gmail.com";
const PHONE_DISPLAY = "+84 327 151 625";
const PHONE_HREF = "tel:+84327151625";

interface ContactProps {
  suggestedBrief: string;
}

export function Contact({ suggestedBrief }: ContactProps) {
  const { t } = useLanguage();
  const { ref, isVisible } = useReveal<HTMLElement>();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [brief, setBrief] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (suggestedBrief && brief.trim() === "") {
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = `${t.contact.form.subjectPrefix}${name.trim()}`;
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Company: ${company.trim() || t.contact.form.independentClient}`,
      "",
      brief.trim(),
    ].join("\r\n");

    window.location.href =
      `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;
  };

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
          <div className="field">
            <label htmlFor="inquiry-name">{t.contact.form.name}</label>
            <input
              id="inquiry-name"
              name="name"
              autoComplete="name"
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

          <div className="form-footer">
            <p className="form-note">{t.contact.form.note}</p>
            <button type="submit" className="btn btn-primary">
              {t.contact.form.submit}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
