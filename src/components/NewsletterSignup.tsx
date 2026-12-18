import React, { useState } from 'react';
import { Mail, ArrowRight, CheckCircle2, AlertCircle, ShieldCheck, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NewsletterPreferences } from '../types';

interface NewsletterSignupProps {
  variant?: 'footer' | 'inline' | 'compact';
  onSubscribed?: (email: string) => void;
  className?: string;
}

export const NewsletterSignup: React.FC<NewsletterSignupProps> = ({
  onSubscribed,
  className = '',
}) => {
  const { currentUser, subscribeToNewsletter, newsletterSubscribers } = useApp();

  const [email, setEmail] = useState<string>(() => currentUser?.email || '');
  const [preferences, setPreferences] = useState<NewsletterPreferences>({
    newSurveys: true,
    platformUpdates: true,
    weeklyDigest: false,
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    subscribedEmail: string;
    message: string;
    isAlreadySubscribed?: boolean;
  } | null>(null);

  const verifiedSubscribersCount = newsletterSubscribers.length;

  const handleTogglePref = (key: keyof NewsletterPreferences) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.newSurveys && !next.platformUpdates && !next.weeklyDigest) {
        return prev;
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMessage('Please enter your email address to receive alerts.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      setErrorMessage('Please provide a valid email format (e.g., alex@domain.com).');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await subscribeToNewsletter(trimmed, preferences);
      if (res.success) {
        setSuccessInfo({
          subscribedEmail: trimmed,
          message: res.message,
          isAlreadySubscribed: res.isAlreadySubscribed,
        });
        if (onSubscribed) {
          onSubscribed(trimmed);
        }
      } else {
        setErrorMessage(res.message || 'Unable to subscribe at this time. Please try again.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred. Please check your connection and retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSuccessInfo(null);
    setErrorMessage(null);
    setEmail('');
  };

  return (
    <div
      id="newsletter-signup-card"
      className={`rounded-md border border-stone-800 bg-[#1C1917] text-stone-100 p-6 sm:p-8 ${className}`}
    >
      {successInfo ? (
        <div
          id="newsletter-signup-success-view"
          className="flex flex-col items-center text-center py-4 sm:py-6"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400 mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-emerald-400 mb-2">
            {successInfo.isAlreadySubscribed ? 'Preferences Updated' : 'Subscription Confirmed'}
          </p>

          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white tracking-tight">
            {successInfo.isAlreadySubscribed
              ? 'Your Alert Preferences Are Active'
              : 'You Are on the Priority Survey Alert List'}
          </h3>

          <p className="text-stone-300 text-sm max-w-lg mt-2 leading-relaxed">
            We linked <span className="font-semibold text-white underline">{successInfo.subscribedEmail}</span>.
            Whenever new brand questionnaires or editorial briefings publish, you will receive timely notifications.
          </p>

          <p className="mt-4 text-xs font-mono text-stone-400">
            {[
              preferences.newSurveys ? 'New Survey Alerts' : null,
              preferences.platformUpdates ? 'Platform Updates' : null,
              preferences.weeklyDigest ? 'Weekly Digest' : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>

          <div className="mt-6">
            <button
              type="button"
              id="newsletter-subscribe-another-btn"
              onClick={handleResetForm}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-stone-200 hover:text-white bg-stone-800 hover:bg-stone-700 border border-stone-700 rounded-md transition-colors cursor-pointer"
            >
              Register Another Email
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-10">
          {/* Left Column: Heading & Value Proposition */}
          <div className="max-w-xl space-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono uppercase tracking-[0.14em] text-stone-400">
              <span className="text-amber-400 font-semibold">Research Dispatch</span>
              <span>·</span>
              <span>
                {verifiedSubscribersCount > 0
                  ? `${verifiedSubscribersCount.toLocaleString()} Subscribers`
                  : 'Free Email Alerts'}
              </span>
            </div>

            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white tracking-tight leading-snug">
              Get New Survey Alerts &amp; Editorial Updates
            </h3>

            <p className="text-stone-300 text-sm leading-relaxed">
              Receive notifications when paid brand questionnaires launch and stay updated on new independent consumer benchmarks and payout enhancements.
            </p>

            {/* Preference Toggles */}
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                id="pref-survey-alerts-label"
                onClick={() => handleTogglePref('newSurveys')}
                className={`min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-md border transition-colors cursor-pointer ${
                  preferences.newSurveys
                    ? 'bg-[#1E3A8A]/30 border-[#60A5FA]/50 text-white font-medium'
                    : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-stone-200'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-sm flex items-center justify-center border ${
                    preferences.newSurveys
                      ? 'bg-[#1E3A8A] border-[#60A5FA] text-white'
                      : 'border-stone-600 bg-stone-950'
                  }`}
                >
                  {preferences.newSurveys && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>New Survey Alerts</span>
              </button>

              <button
                type="button"
                id="pref-platform-updates-label"
                onClick={() => handleTogglePref('platformUpdates')}
                className={`min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-md border transition-colors cursor-pointer ${
                  preferences.platformUpdates
                    ? 'bg-[#1E3A8A]/30 border-[#60A5FA]/50 text-white font-medium'
                    : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-stone-200'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-sm flex items-center justify-center border ${
                    preferences.platformUpdates
                      ? 'bg-[#1E3A8A] border-[#60A5FA] text-white'
                      : 'border-stone-600 bg-stone-950'
                  }`}
                >
                  {preferences.platformUpdates && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>Platform Updates</span>
              </button>

              <button
                type="button"
                id="pref-weekly-digest-label"
                onClick={() => handleTogglePref('weeklyDigest')}
                className={`min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-md border transition-colors cursor-pointer ${
                  preferences.weeklyDigest
                    ? 'bg-[#1E3A8A]/30 border-[#60A5FA]/50 text-white font-medium'
                    : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-stone-200'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded-sm flex items-center justify-center border ${
                    preferences.weeklyDigest
                      ? 'bg-[#1E3A8A] border-[#60A5FA] text-white'
                      : 'border-stone-600 bg-stone-950'
                  }`}
                >
                  {preferences.weeklyDigest && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>Weekly Digest</span>
              </button>
            </div>
          </div>

          {/* Right Column: Responsive Email Box + Button (Stacks on mobile, row on sm+) */}
          <div className="w-full lg:max-w-md shrink-0">
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1 min-w-0">
                  <div className="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-stone-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="newsletter-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="you@domain.com"
                    aria-label="Email address for survey alerts and platform updates"
                    required
                    disabled={isSubmitting}
                    className={`w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-stone-950 text-white text-sm placeholder-stone-500 rounded-md border focus:outline-none transition-colors ${
                      errorMessage
                        ? 'border-rose-500 focus:border-rose-400'
                        : 'border-stone-700 focus:border-[#60A5FA]'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  id="newsletter-submit-btn"
                  disabled={isSubmitting}
                  className="min-h-[44px] px-5 py-2.5 bg-white hover:bg-stone-200 text-[#141413] text-sm font-semibold rounded-md transition-colors flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  {isSubmitting ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-stone-400 border-t-stone-900 rounded-full animate-spin" />
                      <span>Subscribing...</span>
                    </span>
                  ) : (
                    <>
                      <span>Subscribe</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {errorMessage && (
                <div
                  id="newsletter-error-message"
                  className="flex items-center gap-1.5 text-xs text-rose-300 font-medium bg-rose-950/50 border border-rose-800/60 px-3 py-2 rounded-md"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-stone-400 pt-0.5">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Zero spam · Unsubscribe anytime</span>
                </span>
                <span className="text-stone-500 hidden sm:inline">Free service</span>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
