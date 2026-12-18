import { createPortal } from 'react-dom';
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Link } from './Link';
import {
  Coins,
  Bell,
  User as UserIcon,
  Shield,
  LogOut,
  LayoutDashboard,
  Gift,
  Menu,
  FileQuestion,
  Building2,
  BarChart3,
  HelpCircle,
  BookOpen,
  Megaphone,
  Info,
  X,
  Star,
  ArrowRight,
} from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const {
    currentUser,
    notifications,
    currentView,
    setCurrentView,
    logout,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isSidebarDrawerOpen, setIsSidebarDrawerOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const userNotifications = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id)
    : [];
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSidebarDrawerOpen(false);
        setIsProfileOpen(false);
        setIsNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navItems = [
    {
      id: 'desktop-nav-home',
      to: '/brand-case-studies',
      label: 'Case Studies',
      active: currentView === 'brand-case-studies' || currentView === 'landing' || currentView === 'case-studies',
    },
    {
      id: 'desktop-nav-research-insights',
      to: '/brand-research-studies',
      label: 'Research',
      active:
        currentView === 'brand-research-studies' ||
        currentView === 'brand-research-study-detail' ||
        currentView === 'brand-insights' ||
        currentView === 'research-methodology',
    },
    {
      id: 'desktop-nav-product-reviews',
      to: '/product-reviews',
      label: 'Reviews',
      active: currentView === 'product-reviews' || currentView === 'public-product-reviews',
    },
    {
      id: 'desktop-nav-for-brands',
      to: '/for-brands',
      label: 'For Brands',
      active: currentView === 'for-brands',
    },
    {
      id: 'desktop-nav-rewards',
      to: '/rewards',
      label: 'Rewards',
      active: currentView === 'rewards' || currentView === 'rewards-and-withdrawals',
    },
  ];

  return (
    <header className="sticky top-0 z-30 w-full bg-[#F8F7F4]/95 backdrop-blur-md border-b border-stone-200 transition-colors supports-[padding-top:env(safe-area-inset-top)]:pt-[env(safe-area-inset-top)]">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 lg:h-16 gap-4 lg:gap-8 min-w-0">
          {/* Zone 1: Mobile Menu Trigger + Clean Single-Element Brand Wordmark */}
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <button
              id="sidebar-menu-toggle-btn"
              type="button"
              onClick={() => {
                if (onToggleSidebar) onToggleSidebar();
                setIsSidebarDrawerOpen(!isSidebarDrawerOpen);
              }}
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-lg text-stone-700 hover:text-stone-950 hover:bg-stone-200/60 transition-colors cursor-pointer"
              aria-label={isSidebarDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              title={isSidebarDrawerOpen ? 'Close menu' : 'Menu'}
            >
              {isSidebarDrawerOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link
              id="brand-logo-btn"
              to={currentUser?.role === 'admin' ? '/admin' : '/'}
              onClick={() => setIsSidebarDrawerOpen(false)}
              className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-stone-900 hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0"
            >
              Voice Flow 360
            </Link>
          </div>

          {/* Zone 2: 5 Clean Single-Line Text Navigation Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-stone-600"
          >
            {navItems.map((item) => (
              <Link
                key={item.id}
                id={item.id}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  item.active
                    ? 'text-[#1E3A8A] border-[#1E3A8A] font-semibold'
                    : 'border-transparent hover:text-stone-950 hover:border-stone-300'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action / Authenticated Account Controls */}
          <div className="flex items-center gap-3 shrink-0">
            {currentUser ? (
              <>
                <div className="relative shrink-0" ref={notifRef}>
                  <button
                    id="notifications-bell-btn"
                    type="button"
                    onClick={() => setIsNotifOpen(!isNotifOpen)}
                    className="relative min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-600 hover:text-stone-950 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#9A3412] text-white text-[10px] font-mono tabular-nums font-bold flex items-center justify-center ring-2 ring-[#F8F7F4]">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {isNotifOpen && (
                    <>
                      <div
                        className="fixed inset-0 bg-stone-950/35 backdrop-blur-xs z-40 sm:hidden"
                        onClick={() => setIsNotifOpen(false)}
                      />
                      <div className="fixed inset-x-4 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 w-auto sm:w-96 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-stone-200 shadow-lg py-2 z-50">
                        <div className="flex items-center justify-between px-4 py-2.5 border-b border-stone-100">
                          <span className="font-semibold text-stone-900 text-sm">
                            Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                          </span>
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={markAllNotificationsRead}
                              className="text-xs text-[#1E3A8A] hover:underline font-medium cursor-pointer"
                            >
                              Mark all read
                            </button>
                          )}
                        </div>

                        <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
                          {userNotifications.length === 0 ? (
                            <div className="py-8 text-center text-stone-400 text-xs">
                              No notifications yet
                            </div>
                          ) : (
                            userNotifications.map((n) => (
                              <div
                                key={n.id}
                                onClick={() => markNotificationRead(n.id)}
                                className={`p-3.5 text-left transition-colors cursor-pointer hover:bg-stone-50 ${
                                  !n.read ? 'bg-[#1E3A8A]/5' : ''
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-semibold text-xs text-stone-900">{n.title}</span>
                                  <span className="text-[11px] font-mono tabular-nums text-stone-400 whitespace-nowrap">
                                    {new Date(n.timestamp).toLocaleDateString(undefined, {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </span>
                                </div>
                                <p className="text-xs text-stone-600 mt-1 leading-relaxed">{n.message}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="relative shrink-0" ref={profileRef}>
                  <button
                    id="profile-avatar-btn"
                    type="button"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 min-h-[44px] px-2.5 rounded-lg hover:bg-stone-200/60 transition-colors border border-stone-200 bg-white cursor-pointer shrink-0"
                  >
                    <span className="text-xs font-semibold text-stone-700 hidden sm:inline-block max-w-[110px] truncate">
                      {currentUser.name}
                    </span>
                    <div className="w-7 h-7 rounded-md bg-[#1E3A8A] text-white font-semibold text-xs flex items-center justify-center shrink-0">
                      {currentUser.name.charAt(0)}
                    </div>
                  </button>

                  {isProfileOpen && (
                    <>
                      <div
                        className="fixed inset-0 bg-stone-950/35 backdrop-blur-xs z-40 sm:hidden"
                        onClick={() => setIsProfileOpen(false)}
                      />
                      <div className="fixed inset-x-4 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 w-auto sm:w-64 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-stone-200 shadow-lg py-2 z-50">
                        <div className="px-4 py-2.5 border-b border-stone-100">
                          <p className="text-xs font-semibold text-stone-900 truncate">{currentUser.name}</p>
                          <p className="text-[11px] text-stone-500 truncate">{currentUser.email}</p>
                          <p className="text-[11px] font-mono text-[#1E3A8A] mt-1">
                            {currentUser.role === 'admin' ? 'Administrator' : `${currentUser.coinBalance.toLocaleString()} coins`}
                          </p>
                        </div>

                        {currentUser.role === 'admin' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setCurrentView('admin');
                              setIsProfileOpen(false);
                            }}
                            className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#1E3A8A] hover:bg-stone-50 flex items-center gap-2.5 cursor-pointer"
                          >
                            <Shield className="w-4 h-4" />
                            <span>Admin Dashboard</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setCurrentView('dashboard');
                              setIsProfileOpen(false);
                            }}
                            className="w-full px-4 py-2.5 text-left text-xs font-medium text-stone-700 hover:bg-stone-50 flex items-center gap-2.5 cursor-pointer"
                          >
                            <LayoutDashboard className="w-4 h-4 text-stone-500" />
                            <span>Dashboard</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setCurrentView('surveys');
                            setIsProfileOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs font-medium text-stone-700 hover:bg-stone-50 flex items-center gap-2.5 cursor-pointer"
                        >
                          <FileQuestion className="w-4 h-4 text-stone-500" />
                          <span>Surveys &amp; Quizzes</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setCurrentView('earnings');
                            setIsProfileOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs font-medium text-stone-700 hover:bg-stone-50 flex items-center gap-2.5 cursor-pointer"
                        >
                          <Coins className="w-4 h-4 text-amber-700" />
                          <span>Participation &amp; Rewards</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setCurrentView('profile');
                            setIsProfileOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left text-xs font-medium text-stone-700 hover:bg-stone-50 flex items-center gap-2.5 cursor-pointer"
                        >
                          <UserIcon className="w-4 h-4 text-stone-500" />
                          <span>Account Settings</span>
                        </button>

                        <div className="border-t border-stone-100 mt-1 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              logout();
                              setIsProfileOpen(false);
                            }}
                            className="w-full px-4 py-2.5 text-left text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <button
                  id="header-login-btn"
                  type="button"
                  onClick={() => setCurrentView('login')}
                  className="min-h-[44px] px-2.5 text-xs sm:text-sm font-medium text-stone-700 hover:text-stone-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Log In
                </button>
                <button
                  id="header-signup-btn"
                  type="button"
                  onClick={() => setCurrentView('register')}
                  className="min-h-[40px] sm:min-h-[42px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Join Panel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Slide-Out Navigation Drawer */}
      {isSidebarDrawerOpen &&
        createPortal(
          <div id="sidebar-drawer-container" className="fixed inset-0 z-50 flex">
            <div
              id="sidebar-drawer-backdrop"
              className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs transition-opacity"
              onClick={() => setIsSidebarDrawerOpen(false)}
            />

            <aside
              id="sidebar-drawer-panel"
              className="relative w-80 max-w-[85vw] h-full bg-[#F8F7F4] border-r border-stone-200 shadow-2xl z-50 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 bg-white shrink-0">
                <Link
                  to="/"
                  onClick={() => setIsSidebarDrawerOpen(false)}
                  className="font-serif text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap"
                >
                  Voice Flow 360
                </Link>

                <button
                  id="sidebar-drawer-minimize-btn"
                  type="button"
                  onClick={() => setIsSidebarDrawerOpen(false)}
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
                <div>
                  <div className="px-2 pb-2 text-[11px] font-semibold text-stone-500 tracking-wide">
                    Publications &amp; Studies
                  </div>
                  <div className="space-y-1">
                    {[
                      { id: 'side-nav-brand-case-studies', to: '/brand-case-studies', label: 'Brand Case Studies', icon: BookOpen, active: currentView === 'brand-case-studies' || currentView === 'landing' },
                      { id: 'side-nav-brand-research-studies', to: '/brand-research-studies', label: 'Research Studies Catalog', icon: BarChart3, active: currentView === 'brand-research-studies' || currentView === 'brand-research-study-detail' },
                      { id: 'side-nav-brand-insights', to: '/brand-insights', label: 'Brand Insights', icon: CompassIconPlaceholder, customIcon: BarChart3, active: currentView === 'brand-insights' },
                      { id: 'side-nav-product-reviews', to: '/product-reviews', label: 'Public Product Reviews', icon: Star, active: currentView === 'product-reviews' || currentView === 'public-product-reviews' },
                      { id: 'side-nav-research-methodology', to: '/research-methodology', label: 'Research Methodology', icon: BookOpen, active: currentView === 'research-methodology' },
                      { id: 'side-nav-for-brands', to: '/for-brands', label: 'For Brands', icon: Building2, active: currentView === 'for-brands' },
                    ].map((link) => {
                      const Icon = link.customIcon || link.icon;
                      return (
                        <Link
                          key={link.id}
                          id={link.id}
                          to={link.to}
                          onClick={() => setIsSidebarDrawerOpen(false)}
                          className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-3 ${
                            link.active
                              ? 'text-[#1E3A8A] bg-white border border-stone-200 font-semibold'
                              : 'text-stone-700 hover:bg-white hover:text-stone-950'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0 text-stone-500" />
                          <span className="truncate">{link.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="px-2 pb-2 text-[11px] font-semibold text-stone-500 tracking-wide">
                    Participation &amp; Platform
                  </div>
                  <div className="space-y-1">
                    {[
                      { id: 'side-nav-how-to-earn', to: '/how-to-earn', label: 'How Studies Work', icon: FileQuestion, active: currentView === 'how-to-earn' },
                      { id: 'side-nav-rewards-withdrawals', to: '/rewards', label: 'Rewards & Withdrawals', icon: Coins, active: currentView === 'rewards' || currentView === 'rewards-and-withdrawals' },
                      { id: 'side-nav-news', to: '/news', label: 'News & Updates', icon: Megaphone, active: currentView === 'news' || currentView === 'news-updates' },
                      { id: 'side-nav-about', to: '/about', label: 'About Voice Flow 360', icon: Info, active: currentView === 'about' || currentView === 'about-voiceflow' },
                      { id: 'side-nav-faq', to: '/faq', label: 'Help & FAQ', icon: HelpCircle, active: currentView === 'faq' },
                    ].map((link) => {
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.id}
                          id={link.id}
                          to={link.to}
                          onClick={() => setIsSidebarDrawerOpen(false)}
                          className={`w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-3 ${
                            link.active
                              ? 'text-[#1E3A8A] bg-white border border-stone-200 font-semibold'
                              : 'text-stone-700 hover:bg-white hover:text-stone-950'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0 text-stone-500" />
                          <span className="truncate">{link.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {currentUser && (
                  <div>
                    <div className="px-2 pb-2 text-[11px] font-semibold text-stone-500 tracking-wide">
                      Member Workspace
                    </div>
                    <div className="space-y-1">
                      <Link
                        id="side-nav-my-earnings"
                        to="/my-earnings"
                        onClick={() => setIsSidebarDrawerOpen(false)}
                        className="w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-white hover:text-stone-950 transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <Coins className="w-4 h-4 text-amber-700 shrink-0" />
                          <span>Rewards Balance</span>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-stone-700">
                          {currentUser.coinBalance.toLocaleString()} pts
                        </span>
                      </Link>

                      <Link
                        id="side-nav-referrals"
                        to="/referrals"
                        onClick={() => setIsSidebarDrawerOpen(false)}
                        className="w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-medium text-stone-700 hover:bg-white hover:text-stone-950 transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <Gift className="w-4 h-4 text-[#1E3A8A] shrink-0" />
                          <span>Referral Program</span>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-stone-500">+300</span>
                      </Link>

                      {currentUser.role === 'admin' && (
                        <Link
                          id="side-nav-admin"
                          to="/admin"
                          onClick={() => setIsSidebarDrawerOpen(false)}
                          className="w-full min-h-[44px] px-3 py-2.5 rounded-lg text-sm font-semibold text-[#1E3A8A] bg-white border border-stone-200 transition-colors flex items-center gap-3"
                        >
                          <Shield className="w-4 h-4 shrink-0" />
                          <span>Admin Command Center</span>
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-stone-200 bg-white space-y-2.5 shrink-0 pb-safe">
                <Link
                  to="/start-earning"
                  onClick={() => setIsSidebarDrawerOpen(false)}
                  className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Participate in Studies</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {!currentUser ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('login');
                        setIsSidebarDrawerOpen(false);
                      }}
                      className="min-h-[44px] py-2 px-3 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                    >
                      Log In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('register');
                        setIsSidebarDrawerOpen(false);
                      }}
                      className="min-h-[44px] py-2 px-3 text-xs font-semibold text-[#1E3A8A] bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setIsSidebarDrawerOpen(false);
                    }}
                    className="w-full min-h-[44px] py-2 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            </aside>
          </div>,
          document.body
        )}
    </header>
  );
};

// Local alias kept clean for drawer mapping
const CompassIconPlaceholder = BarChart3;
