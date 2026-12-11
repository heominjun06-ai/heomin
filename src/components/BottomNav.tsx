import { Calendar, FileEdit, Home, Plus, User, Zap } from 'lucide-react';
import type { AppTab, UserProfile } from '../types/hooklab';

interface NavigationProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  profile: UserProfile;
  onOpenOnboarding: () => void;
}

export function BottomNav({ activeTab, onSelectTab }: Pick<NavigationProps, 'activeTab' | 'onSelectTab'>) {
  return (
    <nav
      aria-label="하단 주 메뉴"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E6E8F0] bg-white/95 backdrop-blur-md lg:hidden pb-safe"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-2 pt-1.5 pb-2">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
            activeTab === 'home' ? 'text-[#4F46E5]' : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Home className="h-[21px] w-[21px]" strokeWidth={activeTab === 'home' ? 2.4 : 1.9} />
          <span className="text-[11px] font-medium whitespace-nowrap">홈</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('editor')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
            activeTab === 'editor' ? 'text-[#4F46E5]' : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <FileEdit className="h-[21px] w-[21px]" strokeWidth={activeTab === 'editor' ? 2.4 : 1.9} />
          <span className="text-[11px] font-medium whitespace-nowrap">에디터</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('enroll')}
          aria-label="새 아이디어 기획"
          className="flex flex-col items-center justify-center -mt-6"
        >
          <span
            className={`flex h-[52px] w-[52px] items-center justify-center rounded-full shadow-lg transition-transform active:scale-95 ${
              activeTab === 'enroll'
                ? 'bg-[#4338CA] text-white shadow-[#4F46E5]/35 ring-4 ring-[#EEF0FF]'
                : 'bg-[#4F46E5] text-white shadow-[#4F46E5]/30'
            }`}
          >
            <Plus className="h-6 w-6" strokeWidth={2.5} />
          </span>
          <span
            className={`mt-1 text-[11px] font-medium whitespace-nowrap ${
              activeTab === 'enroll' ? 'text-[#4F46E5]' : 'text-[#6B7280]'
            }`}
          >
            기획
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('calendar')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
            activeTab === 'calendar' ? 'text-[#4F46E5]' : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Calendar className="h-[21px] w-[21px]" strokeWidth={activeTab === 'calendar' ? 2.4 : 1.9} />
          <span className="text-[11px] font-medium whitespace-nowrap">캘린더</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
            activeTab === 'profile' ? 'text-[#4F46E5]' : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <User className="h-[21px] w-[21px]" strokeWidth={activeTab === 'profile' ? 2.4 : 1.9} />
          <span className="text-[11px] font-medium whitespace-nowrap">프로필</span>
        </button>
      </div>
    </nav>
  );
}

export function DesktopSidebar({ activeTab, onSelectTab, profile, onOpenOnboarding }: NavigationProps) {
  const navItems: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: '홈 마켓플레이스', icon: Home },
    { id: 'enroll', label: '아이디어 기획 (+)', icon: Plus },
    { id: 'editor', label: '대본 에디터', icon: FileEdit },
    { id: 'calendar', label: '발행 캘린더 · 피드백', icon: Calendar },
    { id: 'profile', label: '내 프로필 · Pro', icon: User },
  ];

  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#E7E9F2] lg:bg-white lg:px-5 lg:py-6">
      <div className="flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-sm">
          <Zap className="h-5 w-5 fill-current" />
        </div>
        <span className="text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap">
          훅랩 HookLab
        </span>
      </div>

      <div className="mt-6 rounded-2xl bg-[#F6F7FB] p-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#6B7280]">{profile.plan} 플랜</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5] tabular-nums">
            <Zap className="h-3 w-3 fill-current" />
            {profile.credits} 크레딧
          </span>
        </div>
        <p className="mt-1.5 text-sm font-semibold text-[#111827]">
          {profile.display_name} · <span className="font-normal text-[#6B7280]">{profile.handle}</span>
        </p>
      </div>

      <nav aria-label="데스크톱 메뉴" className="mt-6 flex flex-1 flex-col gap-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#EEF0FF] text-[#4F46E5] font-semibold'
                  : 'text-[#4B5563] hover:bg-[#F6F7FB] hover:text-[#111827]'
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={isActive ? 2.3 : 1.9} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[#ECEEF5] pt-4">
        <button
          type="button"
          onClick={onOpenOnboarding}
          className="flex min-h-[42px] w-full items-center justify-center rounded-xl border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F6F7FB] hover:text-[#111827]"
        >
          톤 · 포맷 온보딩 다시 설정
        </button>
      </div>
    </aside>
  );
}
