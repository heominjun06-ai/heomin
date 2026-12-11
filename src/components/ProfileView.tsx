import { Check, ChevronRight, Flame, Sparkles, Target, Zap } from 'lucide-react';
import { useState } from 'react';
import { STREAK_HEATMAP_LEVELS } from '../data/fallbackData';
import type { UserProfile } from '../types/hooklab';

interface ProfileViewProps {
  profile: UserProfile;
  onUpgradePro: () => Promise<void>;
  onTopUpCredits: () => Promise<void>;
  onReopenOnboarding: () => void;
}

const HEATMAP_STYLES: Record<number, string> = {
  0: 'bg-[#F8F9FC] border border-[#ECEEF5]',
  1: 'bg-[#EEF0FF]',
  2: 'bg-[#C7D2FE]',
  3: 'bg-[#4F46E5]',
  4: 'bg-[#FF5A36]',
};

export function ProfileView({
  profile,
  onUpgradePro,
  onTopUpCredits,
  onReopenOnboarding,
}: ProfileViewProps) {
  const [upgrading, setUpgrading] = useState(false);
  const [toppingUp, setToppingUp] = useState(false);

  const avatarChar = profile.display_name.slice(0, 1) || '도';
  const toneLabel = profile.writing_tone.split('(')[0] || '두괄식';
  const formatShort = profile.content_format.includes('숏폼')
    ? '숏폼 전략가'
    : profile.content_format.includes('뉴스레터')
      ? '뉴스레터 에디터'
      : '카드뉴스 메이커';

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      await onUpgradePro();
    } finally {
      setUpgrading(false);
    }
  };

  const handleTopUp = async () => {
    setToppingUp(true);
    try {
      await onTopUpCredits();
    } finally {
      setToppingUp(false);
    }
  };

  return (
    <div className="pb-28 lg:pb-12">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Profile Card + Streak Heatmap */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Profile Header Card */}
          <section className="rounded-3xl border border-[#EAEBF3] bg-white p-5 shadow-[0_2px_12px_rgba(17,24,39,0.03)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#4F46E5] text-xl font-bold text-white shadow-sm">
                  {avatarChar}
                </div>
                <div>
                  <h1 className="text-[18px] font-bold text-[#111827]">
                    {profile.display_name} ·{' '}
                    <span className="font-semibold text-[#374151]">{profile.handle}</span>
                  </h1>
                  <p className="mt-1 flex items-center gap-1 text-[13.5px] font-medium text-[#6B7280] tabular-nums">
                    <span>{profile.plan} 플랜 · 잔여</span>
                    <Zap className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="font-bold text-[#111827]">{profile.credits} 크레딧</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onReopenOnboarding}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#4F46E5] transition-colors hover:bg-[#E0E4FF]"
              >
                <Target className="h-3.5 w-3.5 text-[#EF4444]" />
                <span>
                  {toneLabel} {formatShort}
                </span>
              </button>
              <button
                type="button"
                onClick={onReopenOnboarding}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#4F46E5] transition-colors hover:bg-[#E0E4FF]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>{profile.target_audience} 맞춤</span>
              </button>
            </div>
          </section>

          {/* 7-Day Writing Streak Heatmap */}
          <section className="rounded-3xl border border-[#EAEBF3] bg-white p-5 shadow-[0_2px_12px_rgba(17,24,39,0.03)]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EC] px-3 py-1 text-xs font-bold text-[#EA580C]">
              <Flame className="h-3.5 w-3.5 fill-current" />
              {profile.streak_days}일 연속 집필 스트릭 유지 중
            </span>

            <p className="mt-2.5 text-[13px] font-medium text-[#6B7280]">
              오늘 자정 전 초안 1건 미발행 시 초기화
            </p>

            <div className="mt-3.5 grid grid-cols-7 gap-2">
              {STREAK_HEATMAP_LEVELS.map((level, idx) => (
                <div
                  key={idx}
                  aria-label={`집필 활동 ${idx + 1}일차`}
                  className={`h-7 rounded-lg transition-transform ${HEATMAP_STYLES[level] ?? HEATMAP_STYLES[0]}`}
                />
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: 3-Column KPIs + Pro Upgrade Card */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* 3-Column KPI Cards */}
          <section className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
            <div className="rounded-2xl border border-[#EAEBF3] bg-white p-3.5 shadow-[0_2px_10px_rgba(17,24,39,0.03)] sm:p-4">
              <p className="text-[11.5px] font-medium text-[#6B7280] whitespace-nowrap">
                평균 유지율
              </p>
              <p className="mt-1.5 text-[20px] font-extrabold text-[#111827] tabular-nums sm:text-[23px]">
                {profile.avg_retention_rate}%
              </p>
              <p className="mt-1 text-[11.5px] font-bold text-[#059669] tabular-nums">
                ▲ +11%
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAEBF3] bg-white p-3.5 shadow-[0_2px_10px_rgba(17,24,39,0.03)] sm:p-4">
              <p className="text-[11.5px] font-medium text-[#6B7280] whitespace-nowrap">
                CTA 클릭률
              </p>
              <p className="mt-1.5 text-[20px] font-extrabold text-[#111827] tabular-nums sm:text-[23px]">
                {profile.cta_click_rate}%
              </p>
              <p className="mt-1 text-[11.5px] font-bold text-[#059669] tabular-nums">
                ▲ +2.1%
              </p>
            </div>

            <div className="rounded-2xl border border-[#EAEBF3] bg-white p-3.5 shadow-[0_2px_10px_rgba(17,24,39,0.03)] sm:p-4">
              <p className="text-[11.5px] font-medium text-[#6B7280] whitespace-nowrap">
                주간 발행률
              </p>
              <p className="mt-1.5 text-[20px] font-extrabold text-[#111827] tabular-nums sm:text-[23px]">
                {profile.weekly_publish_rate}%
              </p>
              <p className="mt-1 text-[11.5px] font-medium text-[#6B7280] tabular-nums">
                {profile.weekly_published_count ?? 7}/{profile.weekly_target_count ?? 8}건
              </p>
            </div>
          </section>

          {/* HookLab Pro Upgrade Card */}
          <section className="rounded-3xl border-[1.5px] border-[#4F46E5] bg-white p-5 shadow-[0_4px_18px_rgba(79,70,229,0.08)]">
            <div className="rounded-2xl bg-[#EEF0FF] px-4 py-3 text-[13px] font-bold leading-[1.45] text-[#4F46E5]">
              1인 크리에이터·마케터 82%가 Pro 전환 후 주 3회 발행 달성
            </div>

            <div className="mt-4">
              <p className="text-sm font-semibold text-[#6B7280] line-through tabular-nums">
                HookLab Pro · 월 ₩14,900
              </p>

              <span className="mt-2 inline-block rounded-full bg-[#FFF0EC] px-3 py-1 text-xs font-bold text-[#EA580C]">
                첫 달 ₩9,900 · 오늘 자정 마감
              </span>

              <h2 className="mt-2.5 text-[18px] font-extrabold tracking-tight text-[#111827]">
                매월 100 크레딧 + 트렌드 훅 무제한
              </h2>

              <ul className="mt-3 space-y-1.5 text-[13.5px] font-medium text-[#374151]">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#4B5563]" />
                  <span>미사용 크레딧 다음 달 자동 이월</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[#4B5563]" />
                  <span>앱 내 1클릭 해지 보장</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              disabled={upgrading}
              onClick={handleUpgrade}
              className="mt-4 flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#FF5A36] px-5 text-[15px] font-bold text-white shadow-[0_6px_16px_rgba(255,90,54,0.28)] transition-transform hover:bg-[#F04E2B] active:scale-[0.98] disabled:opacity-60"
            >
              {upgrading
                ? 'Pro 플랜 적용 중...'
                : profile.plan === 'Pro'
                  ? 'Pro 플랜 이용 중 (+100 크레딧 추가 받기)'
                  : '첫 달 ₩9,900으로 Pro 시작하기'}
            </button>

            <button
              type="button"
              disabled={toppingUp}
              onClick={handleTopUp}
              className="mt-3 flex w-full items-center justify-center gap-0.5 py-1 text-xs font-semibold text-[#6B7280] transition-colors hover:text-[#111827]"
            >
              <span>
                {toppingUp ? '크레딧 충전 중...' : '단품 충전: 30크레딧 ₩4,900'}
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
