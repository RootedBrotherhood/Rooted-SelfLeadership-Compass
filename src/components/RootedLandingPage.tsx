import React, { useEffect, useId, useState } from 'react';
import {
  detectInitialLandingLanguage,
  LANDING_COPY,
  LandingLanguage,
  persistLandingLanguage,
} from './landing/landingCopy';

export interface RootedLandingPageProps {
  initialLanguage?: 'de' | 'en';
  onLanguageChange?: (lang: 'de' | 'en') => void;
  onStartAsGuest: (lang: 'de' | 'en') => void;
  onCreateAccount: (lang: 'de' | 'en') => void;
  onSignIn: (lang: 'de' | 'en') => void;
}

export const RootedLandingPage: React.FC<RootedLandingPageProps> = ({
  initialLanguage,
  onLanguageChange,
  onStartAsGuest,
  onCreateAccount,
  onSignIn,
}) => {
  const [lang, setLang] = useState<LandingLanguage>(() =>
    detectInitialLandingLanguage(initialLanguage)
  );
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const privacyTitleId = useId();
  const privacyIntroId = useId();

  useEffect(() => {
    if (initialLanguage === 'de' || initialLanguage === 'en') {
      setLang((prev) => (prev === initialLanguage ? prev : initialLanguage));
    }
  }, [initialLanguage]);

  const copy = LANDING_COPY[lang];

  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.documentElement.lang = lang;
    document.title = copy.metaTitle;

    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', copy.metaDescription);
  }, [lang, copy.metaTitle, copy.metaDescription]);

  useEffect(() => {
    if (!isPrivacyOpen || typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPrivacyOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPrivacyOpen]);

  const handleSelectLanguage = (nextLang: LandingLanguage) => {
    setLang(nextLang);
    persistLandingLanguage(nextLang);
    onLanguageChange?.(nextLang);
  };

  return (
    <div
      className="min-h-screen w-full font-sans antialiased selection:bg-[var(--bg-accent-soft)] selection:text-[var(--text-main)]"
      style={{
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-main)',
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}
    >
      {/* Top Bar */}
      <header
        aria-label={copy.ariaHeaderNav}
        className="mx-auto flex w-full max-w-[42rem] items-center justify-between px-6 pt-6 pb-2 sm:px-8 sm:pt-10"
      >
        <span
          className="font-serif text-lg font-medium tracking-tight"
          style={{ color: 'var(--text-main)' }}
        >
          {copy.eyebrow}
        </span>

        <div
          role="group"
          aria-label={copy.ariaChooseLanguage}
          className="inline-flex items-center rounded-[var(--radius-btn)] p-0.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span className="sr-only" aria-live="polite">
            {copy.ariaCurrentLanguage}
          </span>
          <button
            type="button"
            onClick={() => handleSelectLanguage('de')}
            aria-pressed={lang === 'de'}
            lang="de"
            className="min-h-[44px] min-w-[44px] px-3 text-xs font-medium tracking-wide rounded-[calc(var(--radius-btn)-2px)] transition-colors motion-reduce:transition-none cursor-pointer"
            style={{
              backgroundColor: lang === 'de' ? 'var(--bg-card)' : 'transparent',
              color: lang === 'de' ? 'var(--text-main)' : 'var(--text-muted)',
              boxShadow: lang === 'de' ? '0 1px 2px rgba(0, 0, 0, 0.06)' : 'none',
            }}
          >
            {copy.languageToggleDe}
          </button>
          <span
            aria-hidden="true"
            className="text-xs select-none"
            style={{ color: 'var(--border-strong)' }}
          >
            {copy.languageSeparator}
          </span>
          <button
            type="button"
            onClick={() => handleSelectLanguage('en')}
            aria-pressed={lang === 'en'}
            lang="en"
            className="min-h-[44px] min-w-[44px] px-3 text-xs font-medium tracking-wide rounded-[calc(var(--radius-btn)-2px)] transition-colors motion-reduce:transition-none cursor-pointer"
            style={{
              backgroundColor: lang === 'en' ? 'var(--bg-card)' : 'transparent',
              color: lang === 'en' ? 'var(--text-main)' : 'var(--text-muted)',
              boxShadow: lang === 'en' ? '0 1px 2px rgba(0, 0, 0, 0.06)' : 'none',
            }}
          >
            {copy.languageToggleEn}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[42rem] px-6 sm:px-8">
        {/* Section 1 — Hero */}
        <section className="relative py-16 sm:py-24 animate-fade-in motion-reduce:animate-none">
          {/* Single subtle compass emblem */}
          <div className="mb-8 flex items-center" aria-hidden="true">
            <svg
              viewBox="0 0 64 64"
              className="h-12 w-12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="1.25"
                style={{ color: 'var(--accent)', opacity: 0.35 }}
              />
              <circle
                cx="32"
                cy="32"
                r="18"
                stroke="currentColor"
                strokeWidth="1"
                style={{ color: 'var(--accent)', opacity: 0.2 }}
              />
              <line
                x1="32"
                y1="10"
                x2="32"
                y2="54"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                style={{ color: 'var(--accent)', opacity: 0.45 }}
              />
              <line
                x1="16"
                y1="32"
                x2="48"
                y2="32"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                style={{ color: 'var(--accent)', opacity: 0.25 }}
              />
              <circle
                cx="32"
                cy="32"
                r="2.5"
                fill="currentColor"
                style={{ color: 'var(--accent)', opacity: 0.7 }}
              />
            </svg>
          </div>

          <p
            className="text-xs font-medium uppercase tracking-[0.14em]"
            style={{ color: 'var(--accent)' }}
          >
            {copy.eyebrow}
          </p>

          <h1
            className="mt-3 font-serif text-3xl sm:text-5xl font-normal leading-[1.15] tracking-tight"
            style={{ color: 'var(--text-main)' }}
          >
            {copy.headline}
          </h1>

          <p
            className="mt-6 text-base sm:text-lg leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            {copy.lead}
          </p>

          <div className="mt-10 flex flex-col items-start gap-4">
            <button
              type="button"
              onClick={() => onStartAsGuest(lang)}
              className="rooted-btn-primary min-h-[48px] w-full sm:w-auto px-7 py-3.5 text-base font-medium motion-reduce:transition-none cursor-pointer"
            >
              {copy.primaryCta}
            </button>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 pt-1">
              <button
                type="button"
                onClick={() => onCreateAccount(lang)}
                className="min-h-[44px] inline-flex items-center text-sm font-medium underline underline-offset-4 transition-colors motion-reduce:transition-none cursor-pointer"
                style={{
                  color: 'var(--text-muted)',
                  textDecorationColor: 'var(--border-strong)',
                }}
              >
                {copy.createAccountLink}
              </button>

              <button
                type="button"
                onClick={() => onSignIn(lang)}
                className="min-h-[44px] inline-flex items-center text-sm font-normal underline underline-offset-4 transition-colors motion-reduce:transition-none cursor-pointer"
                style={{
                  color: 'var(--text-muted)',
                  textDecorationColor: 'var(--border-subtle)',
                }}
              >
                {copy.signInLink}
              </button>
            </div>
          </div>
        </section>

        {/* Section 2 — Was Rooted ist / What Rooted is */}
        <section
          className="py-16 sm:py-24"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <h2
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight"
            style={{ color: 'var(--text-main)' }}
          >
            {copy.whatRootedIsTitle}
          </h2>

          <div className="mt-6 space-y-5 text-base sm:text-[1.0625rem] leading-relaxed">
            {copy.whatRootedIsParagraphs.map((paragraph, index) => (
              <p
                key={index}
                style={{
                  color: index === 0 ? 'var(--text-main)' : 'var(--text-muted)',
                }}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* Section 3 — Wie es funktioniert / How it works */}
        <section
          className="py-16 sm:py-24"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <h2
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight"
            style={{ color: 'var(--text-main)' }}
          >
            {copy.howItWorksTitle}
          </h2>

          <ol className="mt-8 space-y-6">
            {copy.howItWorksSteps.map((step) => (
              <li
                key={step.number}
                className="rooted-card p-5 sm:p-6 flex items-baseline gap-4"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <span
                  className="font-serif text-lg font-medium shrink-0"
                  style={{ color: 'var(--accent)' }}
                >
                  {step.number}
                </span>
                <div>
                  <h3
                    className="font-serif text-lg sm:text-xl font-normal"
                    style={{ color: 'var(--text-main)' }}
                  >
                    {step.title}
                  </h3>
                  <p
                    className="mt-1 text-sm sm:text-base leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {step.question}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <p
            className="mt-8 text-base sm:text-[1.0625rem] leading-relaxed font-serif italic"
            style={{ color: 'var(--text-muted)' }}
          >
            {copy.howItWorksClosing}
          </p>
        </section>

        {/* Section 4 — Für wen / Who it is for */}
        <section
          className="py-16 sm:py-24"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <h2
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight"
            style={{ color: 'var(--text-main)' }}
          >
            {copy.whoItIsForTitle}
          </h2>

          <p
            className="mt-6 text-base sm:text-[1.0625rem] leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            {copy.whoItIsForText}
          </p>
        </section>

        {/* Section 5 — FAQ & Footer */}
        <section
          className="py-16 sm:py-24"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          <h2
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight"
            style={{ color: 'var(--text-main)' }}
          >
            {copy.faqTitle}
          </h2>

          <dl className="mt-8 space-y-8">
            {copy.faqItems.map((item, idx) => (
              <div key={idx} className="space-y-2">
                <dt
                  className="font-sans text-base font-semibold"
                  style={{ color: 'var(--text-main)' }}
                >
                  {item.question}
                </dt>
                <dd
                  className="text-sm sm:text-base leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>

          <footer
            aria-label={copy.ariaFooterNav}
            className="mt-16 pt-8 flex items-center justify-between text-sm"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            <span
              className="font-serif tracking-tight"
              style={{ color: 'var(--text-soft)' }}
            >
              {copy.eyebrow}
            </span>

            <button
              type="button"
              onClick={() => setIsPrivacyOpen(true)}
              aria-expanded={isPrivacyOpen}
              aria-haspopup="dialog"
              className="min-h-[44px] px-2 inline-flex items-center text-sm underline underline-offset-4 transition-colors motion-reduce:transition-none cursor-pointer"
              style={{
                color: 'var(--text-muted)',
                textDecorationColor: 'var(--border-strong)',
              }}
            >
              {copy.footerPrivacyLink}
            </button>
          </footer>
        </section>
      </main>

      {/* Honest Privacy & Data Handling Sheet / Modal */}
      {isPrivacyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: 'rgba(26, 26, 25, 0.45)' }}
          onClick={() => setIsPrivacyOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={privacyTitleId}
            aria-describedby={privacyIntroId}
            className="rooted-card w-full max-w-[38rem] max-h-[85vh] overflow-y-auto p-6 sm:p-8"
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-main)',
              borderColor: 'var(--border-strong)',
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id={privacyTitleId}
                className="font-serif text-xl sm:text-2xl font-normal"
                style={{ color: 'var(--text-main)' }}
              >
                {copy.privacyModal.title}
              </h2>
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(false)}
                aria-label={copy.privacyModal.ariaClose}
                className="rooted-btn-secondary min-h-[44px] px-3.5 text-xs font-medium shrink-0 motion-reduce:transition-none cursor-pointer"
              >
                {copy.privacyModal.closeLabel}
              </button>
            </div>

            <p
              id={privacyIntroId}
              className="mt-4 text-sm sm:text-base leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              {copy.privacyModal.intro}
            </p>

            <div className="mt-6 space-y-5">
              {copy.privacyModal.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-[var(--radius-btn)]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <h3
                    className="text-sm font-semibold"
                    style={{ color: 'var(--text-main)' }}
                  >
                    {item.heading}
                  </h3>
                  <p
                    className="mt-1.5 text-xs sm:text-sm leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RootedLandingPage;
