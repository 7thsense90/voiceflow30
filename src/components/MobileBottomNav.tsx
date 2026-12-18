import React from 'react';
import { useApp } from '../context/AppContext';
import { BookOpen, Compass, Star, LayoutDashboard, UserCheck } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { currentUser, currentView, setCurrentView } = useApp();

  const isCaseStudies =
    currentView === 'brand-case-studies' ||
    currentView === 'landing' ||
    currentView === 'case-studies' ||
    currentView === 'brand-insights' ||
    currentView === 'brand-study';

  const isResearch =
    currentView === 'brand-research-studies' ||
    currentView === 'brand-research-study-detail' ||
    currentView === 'research-methodology';

  const isReviews =
    currentView === 'product-reviews' ||
    currentView === 'public-product-reviews' ||
    currentView === 'products';

  const isAccountOrEarn =
    currentView === 'dashboard' ||
    currentView === 'start-earning' ||
    currentView === 'surveys' ||
    currentView === 'earnings' ||
    currentView === 'my-earnings' ||
    currentView === 'profile' ||
    currentView === 'admin' ||
    currentView === 'login' ||
    currentView === 'register';

  const accountTarget = currentUser
    ? currentUser.role === 'admin'
      ? 'admin'
      : 'dashboard'
    : 'register';

  const tabs = [
    {
      id: 'studies',
      label: 'Studies',
      icon: BookOpen,
      active: isCaseStudies,
      onClick: () => setCurrentView('brand-case-studies'),
    },
    {
      id: 'research',
      label: 'Research',
      icon: Compass,
      active: isResearch,
      onClick: () => setCurrentView('brand-research-studies'),
    },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: Star,
      active: isReviews,
      onClick: () => setCurrentView('product-reviews'),
    },
    {
      id: 'account',
      label: currentUser ? 'Account' : 'Join',
      icon: currentUser ? LayoutDashboard : UserCheck,
      active: isAccountOrEarn,
      onClick: () => setCurrentView(accountTarget),
    },
  ];

  return (
    <nav
      aria-label="Mobile primary navigation"
      className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#F8F7F4]/95 backdrop-blur-md border-t border-stone-200 pb-safe"
    >
      <div className="grid grid-cols-4 h-14 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] px-1 transition-colors cursor-pointer ${
                tab.active
                  ? 'text-[#1E3A8A] font-semibold'
                  : 'text-stone-500 hover:text-stone-900 font-medium'
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-transform duration-150 ${
                  tab.active ? 'stroke-[2.2]' : 'stroke-[1.75]'
                }`}
              />
              <span className="text-[11px] leading-none mt-1 tracking-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
