import { Check, Flame, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FALLBACK_CALENDAR_DAYS, FALLBACK_CALENDAR_SLOTS } from '../data/fallbackData';
import type { CalendarSlot, Script, ScriptFeedback } from '../types/hooklab';

interface CalendarFeedbackViewProps {
  script: Script;
  feedbacks: ScriptFeedback[];
  onApplyFeedbackPatch: (feedback: ScriptFeedback) => Promise<void>;
  onToggleResolved: (feedback: ScriptFeedback) => Promise<void>;
  onSendComment: (commentText: string) => Promise<void>;
  onConfirmSchedule: (slotTimeLabel: string, dateNum: number) => Promise<void>;
}

const MONTH_DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export function CalendarFeedbackView({
  script,
  feedbacks,
  onApplyFeedbackPatch,
  onToggleResolved,
  onSendComment,
  onConfirmSchedule,
}: CalendarFeedbackViewProps) {
  const [viewMode, setViewMode] = useState<'주간' | '월간'>('주간');
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(3); // 목 15
  const [slots, setSlots] = useState<CalendarSlot[]>(FALLBACK_CALENDAR_SLOTS);
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const selectedDay = FALLBACK_CALENDAR_DAYS[selectedDayIdx] ?? FALLBACK_CALENDAR_DAYS[3];

  const daySlots = useMemo(() => {
    return slots.filter((s) => s.day_index === selectedDayIdx);
  }, [slots, selectedDayIdx]);

  const activeFeedbacks = useMemo(() => {
    const matching = feedbacks.filter((f) => f.script_id === script.id);
    return matching.length > 0 ? matching : feedbacks;
  }, [feedbacks, script.id]);

  const unresolvedCount = activeFeedbacks.filter((f) => !f.is_resolved).length;

  const handleAddSlot = () => {
    const alreadyExists = slots.some((s) => s.day_index === selectedDayIdx);
    const newSlot: CalendarSlot = {
      id: `slot-${selectedDay.date_num}-${Date.now()}`,
      day_index: selectedDayIdx,
      day_label: selectedDay.day_label,
      date_num: selectedDay.date_num,
      time_label: alreadyExists ? '21:30' : '20:00',
      channel_label: '릴스',
      script_id: script.id,
      is_golden_time: !alreadyExists,
    };
    setSlots((prev) => [...prev, newSlot]);
  };

  const handleSend = async () => {
    const trimmed = replyText.trim();
    if (!trimmed || isSending) return;
    setIsSending(true);
    try {
      await onSendComment(trimmed);
      setReplyText('');
    } finally {
      setIsSending(false);
    }
  };

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      await onConfirmSchedule('20:00', selectedDay.date_num);
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div className="pb-28 lg:pb-12">
      {/* Top Header */}
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[20px] font-bold tracking-tight text-[#111827] sm:text-2xl">
          발행 캘린더 & 피드백
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center rounded-full border border-[#E5E7EB] bg-white p-0.5">
            {(['월간', '주간'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`min-h-[32px] rounded-full px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                  viewMode === mode
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddSlot}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#EEF0FF] px-3 text-xs font-bold text-[#4F46E5] transition-colors hover:bg-[#E0E4FF] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            슬롯 추가
          </button>
        </div>
      </header>

      {/* Responsive 2-column grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left: Calendar + Slot Card */}
        <section className="rounded-3xl border border-[#EAEBF3] bg-white p-4 shadow-[0_2px_12px_rgba(17,24,39,0.03)] sm:p-5 lg:col-span-5">
          {viewMode === '주간' ? (
            <div className="grid grid-cols-7 gap-1.5">
              {FALLBACK_CALENDAR_DAYS.map((day) => {
                const selected = day.day_index === selectedDayIdx;
                const hasSlot = slots.some((s) => s.day_index === day.day_index);
                return (
                  <button
                    key={day.date_num}
                    type="button"
                    onClick={() => setSelectedDayIdx(day.day_index)}
                    className={`flex min-h-[60px] flex-col items-center justify-center rounded-2xl py-2 transition-all ${
                      selected
                        ? 'bg-[#4F46E5] text-white shadow-[0_4px_12px_rgba(79,70,229,0.28)]'
                        : 'text-[#374151] hover:bg-[#F6F7FB]'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-medium ${
                        selected ? 'text-white/85' : 'text-[#6B7280]'
                      }`}
                    >
                      {day.day_label}
                    </span>
                    <span className="mt-0.5 text-[15px] font-bold tabular-nums">
                      {day.date_num}
                    </span>
                    {hasSlot && !selected && (
                      <span className="mt-0.5 h-1 w-1 rounded-full bg-[#4F46E5]" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#4B5563]">
                <span>2026년 12월</span>
                <span>주간 슬롯 선택</span>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {['월', '화', '수', '목', '금', '토', '일'].map((d) => (
                  <span key={d} className="py-1 text-[11px] font-medium text-[#9CA3AF]">
                    {d}
                  </span>
                ))}
                {MONTH_DAYS.map((dateNum) => {
                  const mappedIdx = FALLBACK_CALENDAR_DAYS.findIndex((d) => d.date_num === dateNum);
                  const selected = mappedIdx !== -1 && mappedIdx === selectedDayIdx;
                  const hasSlot = slots.some((s) => s.date_num === dateNum);
                  return (
                    <button
                      key={dateNum}
                      type="button"
                      onClick={() => {
                        if (mappedIdx !== -1) setSelectedDayIdx(mappedIdx);
                      }}
                      className={`flex h-9 items-center justify-center rounded-xl text-xs font-semibold tabular-nums transition-colors ${
                        selected
                          ? 'bg-[#4F46E5] text-white'
                          : hasSlot
                            ? 'bg-[#EEF0FF] text-[#4F46E5]'
                            : 'text-[#4B5563] hover:bg-[#F6F7FB]'
                      }`}
                    >
                      {dateNum}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Golden Time Banner */}
          <div className="mt-4 flex items-center gap-2 rounded-full bg-[#FFF2EE] px-3.5 py-2 text-xs font-bold text-[#EA580C]">
            <Flame className="h-3.5 w-3.5 shrink-0 fill-current" />
            <span className="truncate">
              {selectedDay.day_label} 20:00 팔로워 활성 골든타임 · 추천 마감 52분 남음
            </span>
          </div>

          {/* Slot Cards */}
          <div className="mt-3.5 flex flex-col gap-2.5">
            {daySlots.length > 0 ? (
              daySlots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAEBF3] bg-[#FAFBFD] px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#4F46E5] tabular-nums">
                      [{slot.time_label} {slot.channel_label}]
                    </p>
                    <p className="mt-1 truncate text-[14.5px] font-bold text-[#111827]">
                      {script.title}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${
                      script.status === 'scheduled'
                        ? 'bg-[#ECFDF5] text-[#059669]'
                        : 'bg-[#EEF0FF] text-[#4F46E5]'
                    }`}
                  >
                    {script.status === 'scheduled'
                      ? '예약 확정'
                      : `검토 중 (코멘트 ${unresolvedCount})`}
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-[#FAFBFD] px-4 py-5 text-center">
                <p className="text-xs font-medium text-[#6B7280]">
                  {selectedDay.day_label}요일 {selectedDay.date_num}일에 예약된 슬롯이 없습니다.
                </p>
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="mt-2 rounded-xl bg-[#EEF0FF] px-3.5 py-1.5 text-xs font-bold text-[#4F46E5]"
                >
                  + 이 날짜에 슬롯 추가
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right: 1:1 Feedback Thread + Final Confirm CTA */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <section className="rounded-3xl border border-[#EAEBF3] bg-white p-4 shadow-[0_2px_12px_rgba(17,24,39,0.03)] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#111827]">1:1 피드백 스레드</h2>
              <span className="text-xs font-medium text-[#6B7280]">
                평균 수정 2.3회 · 반영이 곧 발행
              </span>
            </div>

            {/* Quoted Excerpt */}
            <div className="mt-3.5 rounded-xl bg-[#EEF0FF]/70 px-4 py-3 text-[13.5px] font-medium text-[#374151]">
              “그래서 오늘은 제가 직접 써본 3가지 방법을...”
            </div>

            {/* Feedback List */}
            <div className="mt-4 divide-y divide-[#F0F1F7]">
              {activeFeedbacks.map((fb, idx) => {
                const avatarChar = fb.author_name.slice(0, 1);
                const isCoral = idx % 2 === 1;
                return (
                  <div key={fb.id} className="py-3.5 first:pt-1 last:pb-1">
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          isCoral
                            ? 'bg-[#FFF0EC] text-[#EA580C]'
                            : 'bg-[#EEF0FF] text-[#4F46E5]'
                        }`}
                      >
                        {avatarChar}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13.5px] font-bold text-[#111827]">
                            {fb.author_name} · {fb.author_role}
                          </p>
                          <span className="text-xs text-[#9CA3AF] whitespace-nowrap">
                            {fb.created_at}
                          </span>
                        </div>

                        <p
                          className={`mt-1 text-[13.5px] leading-[1.55] ${
                            fb.is_resolved ? 'text-[#9CA3AF] line-through' : 'text-[#374151]'
                          }`}
                        >
                          {fb.comment_text}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
                          {fb.suggested_patch && !fb.is_resolved && (
                            <button
                              type="button"
                              onClick={() => onApplyFeedbackPatch(fb)}
                              disabled={fb.is_applied}
                              className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold transition-colors whitespace-nowrap ${
                                fb.is_applied
                                  ? 'bg-[#ECFDF5] text-[#059669]'
                                  : 'bg-[#4F46E5] text-white hover:bg-[#4338CA]'
                              }`}
                            >
                              {fb.is_applied ? '반영 완료' : '원클릭 반영'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onToggleResolved(fb)}
                            className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                              fb.is_resolved
                                ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#059669]'
                                : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#4F46E5]'
                            }`}
                          >
                            {fb.is_resolved && <Check className="h-3.5 w-3.5" />}
                            <span>{fb.is_resolved ? '해결됨 ✓' : '해결됨'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Reply Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="mt-4 flex items-center gap-2"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="코멘트 답글 남기기..."
                className="min-h-[44px] flex-1 rounded-2xl border border-[#E5E7EB] bg-[#FAFBFD] px-4 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#4F46E5] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSending || !replyText.trim()}
                className="min-h-[44px] shrink-0 rounded-2xl bg-[#EEF0FF] px-4 text-sm font-bold text-[#4F46E5] transition-colors hover:bg-[#E0E4FF] disabled:opacity-50 whitespace-nowrap"
              >
                {isSending ? '전송 중' : '전송'}
              </button>
            </form>
          </section>

          {/* Bottom Confirm CTA */}
          <button
            type="button"
            disabled={isConfirming}
            onClick={handleConfirm}
            className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#FF5A36] px-5 text-[15px] font-bold text-white shadow-[0_6px_16px_rgba(255,90,54,0.25)] transition-transform hover:bg-[#F04E2B] active:scale-[0.98] disabled:opacity-60"
          >
            {script.status === 'scheduled'
              ? `${selectedDay.day_label} 20:00 골든타임 예약 확정 완료 ✓`
              : `${selectedDay.day_label} 20:00 골든타임 예약 확정하기`}
          </button>
        </div>
      </div>
    </div>
  );
}
