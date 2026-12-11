import { AlertTriangle, ArrowLeft, Pin, RotateCcw, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  analyzeHookMetrics,
  computeRhythmScore,
  findLongParagraphIndex,
  refineScriptWithPolish,
  splitParagraphIntoTwo,
} from '../services/hooklabService';
import type { Script, UserProfile } from '../types/hooklab';

interface DetailsEditorViewProps {
  profile: UserProfile;
  script: Script;
  onBack: () => void;
  onUpdateScript: (patch: Partial<Script>) => Promise<void>;
  onSpendCreditForRefine: () => Promise<boolean>;
  onReserveSchedule: () => Promise<void>;
}

const CTA_PRESETS = [
  '저장해두고 내일 써먹기 (클릭률 6.8%)',
  "댓글에 '루틴' 남기기",
  '프로필 링크에서 체크리스트 받기',
];

export function DetailsEditorView({
  profile,
  script,
  onBack,
  onUpdateScript,
  onSpendCreditForRefine,
  onReserveSchedule,
}: DetailsEditorViewProps) {
  const [title, setTitle] = useState(script.title);
  const [keyTakeaway, setKeyTakeaway] = useState(script.key_takeaway);
  const [hookText, setHookText] = useState(script.hook_text);
  const [bodyText, setBodyText] = useState(script.body_text);
  const [ctaText, setCtaText] = useState(script.cta_text);
  const [undoSnapshot, setUndoSnapshot] = useState<{
    hook_text: string;
    body_text: string;
  } | null>(null);
  const [saveState, setSaveState] = useState<'저장됨' | '저장 중...'>('저장됨');
  const [isRefining, setIsRefining] = useState(false);

  // Sync local editor when active script switches
  useEffect(() => {
    setTitle(script.title);
    setKeyTakeaway(script.key_takeaway);
    setHookText(script.hook_text);
    setBodyText(script.body_text);
    setCtaText(script.cta_text);
    setUndoSnapshot(null);
  }, [script.id]);

  const hookMetrics = useMemo(() => analyzeHookMetrics(hookText), [hookText]);
  const longPara = useMemo(() => findLongParagraphIndex(bodyText), [bodyText]);
  const rhythm = useMemo(() => computeRhythmScore(hookText, bodyText), [hookText, bodyText]);
  const paragraphs = useMemo(() => bodyText.split(/\n\n+/), [bodyText]);

  const persistDraft = async (patch: Partial<Script>) => {
    setSaveState('저장 중...');
    const nextHook = patch.hook_text ?? hookText;
    const nextBody = patch.body_text ?? bodyText;
    const nextScore = computeRhythmScore(nextHook, nextBody).score;
    await onUpdateScript({
      ...patch,
      rhythm_score: nextScore,
    });
    setSaveState('저장됨');
  };

  const handleParagraphChange = (idx: number, nextValue: string) => {
    const nextParagraphs = [...paragraphs];
    nextParagraphs[idx] = nextValue;
    const joined = nextParagraphs.join('\n\n');
    setBodyText(joined);
  };

  const handleSplitLongSentence = async () => {
    if (!longPara) return;
    setUndoSnapshot({ hook_text: hookText, body_text: bodyText });
    const nextParagraphs = [...paragraphs];
    nextParagraphs[longPara.index] = splitParagraphIntoTwo(nextParagraphs[longPara.index]);
    const joined = nextParagraphs.join('\n\n');
    setBodyText(joined);
    await persistDraft({ body_text: joined });
  };

  const handleAiRefine = async () => {
    setIsRefining(true);
    try {
      const ok = await onSpendCreditForRefine();
      if (!ok) return;
      setUndoSnapshot({ hook_text: hookText, body_text: bodyText });
      const polished = refineScriptWithPolish(hookText, bodyText);
      setHookText(polished.hook_text);
      setBodyText(polished.body_text);
      await persistDraft({
        hook_text: polished.hook_text,
        body_text: polished.body_text,
      });
    } finally {
      setIsRefining(false);
    }
  };

  const handleUndo = async () => {
    if (!undoSnapshot) return;
    setHookText(undoSnapshot.hook_text);
    setBodyText(undoSnapshot.body_text);
    await persistDraft({
      hook_text: undoSnapshot.hook_text,
      body_text: undoSnapshot.body_text,
    });
    setUndoSnapshot(null);
  };

  const handleSelectCta = async (cta: string) => {
    setCtaText(cta);
    await persistDraft({ cta_text: cta });
  };

  return (
    <div className="pb-44 lg:pb-12">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            aria-label="이전 화면으로"
            onClick={onBack}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#111827] hover:bg-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => persistDraft({ title })}
            aria-label="대본 제목"
            className="min-w-0 flex-1 truncate bg-transparent text-[17px] font-bold text-[#111827] focus:outline-none sm:text-xl"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="직전 수정 되돌리기"
            disabled={!undoSnapshot}
            onClick={handleUndo}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5563] transition-colors hover:bg-white disabled:opacity-35"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold text-[#059669] whitespace-nowrap">
            {saveState}
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#EEF0FF] px-2.5 py-1 text-xs font-bold text-[#4F46E5] tabular-nums">
            <Zap className="h-3 w-3 fill-current" />
            {profile.credits}
          </span>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div className="flex flex-col gap-4 lg:col-span-8">
          {/* Pinned Key Takeaway */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#DCE0FA] bg-[#EEF0FF]/70 px-4 py-3">
            <Pin className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5] rotate-45" />
            <input
              type="text"
              value={keyTakeaway}
              onChange={(e) => setKeyTakeaway(e.target.value)}
              onBlur={() => persistDraft({ key_takeaway: keyTakeaway })}
              aria-label="한 줄 핵심 결론"
              className="w-full bg-transparent text-[13.5px] font-semibold leading-[1.45] text-[#111827] focus:outline-none"
            />
          </div>

          {/* Main Script Card */}
          <section className="rounded-3xl border border-[#EAEBF3] bg-white p-5 shadow-[0_2px_12px_rgba(17,24,39,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#FFF0EC] px-3 py-1 text-xs font-bold text-[#EA580C]">
                0~3초 훅 슬롯
              </span>
              <span
                className={`text-xs font-bold tabular-nums ${
                  hookMetrics.isOk ? 'text-[#059669]' : 'text-[#EA580C]'
                }`}
              >
                {hookMetrics.charCount}자 · 발화 {hookMetrics.seconds}초{' '}
                {hookMetrics.isOk ? 'OK' : '다소 김'}
              </span>
            </div>

            <textarea
              rows={2}
              value={hookText}
              onChange={(e) => setHookText(e.target.value)}
              onBlur={() => persistDraft({ hook_text: hookText })}
              aria-label="0~3초 훅 문구"
              className="mt-3 w-full resize-none bg-transparent text-[17.5px] font-bold leading-[1.45] text-[#111827] focus:outline-none"
            />

            <div className="my-4 h-px bg-[#F0F1F7]" />

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#6B7280]">[본문 스토리텔링]</span>
              <span className="text-xs font-medium text-[#6B7280]">호흡 3줄 이하</span>
            </div>

            <div className="mt-3 flex flex-col gap-4">
              {paragraphs.map((para, idx) => {
                const isFlagged = longPara?.index === idx;
                return (
                  <div key={idx}>
                    <textarea
                      rows={isFlagged ? 4 : 3}
                      value={para}
                      onChange={(e) => handleParagraphChange(idx, e.target.value)}
                      onBlur={() => persistDraft({ body_text: bodyText })}
                      aria-label={`본문 단락 ${idx + 1}`}
                      className={`w-full resize-none bg-transparent text-[15px] leading-[1.65] text-[#1F2937] focus:outline-none ${
                        isFlagged ? 'border-b-2 border-[#FF5A36] pb-2' : ''
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* 4-Line Breath Warning Callout */}
            {longPara && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#FDBA74] bg-[#FFF7F5] px-4 py-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
                  <p className="text-[13px] font-semibold leading-[1.4] text-[#C2410C]">
                    문장이 {longPara.lineCount}줄이에요 · 2문장으로 나누면 완독률 +14%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSplitLongSentence}
                  className="min-h-[36px] shrink-0 rounded-xl border border-[#E5E7EB] bg-white px-3.5 text-xs font-bold text-[#111827] shadow-xs transition-colors hover:border-[#4F46E5] hover:text-[#4F46E5] whitespace-nowrap"
                >
                  나누기
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Right / Bottom Sticky Rhythm & Action Dock */}
        <aside className="fixed bottom-[64px] left-0 right-0 z-30 border-t border-[#E6E8F0] bg-white/95 px-4 pt-3 pb-3 backdrop-blur-md lg:static lg:col-span-4 lg:rounded-3xl lg:border lg:border-[#EAEBF3] lg:bg-white lg:p-5 lg:shadow-[0_2px_12px_rgba(17,24,39,0.03)]">
          {/* Rhythm Score Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-bold text-[#111827] whitespace-nowrap">
                문장 호흡·리듬 점수
              </span>
              <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#059669] tabular-nums whitespace-nowrap">
                {rhythm.score}점 · {rhythm.label}
              </span>
            </div>
            <div className="h-2 w-20 overflow-hidden rounded-full bg-[#E5E7EB] shrink-0">
              <div
                className="h-full rounded-full bg-[#059669] transition-all duration-300"
                style={{ width: `${rhythm.score}%` }}
              />
            </div>
          </div>

          {/* CTA Chips */}
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar lg:flex-wrap lg:overflow-visible">
            {CTA_PRESETS.map((preset) => {
              const selected = ctaText === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSelectCta(preset)}
                  className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'border-[1.5px] border-[#4F46E5] bg-[#EEF0FF] text-[#4F46E5]'
                      : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#C7D2FE]'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>

          {/* Action Row */}
          <div className="mt-3 flex items-center justify-between gap-2 lg:flex-col lg:items-stretch lg:gap-2.5">
            <p className="text-[11px] leading-[1.35] text-[#6B7280] lg:text-xs">
              원문 뉘앙스 90% 유지 · 1탭 복구
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isRefining}
                onClick={handleAiRefine}
                className="flex min-h-[42px] flex-1 items-center justify-center rounded-xl bg-[#4F46E5] px-3.5 text-[13px] font-bold text-white transition-colors hover:bg-[#4338CA] active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
              >
                {isRefining ? '다듬는 중...' : 'AI 다듬기 (1크레딧)'}
              </button>
              <button
                type="button"
                onClick={onReserveSchedule}
                className="flex min-h-[42px] items-center justify-center rounded-xl bg-[#FF5A36] px-4 text-[13px] font-bold text-white shadow-sm transition-colors hover:bg-[#F04E2B] active:scale-[0.98] whitespace-nowrap"
              >
                예약하기
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
