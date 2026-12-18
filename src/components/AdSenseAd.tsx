import React, { useState, useEffect } from 'react';
import { checkAdPlacementAllowed, cleanupAdArtifacts } from '../utils/adPolicy';
import { hasAdvertisingConsent, CONSENT_EVENT_NAME } from '../utils/cookieConsent';
import { useApp } from '../context/AppContext';

interface AdSenseAdProps {
  slot?: string;
  client?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  responsive?: boolean;
  className?: string;
  label?: string;
  articleStatus?: string;
  adPlacementKey?: string;
}

const DEFAULT_ADSENSE_CLIENT = 'ca-pub-2513423020167554';

function isValidAdSlot(slot?: string): boolean {
  if (!slot) return false;
  const trimmed = slot.trim();
  // Reject placeholder/sequential dummy IDs and non-numeric labels
  if (trimmed === '9876543210' || trimmed === '5544332211' || trimmed === '1234567890') {
    return false;
  }
  return /^\d{8,14}$/.test(trimmed);
}

function ensureAdSenseScriptLoaded(clientId: string) {
  if (typeof window === 'undefined') return;
  const existingScript = document.querySelector(
    'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );
  if (!existingScript) {
    const script = document.createElement('script');
    script.id = 'google-adsense-script';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
    document.head.appendChild(script);
  }
}

export const AdSenseAd: React.FC<AdSenseAdProps> = ({
  slot,
  client,
  format = 'auto',
  responsive = true,
  className = '',
  label = 'Advertisement',
  articleStatus = 'published',
}) => {
  const { settings, currentView } = useApp();
  const effectiveClient = client || settings.adClientPubId || DEFAULT_ADSENSE_CLIENT;
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
  const allowCheck = checkAdPlacementAllowed(currentPath, currentView, articleStatus);
  const [hasConsent, setHasConsent] = useState<boolean>(() => hasAdvertisingConsent());
  const validSlot = isValidAdSlot(slot);

  // Listen to cookie consent updates in real time
  useEffect(() => {
    const handleConsentChange = () => {
      const consentNow = hasAdvertisingConsent();
      setHasConsent(consentNow);
      if (!consentNow) {
        cleanupAdArtifacts();
      }
    };

    window.addEventListener(CONSENT_EVENT_NAME, handleConsentChange);
    window.addEventListener('storage', handleConsentChange);

    return () => {
      window.removeEventListener(CONSENT_EVENT_NAME, handleConsentChange);
      window.removeEventListener('storage', handleConsentChange);
    };
  }, []);

  const isEnabled = settings.adsenseEnabled !== false;

  useEffect(() => {
    if (!allowCheck.isAllowed || !isEnabled) {
      cleanupAdArtifacts();
      return;
    }

    if (typeof window !== 'undefined') {
      ensureAdSenseScriptLoaded(effectiveClient);
    }

    if (validSlot && hasConsent && typeof window !== 'undefined') {
      try {
        const adsbygoogle = (window as unknown as { adsbygoogle?: unknown[] }).adsbygoogle;
        if (adsbygoogle) {
          adsbygoogle.push({});
        }
      } catch (err) {
        console.debug('AdSense placement note:', err);
      }
    }
  }, [allowCheck.isAllowed, hasConsent, isEnabled, effectiveClient, validSlot]);

  // Strict Policy: Only render manual <ins> ad slots when permitted, consented, enabled,
  // and backed by a real numeric AdSense slot ID. Otherwise rely on Auto Ads without empty boxes.
  if (!allowCheck.isAllowed || !hasConsent || !isEnabled || !validSlot) {
    return null;
  }

  return (
    <div className={`my-8 p-3 bg-slate-50/80 border border-slate-200 rounded-2xl text-center overflow-hidden ${className}`}>
      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-2">{label}</span>
      <ins
        className="adsbygoogle block w-full text-center"
        style={{ display: 'block' }}
        data-ad-client={effectiveClient}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? 'true' : 'false'}
      />
    </div>
  );
};

export default AdSenseAd;
