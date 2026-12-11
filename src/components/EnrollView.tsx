import { CheckCircle2, Mic, Sparkles, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FALLBACK_HOOK_CANDIDATES } from '../data/fallbackData';
import { generateHooksFromTopic } from '../services/hooklabService';
import type { HookCandidate, HookTemplate, UserProfile } from '../types/hooklab';

interface EnrollViewProps {
  profile: UserProfile;
  preselectedTemplate: HookTemplate | null;
  onClearPreselected: () => void;
  onTransformSpendCredit: () => Promise<boolean>;
  onCreateScript: (payload: {
    title: string;
    topic_input: string;
    tags: string[];
    content_format: string;
    key_takeaway: string;
    hook_text: string;
    outline_steps: string[];
    body_text: string;
  }) => Promise<void>;
}

const AVAILABLE_TAGS = ['#반전', '#경험담', '#리스트형'];
const FORMAT_OPTIONS = ['숏폼 대본', '뉴스레터', '카드뉴스'];

const SAMPLE_DUMPS = [
  '대학생 시험기간 밤샘 공부 대신 25분 뽀모도로, 카페인 줄이기, 다음날 컨디션 망함...',
  '1인 마케터가 매일 아침 15분 만에 릴스 주제 3개 뽑는 메모장 루틴, 완벽주의 버리기',
  '조회수 안 나오는 카드뉴스 특징: 첫 장에 결론 없이 배경 설명만 4줄 씀',
];

export function EnrollView({
  profile,
  preselectedTemplate,
  onClearPreselected,
  onTransformSpendCredit,
  onCreateScript,
}: EnrollViewProps) {
  const [topicInput, setTopicInput] = useState(SAMPLE_DUMPS[0]);
  const [sampleIdx, setSampleIdx] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>(['#반전', '#경험담', '#리스트형']);
  const [contentFormat, setContentFormat] = useState<string>('숏폼 대본');
  const [candidates, setCandidates] = useState<HookCandidate[]>(FALLBACK_HOOK_CANDIDATES);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('cand-3');
  const [outlineSteps, setOutlineSteps] = useState<string[]>([
    '1. 3초 훅',
    '2. 공감 문제',
    '3. 핵심 불릿 3개',
    '4. 반전 팁',
    '5. 저장 CTA',
  ]);
  const [generatedMeta, setGeneratedMeta] = useState<{
    title: string;
    keyTakeaway: string;
    bodyDraft: string;
  }>({
    title: 'Z세대 시간관리 숏폼 대본',
    keyTakeaway: "한 줄 핵심 결론: 대학생은 '계획표'가 아니라 '시작 5분 루틴'에 반응한다",
    bodyDraft:
      '매번 거창한 주간 계획표부터 세우니까 월요일 저녁부터 지칩니다. 딱 5분만 책상에 앉는 루틴으로 바꿔보세요.\n\n아침에 일어나자마자 오늘 할 일 열 가지를 전부 적고 시간대별로 색깔을 칠하는 과정 자체가 이미 에너지를 다 써버리는 원인이 됩니다.',
  });
  const [isTransforming, setIsTransforming] = useState(false);
  const [isOpeningEditor, setIsOpeningEditor] = useState(false);
  const [micActive, setMicActive] = useState(false);

  useEffect(() => {
    if (preselectedTemplate) {
      setCandidates((prev) => [
        {
          id: 'cand-template',
          type_label: '★ 선택한 마켓플레이스 훅',
          recommended: true,
          hook_text: preselectedTemplate.hook_text,
        },
        ...prev.filter((c) => c.id !== 'cand-template').slice(0, 2),
      ]);
      setSelectedCandidateId('cand-template');
    }
  }, [preselectedTemplate]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleLoadExample = () => {
    const nextIdx = (sampleIdx + 1) % SAMPLE_DUMPS.length;
    setSampleIdx(nextIdx);
    setTopicInput(SAMPLE_DUMPS[nextIdx]);
  };

  const handleMicQuickMemo = () => {
    setMicActive(true);
    setTimeout(() => {
      setMicActive(false);
      setTopicInput((prev) =>
        prev.includes('저장 유도')
          ? prev
          : `${prev.trim()} + 저장 유도 멘트 추가`,
      );
    }, 650);
  };

  const handleCycleFormat = () => {
    const currentIdx = FORMAT_OPTIONS.indexOf(contentFormat);
    setContentFormat(FORMAT_OPTIONS[(currentIdx + 1) % FORMAT_OPTIONS.length]);
  };

  const handleTransform = async () => {
    if (!topicInput.trim()) return;
    setIsTransforming(true);
    try {
      const ok = await onTransformSpendCredit();
      if (!ok) return;

      const generated = generateHooksFromTopic(topicInput, selectedTags, profile.writing_tone);
      setCandidates(generated.candidates);
      setOutlineSteps(generated.outline);
      setSelectedCandidateId(generated.candidates[2]?.id ?? generated.candidates[0].id);
      setGeneratedMeta({
        title: generated.title,
        keyTakeaway: generated.keyTakeaway,
        bodyDraft: generated.bodyDraft,
      });
    } finally {
      setIsTransforming(false);
    }
  };

  const handleOpenEditor = async () => {
    const chosenHook =
      candidates.find((c) => c.id === selectedCandidateId)?.hook_text ??
      candidates[0]?.hook_text ??
      '“딱 25분만 바꿔도 내일 아침이 달라집니다”';

    setIsOpeningEditor(true);
    try {
      await onCreateScript({
        title: generatedMeta.title,
        topic_input: topicInput,
        tags: selectedTags,
        content_format: contentFormat,
        key_takeaway: generatedMeta.keyTakeaway,
        hook_text: chosenHook,
        outline_steps: outlineSteps,
        body_text: generatedMeta.bodyDraft,
      });
    } finally {
      setIsOpeningEditor(false);
    }
  };

  return (
    <div className="pb-28 lg:pb-12">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-[20px] font-bold tracking-tight text-[#111827] sm:text-2xl">
          아이디어 투척 (Brain Dump)
        </h1>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF0FF] px-3 py-1.5 text-[13px] font-bold text-[#4F46E5] tabular-nums whitespace-nowrap shrink-0">
          <Zap className="h-3.5 w-3.5 fill-current" />
          {profile.credits} 크레딧
        </span>
      </header>

      {/* Motivational Tip Banner */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#DCE0FA] bg-[#EEF0FF]/70 px-4 py-3">
        <p className="text-[13px] leading-[1.45] font-medium text-[#374151]">
          상위 10% 크리에이터 84%도 처음엔 엉망인 키워드 메모로 시작합니다
        </p>
        <button
          type="button"
          onClick={handleLoadExample}
          className="shrink-0 text-[13px] font-bold text-[#4F46E5] underline underline-offset-2 hover:text-[#4338CA] whitespace-nowrap"
        >
          예시 보기
        </button>
      </div>

      {/* Applied Template Notice (if routed from Marketplace) */}
      {preselectedTemplate && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#C7D2FE] bg-white px-4 py-2.5 text-xs">
          <span className="font-medium text-[#4F46E5] truncate">
            선택된 훅 적용 중: {preselectedTemplate.hook_text}
          </span>
          <button
            type="button"
            onClick={onClearPreselected}
            className="shrink-0 font-semibold text-[#6B7280] hover:text-[#111827]"
          >
            해제
          </button>
        </div>
      )}

      {/* Main 2-column responsive layout */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left: Brain Dump Card */}
        <section className="rounded-3xl border border-[#EAEBF3] bg-white p-4 shadow-[0_2px_12px_rgba(17,24,39,0.03)] sm:p-5 lg:col-span-6">
          <label htmlFor="brain-dump-input" className="sr-only">
            아이디어 메모 입력
          </label>
          <textarea
            id="brain-dump-input"
            rows={4}
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="떠오르는 키워드나 경험담을 정리 없이 적어보세요..."
            className="w-full resize-none bg-transparent text-[15px] leading-[1.6] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
          />

          <div className="my-3 h-px bg-[#F0F1F7]" />

          {/* Tags & Format Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-label="음성 메모 추가"
                onClick={handleMicQuickMemo}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                  micActive
                    ? 'border-[#FF5A36] bg-[#FFF0EC] text-[#FF5A36]'
                    : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#4B5563] hover:border-[#C7D2FE]'
                }`}
              >
                <Mic className="h-4 w-4" />
              </button>

              {AVAILABLE_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border border-[#4F46E5]/30 bg-[#EEF0FF] text-[#4F46E5]'
                        : 'border border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCycleFormat}
              title="클릭하여 포맷 변경"
              className="min-h-[34px] rounded-xl bg-[#EEF0FF] px-3 py-1 text-xs font-bold text-[#4F46E5] transition-colors hover:bg-[#E0E4FF] whitespace-nowrap"
            >
              {contentFormat}
            </button>
          </div>

          <button
            type="button"
            disabled={isTransforming || !topicInput.trim()}
            onClick={handleTransform}
            className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#4F46E5] px-4 text-[14.5px] font-bold text-white shadow-[0_6px_16px_rgba(79,70,229,0.24)] transition-transform hover:bg-[#4338CA] active:scale-[0.98] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {isTransforming
                ? '훅·아웃라인 구조화 중...'
                : '구조화된 훅·아웃라인 변환하기 (⚡ 1 크레딧)'}
            </span>
          </button>
        </section>

        {/* Right: Hook Candidates + 5-Step Outline + CTA */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {/* 3-Second Hook Candidates */}
          <section className="rounded-3xl border border-[#EAEBF3] bg-white p-4 shadow-[0_2px_12px_rgba(17,24,39,0.03)] sm:p-5">
            <h2 className="text-[16px] font-bold text-[#111827]">3초 훅 후보 3종</h2>

            <div className="mt-3 flex flex-col gap-2.5">
              {candidates.map((candidate) => {
                const selected = selectedCandidateId === candidate.id;
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => setSelectedCandidateId(candidate.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition-all ${
                      selected
                        ? 'border-[1.5px] border-[#4F46E5] bg-[#F4F5FF]'
                        : 'border border-[#EAEBF3] bg-[#FAFBFD] hover:border-[#C7D2FE]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold ${
                          selected ? 'text-[#4F46E5]' : 'text-[#6B7280]'
                        }`}
                      >
                        {candidate.type_label}
                      </p>
                      <p className="mt-1 text-[14.5px] font-bold leading-[1.45] text-[#111827]">
                        {candidate.hook_text}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {selected ? (
                        <CheckCircle2 className="h-5 w-5 fill-[#4F46E5] text-white" />
                      ) : (
                        <span className="block h-5 w-5 rounded-full border-2 border-[#D1D5DB] bg-white" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5-Step Outline Preview */}
          <section className="rounded-3xl border border-[#EAEBF3] bg-white p-4 shadow-[0_2px_12px_rgba(17,24,39,0.03)] sm:p-5">
            <h2 className="text-[16px] font-bold text-[#111827]">5단 아웃라인 미리보기</h2>
            <p className="mt-2.5 text-[13.5px] leading-[1.6] font-medium text-[#6B7280]">
              {outlineSteps.map((step) => `[${step}]`).join(' → ')}
            </p>
          </section>

          {/* Primary Orange CTA */}
          <button
            type="button"
            disabled={isOpeningEditor}
            onClick={handleOpenEditor}
            className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#FF5A36] px-5 text-[15px] font-bold text-white shadow-[0_6px_16px_rgba(255,90,54,0.25)] transition-transform hover:bg-[#F04E2B] active:scale-[0.98] disabled:opacity-60"
          >
            {isOpeningEditor ? '에디터로 이동 중...' : '선택한 구조로 에디터 열기'}
          </button>
        </div>
      </div>
    </div>
  );
}
