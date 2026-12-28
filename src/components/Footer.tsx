import { useLanguage } from "../i18n/LanguageContext";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-id">
          <strong>Nguyen Hoang Vu</strong>
          <span>{t.footer.credential}</span>
        </div>

        <div className="footer-links">
          <a href="mailto:nhv0410@gmail.com">nhv0410@gmail.com</a>
          <a href="tel:+84327151625">+84 327 151 625</a>
          <span>{t.footer.rights}</span>
        </div>
      </div>
    </footer>
  );
}
