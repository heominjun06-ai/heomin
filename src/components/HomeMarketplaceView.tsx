import { Copy, Check, Search, X, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { HookCategory, HookTemplate, UserProfile } from '../types/hooklab';

interface HomeMarketplaceViewProps {
  profile: UserProfile;
  templates: HookTemplate[];
  onApplyTemplate: (template: HookTemplate) => Promise<void>;
  onCopyHook: (hookText: string) => void;
}

const CATEGORIES: HookCategory[] = ['전체', '숏폼 훅', '소제목 계층', 'CTA 마이크로카피'];

export function HomeMarketplaceView({
  profile,
  templates,
  onApplyTemplate,
  onCopyHook,
}: HomeMarketplaceViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<HookCategory>('숏폼 훅');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const trendTop3 = useMemo(() => {
    return templates
      .filter((t) => t.trend_rank !== null)
      .sort((a, b) => (a.trend_rank ?? 99) - (b.trend_rank ?? 99))
      .slice(0, 3);
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((item) => {
      const matchesCat =
        selectedCategory === '전체' ? true : item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.hook_text.toLowerCase().includes(q) ||
        item.badge_label.toLowerCase().includes(q) ||
        item.outline_preview.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [templates, selectedCategory, searchQuery]);

  const handleCopy = async (template: HookTemplate) => {
    try {
      await navigator.clipboard?.writeText(template.hook_text);
    } catch {
      // Clipboard fallback
    }
    setCopiedId(template.id);
    onCopyHook(template.hook_text);
    setTimeout(() => setCopiedId((prev) => (prev === template.id ? null : prev)), 1500);
  };

  const handleApply = async (template: HookTemplate) => {
    setApplyingId(template.id);
    try {
      await onApplyTemplate(template);
    } finally {
      setApplyingId(null);
    }
  };

  const shortName = profile.display_name.length >= 3 ? profile.display_name.slice(1) : profile.display_name;

  return (
    <div className="pb-28 lg:pb-12">
      {/* Top Greeting Bar */}
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-[21px] font-bold tracking-tight text-[#111827] sm:text-2xl">
          안녕하세요, {shortName}님 👋
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF0FF] px-3 py-1.5 text-[13px] font-bold text-[#4F46E5] tabular-nums whitespace-nowrap">
            <Zap className="h-3.5 w-3.5 fill-current" />
            {profile.credits} 크레딧
          </span>
          <button
            type="button"
            aria-label="훅 템플릿 검색"
            onClick={() => setSearchOpen((prev) => !prev)}
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
              searchOpen
                ? 'border-[#4F46E5] bg-[#EEF0FF] text-[#4F46E5]'
                : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#C7D2FE]'
            }`}
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="mt-3">
          <div className="flex items-center gap-2 rounded-2xl border border-[#D7DAF0] bg-white px-3.5 py-2.5 shadow-sm">
            <Search className="h-4 w-4 text-[#6B7280] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="키워드나 훅 패턴으로 검색 (예: 반전, 저장, 팔로우)"
              className="w-full bg-transparent text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-medium text-[#6B7280] hover:text-[#111827] whitespace-nowrap"
              >
                지우기
              </button>
            )}
          </div>
        </div>
      )}

      {/* Urgency Pill + Trend Section Title */}
      <section className="mt-4">
        <span className="inline-block rounded-full bg-[#FFF0EC] px-3 py-1 text-xs font-semibold text-[#EA580C]">
          마감 임박 · 무료 열람 2회 남음
        </span>
        <h2 className="mt-2.5 text-[17px] font-bold tracking-tight text-[#111827]">
          지금 48시간 내 반응 터지는 훅 Top 3
        </h2>

        {/* Horizontal Scroll on Mobile / 3-col Grid on Desktop */}
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1 no-scrollbar lg:grid lg:grid-cols-3 lg:overflow-visible">
          {trendTop3.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleApply(item)}
              className="min-w-[260px] flex-1 rounded-2xl border border-[#EAEBF3] bg-white p-4 text-left shadow-[0_2px_10px_rgba(17,24,39,0.03)] transition-all hover:border-[#C7D2FE] active:scale-[0.99] lg:min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#4F46E5]">
                  트렌드 {item.trend_rank}위
                </span>
                <span className="text-xs font-bold text-[#059669] tabular-nums">
                  유지율 {item.retention_rate}%
                </span>
              </div>
              <p className="mt-2 text-[15px] font-bold text-[#111827] line-clamp-1">
                {item.trend_title || item.hook_text}
              </p>
              <p className="mt-1.5 text-xs text-[#6B7280] tabular-nums">
                예상 3초 유지율 {item.retention_rate}% · 마케터 {item.copy_count.toLocaleString()}명 복사
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Filter Chips */}
      <section className="mt-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[38px] rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-sm'
                    : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#C7D2FE]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Hook Cards */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredTemplates.map((template) => {
            const isApplying = applyingId === template.id;
            const isCopied = copiedId === template.id;
            return (
              <article
                key={template.id}
                className="flex flex-col justify-between rounded-3xl border border-[#EAEBF3] bg-white p-5 shadow-[0_2px_12px_rgba(17,24,39,0.03)]"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#4F46E5]">
                    {template.badge_label}
                  </span>

                  <h3 className="mt-3 text-[17px] font-bold leading-[1.45] text-[#111827]">
                    {template.hook_text}
                  </h3>

                  <div className="mt-3.5 rounded-xl bg-[#F6F7FB] px-3.5 py-2.5 text-[13px] font-medium text-[#4B5563]">
                    {template.outline_preview}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isApplying}
                    onClick={() => handleApply(template)}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#EEF0FF] px-4 text-[13.5px] font-bold text-[#4F46E5] transition-colors hover:bg-[#E0E4FF] active:scale-[0.99] disabled:opacity-60"
                  >
                    <Zap className="h-3.5 w-3.5 fill-current" />
                    <span>{isApplying ? '적용 중...' : '1크레딧으로 내 주제 적용'}</span>
                  </button>

                  <button
                    type="button"
                    aria-label="훅 문구 복사"
                    onClick={() => handleCopy(template)}
                    className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#4B5563] transition-colors hover:border-[#4F46E5] hover:text-[#4F46E5]"
                  >
                    {isCopied ? (
                      <Check className="h-4 w-4 text-[#059669]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D1D5DB] bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#4B5563]">
              검색 조건에 맞는 훅 템플릿이 없습니다.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('전체');
                setSearchQuery('');
              }}
              className="mt-3 rounded-xl bg-[#EEF0FF] px-4 py-2 text-xs font-semibold text-[#4F46E5]"
            >
              전체 템플릿 보기
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
