import React from 'react';
import { useApp } from '../context/AppContext';
import { getPathForView } from '../utils/routes';
import {
  LayoutDashboard,
  FileQuestion,
  HelpCircle,
  Zap,
  Gift,
  Building2,
  BarChart3,
  User as UserIcon,
  Shield,
  Sparkles,
  Coins,
  Wallet,
  ChevronRight,
  LogOut,
  X,
  Compass,
  Info,
  BookOpen,
  Megaphone,
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const {
    currentUser,
    currentView,
    setCurrentView,
    campaigns,
    responses,
    settings,
    logout,
  } = useApp();

  // Strictly enforce that unauthenticated customers never see the member sidebar
  if (!currentUser) {
    return null;
  }

  const userResponses = currentUser
    ? responses.filter((r) => r.userId === currentUser.id)
    : [];

  const availableCampaignsCount = campaigns.filter(
    (c) => c.status === 'active' && !userResponses.some((r) => r.campaignId === c.id)
  ).length;

  const quizzesCount = campaigns.filter(
    (c) => c.status === 'active' && c.category === 'quizzes' && !userResponses.some((r) => r.campaignId === c.id)
  ).length;

  // Main Portal Pages
  const portalPages = [
    {
      id: 'brand-case-studies',
      label: 'Brand Case Studies',
      icon: BookOpen,
      badge: 'Case Studies',
      highlight: false,
    },
    {
      id: 'dashboard',
      label: 'Research Studies',
      icon: LayoutDashboard,
      badge: 'Studies',
      highlight: true,
    },
    {
      id: 'for-brands',
      label: 'For Brands',
      icon: Building2,
      badge: null,
      highlight: false,
    },
    {
      id: 'earnings',
      label: 'Participation and Rewards',
      icon: Wallet,
      badge: currentUser ? `${currentUser.coinBalance.toLocaleString()} pts` : 'New',
      highlight: false,
    },
    {
      id: 'referrals',
      label: 'Referral Program',
      icon: Gift,
      badge: '+300',
      highlight: false,
    },
    {
      id: 'how-to-earn',
      label: 'How Studies Work',
      icon: BookOpen,
      badge: 'Guide',
      highlight: false,
    },
    {
      id: 'brand-insights',
      label: 'Brand Insights',
      icon: BarChart3,
      badge: null,
      highlight: false,
    },
    {
      id: 'news-updates',
      label: 'News & Updates',
      icon: Megaphone,
      badge: 'New',
      highlight: false,
    },
    {
      id: 'about-voiceflow',
      label: 'About Voice Flow 360',
      icon: Info,
      badge: null,
      highlight: false,
    },
    {
      id: 'faq',
      label: 'Help & FAQ',
      icon: HelpCircle,
      badge: null,
      highlight: false,
    },
  ];

  const earnActivities = [
    {
      id: 'surveys',
      label: 'Research Studies',
      icon: FileQuestion,
      badge: availableCampaignsCount > 0 ? `${availableCampaignsCount}` : null,
    },
    {
      id: 'quizzes',
      label: 'Trivia Quizzes',
      icon: HelpCircle,
      badge: quizzesCount > 0 ? `${quizzesCount}` : null,
    },
    {
      id: 'activities',
      label: 'Daily Drops',
      icon: Zap,
      badge: 'Daily',
    },
    {
      id: 'brand-directory',
      label: 'Brand Directory',
      icon: Building2,
      badge: null,
    },
    {
      id: 'rewards',
      label: 'Rewards & Redemption',
      icon: Coins,
      badge: null,
    },
  ];

  const handleNavClick = (viewId: string) => {
    setCurrentView(viewId);
    if (onClose) onClose();
  };

  const isCurrentActive = (id: string) => {
    if (id === 'brand-case-studies' && (currentView === 'brand-case-studies' || currentView === 'landing' || currentView === 'case-studies')) return true;
    if (id === 'for-brands' && currentView === 'for-brands') return true;
    if (id === 'dashboard' && (currentView === 'dashboard' || currentView === 'start-earning')) return true;
    if (id === 'how-to-earn' && currentView === 'how-to-earn') return true;
    if (id === 'brand-insights' && currentView === 'brand-insights') return true;
    if (id === 'news-updates' && (currentView === 'news-updates' || currentView === 'news')) return true;
    if (id === 'about-voiceflow' && (currentView === 'about-voiceflow' || currentView === 'about')) return true;
    if (id === 'surveys' && (currentView === 'surveys' || currentView === 'chat')) return true;
    if (id === 'quizzes' && currentView === 'quizzes') return true;
    if (id === 'activities' && currentView === 'activities') return true;
    if (
      (id === 'referrals' || id === 'referral-earning' || id === 'referrel-eraning') &&
      (currentView === 'referrals' || currentView === 'referral-program' || currentView === 'referral-earning' || currentView === 'referrel-eraning' || currentView === 'invite')
    )
      return true;
    if (id === 'brand-directory' && (currentView === 'brand-directory' || currentView === 'brand-detail')) return true;
    if ((id === 'earnings' || id === 'rewards') && (currentView === 'earnings' || currentView === 'my-earnings' || currentView === 'rewards')) return true;
    if (id === 'profile' && currentView === 'profile') return true;
    return false;
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[85vw] bg-[#F8F7F4] border-r border-stone-200 flex flex-col justify-between p-4 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        } lg:static lg:z-auto lg:h-[calc(100vh-4rem)] lg:sticky lg:top-16`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto pr-1">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2 pt-2 pb-4 border-b border-stone-200">
            <a
              href="/start-earning"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('dashboard');
              }}
              className="flex items-center gap-3 text-left group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-md bg-[#1E3A8A] flex items-center justify-center text-white font-serif font-semibold text-base">
                VF
              </div>
              <div>
                <h2 className="font-serif text-base font-semibold text-[#141413] tracking-tight">
                  Voice Flow 360
                </h2>
                <p className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                  Member Portal
                </p>
              </div>
            </a>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-stone-500 hover:text-[#141413] hover:bg-stone-200/60 rounded-md lg:hidden cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Section: 5 Core Portal Pages */}
          <div className="mt-4 space-y-1">
            <div className="px-3 py-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              Portal Pages
            </div>

            {portalPages.map((item) => {
              const active = isCurrentActive(item.id);
              const Icon = item.icon;
              const href = getPathForView(item.id);

              return (
                <a
                  key={item.id}
                  id={item.id === 'referrals' ? 'side-nav-referrel-eraning' : `side-nav-${item.id}`}
                  data-testid={item.id === 'referrals' ? 'tab-referrel-eraning' : undefined}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors text-left group cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A] text-white'
                      : item.highlight
                      ? 'bg-white text-[#1E3A8A] hover:bg-stone-100 border border-stone-200'
                      : 'text-stone-700 hover:bg-white hover:text-[#141413]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                        active
                          ? 'bg-white/15 text-white'
                          : item.highlight
                          ? 'bg-[#1E3A8A]/10 text-[#1E3A8A]'
                          : 'text-stone-500 group-hover:text-[#1E3A8A]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 stroke-[2.2]" />
                    </div>
                    <span className="tracking-tight">{item.label}</span>
                    {item.id === 'referrals' && <span className="sr-only">Referral Earning</span>}
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] font-mono font-semibold tabular-nums ${
                        active ? 'text-blue-200' : 'text-stone-500'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}
          </div>

          {/* Section: Earning Activities & Directory */}
          <div className="mt-4 space-y-1 pt-3 border-t border-slate-200/60">
            <div className="px-3 py-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              Earn &amp; Rewards
            </div>

            {earnActivities.map((item) => {
              const active = isCurrentActive(item.id);
              const Icon = item.icon;
              const href = getPathForView(item.id);

              return (
                <a
                  key={item.id}
                  id={`side-nav-${item.id}`}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`w-full min-h-[40px] flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors text-left group cursor-pointer ${
                    active
                      ? 'bg-white text-[#141413] border border-stone-200 font-semibold'
                      : 'text-stone-600 hover:bg-white hover:text-[#141413]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center ${
                        active
                          ? 'bg-[#1E3A8A]/10 text-[#1E3A8A]'
                          : 'text-stone-400 group-hover:text-[#1E3A8A]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="tracking-tight">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="text-[10px] font-mono font-semibold text-stone-500">
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}

            {/* Admin Command Center Link if user is Admin */}
            {currentUser?.role === 'admin' && (
              <div className="pt-2 border-t border-stone-200 mt-2">
                <button
                  id="side-nav-admin"
                  onClick={() => handleNavClick('admin')}
                  className={`w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-md text-xs font-semibold transition-colors text-left cursor-pointer ${
                    currentView === 'admin'
                      ? 'bg-[#1E3A8A] text-white'
                      : 'text-[#1E3A8A] bg-white border border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4" />
                    <span>Admin Command Center</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-3 border-t border-stone-200 space-y-2.5">
          {currentUser ? (
            <div className="flex items-center justify-between bg-white rounded-md p-2.5 border border-stone-200">
              <button
                onClick={() => handleNavClick('profile')}
                className="flex items-center gap-2 min-w-0 text-left flex-1 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-md bg-[#1E3A8A] text-white font-semibold text-xs flex items-center justify-center shrink-0">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#141413] truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] font-mono text-stone-600 flex items-center gap-1 tabular-nums">
                    <Coins className="w-3 h-3 text-amber-600" />
                    <span>{currentUser.coinBalance.toLocaleString()} coins</span>
                  </p>
                </div>
              </button>

              <button
                onClick={logout}
                title="Sign Out"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleNavClick('login')}
              className="w-full min-h-[44px] py-2.5 bg-[#1E3A8A] hover:bg-[#1E40AF] text-white font-semibold text-xs rounded-md transition-colors cursor-pointer"
            >
              Sign In / Register
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

