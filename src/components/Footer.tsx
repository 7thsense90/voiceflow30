import React from 'react';
import { Link } from './Link';
import { NewsletterSignup } from './NewsletterSignup';
import { ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="main-app-footer" className="bg-[#141413] border-t border-stone-800 text-stone-400 mt-16 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <NewsletterSignup />
      </div>

      <div className="border-t border-stone-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-col">
                <span className="font-serif font-semibold text-white text-xl tracking-tight">
                  Voice Flow 360
                </span>
                <span className="text-xs text-stone-400 mt-1">
                  Independent Consumer Research &amp; Participant Panel
                </span>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-stone-400 max-w-sm">
                Independent consumer research studies, structured product evaluations, and verified participant rewards built on transparent methodology.
              </p>

              <p className="text-xs text-stone-500">
                HTTPS Encrypted · Global Payouts · Transparent Editorial Standards
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-white tracking-wide mb-3.5">
                Research &amp; Participation
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <Link
                    id="footer-nav-brand-case-studies-landing-btn"
                    to="/brand-case-studies"
                    className="inline-block py-1 text-stone-200 hover:text-white transition-colors font-medium"
                  >
                    Brand Case Studies
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-start-earning-btn"
                    to="/start-earning"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Research Studies
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-how-to-earn-btn"
                    to="/how-to-earn"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    How Research Studies Work
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-brand-directory-btn"
                    to="/brand-directory"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Brand Directory
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-product-reviews-btn"
                    to="/product-reviews"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Public Product Reviews
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-referrals-btn"
                    to="/referrals"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Referral Program
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-rewards-policy-btn"
                    to="/rewards-and-withdrawals"
                    className="inline-block py-1 text-stone-200 hover:text-white transition-colors font-medium"
                  >
                    Rewards &amp; Withdrawals
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-white tracking-wide mb-3.5">
                Editorial &amp; Brands
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <Link
                    id="footer-nav-brand-research-studies-btn"
                    to="/brand-research-studies"
                    className="inline-block py-1 text-stone-200 hover:text-white transition-colors font-medium"
                  >
                    Brand Research Studies
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-research-methodology-btn"
                    to="/research-methodology"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Research Methodology
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-for-brands-btn"
                    to="/for-brands"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    For Brands (Market Research)
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-brand-insights-btn"
                    to="/brand-insights"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Brand Insights &amp; Studies
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-brand-case-studies-btn"
                    to="/brand-case-studies"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Enterprise Case Studies
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-white tracking-wide mb-3.5">
                Company &amp; Legal
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm">
                <li>
                  <Link
                    id="footer-nav-about-btn"
                    to="/about"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    About Voice Flow 360
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-news-btn"
                    to="/news"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    News &amp; Updates
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-faq-btn"
                    to="/faq"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-contact-btn"
                    to="/contact"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Contact Support
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-privacy-btn"
                    to="/privacy"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-terms-btn"
                    to="/terms"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-earnings-disclaimer-btn"
                    to="/earnings-disclaimer"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Earnings Disclaimer
                  </Link>
                </li>
                <li>
                  <Link
                    id="footer-nav-sitemap-btn"
                    to="/sitemap-directory"
                    className="inline-block py-1 hover:text-white transition-colors"
                  >
                    Site Directory
                  </Link>
                </li>
                <li>
                  <a
                    id="footer-nav-xml-sitemap-btn"
                    href="https://voiceflow360.com/sitemap.xml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 py-1 hover:text-white transition-colors"
                  >
                    <span>XML Sitemap</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-800 bg-[#0D0D0C] py-6 text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            © {currentYear} Voice Flow 360 Inc. All rights reserved.
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <Link to="/privacy" className="hover:text-stone-300 transition-colors py-1">Privacy</Link>
            <Link to="/terms" className="hover:text-stone-300 transition-colors py-1">Terms</Link>
            <Link to="/rewards-and-withdrawals" className="hover:text-stone-300 transition-colors py-1">Rewards Policy</Link>
            <Link to="/research-methodology" className="hover:text-stone-300 transition-colors py-1">Methodology</Link>
            <Link to="/contact" className="hover:text-stone-300 transition-colors py-1">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
