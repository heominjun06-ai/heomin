import { Check, CheckCircle2, Zap } from 'lucide-react';
import { useState } from 'react';
import type { ContentFormat, TargetAudience, UserProfile, WritingTone } from '../types/hooklab';

interface OnboardingViewProps {
  profile: UserProfile;
  isSaving: boolean;
  onComplete: (selections: {
    writing_tone: WritingTone;
    content_format: ContentFormat;
    target_audience: TargetAudience;
  }) => Promise<void>;
}

const TONES: WritingTone[] = ['두괄식(결론 먼저)', '공감형(스토리)', '정보형(요약)'];

const FORMATS: Array<{ value: ContentFormat; desc: string }> = [
  { value: '숏폼 대본 (릴스/쇼츠)', desc: '첫 3초 오프닝과 30초 내외 리듬감 대본' },
  { value: '뉴스레터', desc: '오픈율을 높이는 제목과 소제목 계층 구조' },
  { value: '카드뉴스', desc: '저장·공유를 부르는 슬라이드별 핵심 카피' },
];

const AUDIENCES: TargetAudience[] = ['1인 창작자', '대학생', '실무 마케터', '브랜드 고객'];

const TONE_AFTER_EXAMPLES: Record<WritingTone, string> = {
  '두괄식(결론 먼저)': '마케터들이 몰래 쓰는 조회수 3배 공식',
  '공감형(스토리)': '매일 글쓰기 미루던 제가 7일 연속 올린 비결',
  '정보형(요약)': '저장률 2.4배 높이는 3초 오프닝 체크리스트 3가지',
};

export function OnboardingView({ profile, isSaving, onComplete }: OnboardingViewProps) {
  const [tone, setTone] = useState<WritingTone>(profile.writing_tone || '두괄식(결론 먼저)');
  const [format, setFormat] = useState<ContentFormat>(
    profile.content_format || '숏폼 대본 (릴스/쇼츠)',
  );
  const [audience, setAudience] = useState<TargetAudience>(profile.target_audience || '1인 창작자');

  const handleSubmit = async () => {
    await onComplete({
      writing_tone: tone,
      content_format: format,
      target_audience: audience,
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-32">
      <div className="mx-auto max-w-2xl px-5 pt-5">
        {/* Top Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-sm">
              <Zap className="h-4 w-4 fill-current" />
            </div>
            <span className="text-[17px] font-bold tracking-tight text-[#111827] whitespace-nowrap">
              훅랩 HookLab
            </span>
          </div>
          <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#4F46E5] tabular-nums">
            1/2단계
          </span>
        </header>

        {/* Progress Bar */}
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7F5]">
          <div className="h-full w-1/2 rounded-full bg-[#4F46E5] transition-all duration-300" />
        </div>

        {/* Hero Headline */}
        <h1
          className="mt-6 text-[23px] font-bold leading-[1.35] tracking-tight text-[#111827] sm:text-[26px]"
          style={{ textWrap: 'balance' }}
        >
          첫 3초에 스킵되는 글, 톤과 포맷 2가지만 고르면 달라집니다
        </h1>

        {/* Before / After Comparison Card */}
        <section className="mt-5 rounded-2xl border border-[#EAEBF3] bg-white p-4 shadow-[0_2px_10px_rgba(17,24,39,0.03)]">
          <div>
            <p className="text-xs font-medium text-[#6B7280]">Before (스킵 문장)</p>
            <p className="mt-1 text-[15px] text-[#6B7280] line-through decoration-[#9CA3AF]">
              오늘 추천할 앱을 소개합니다
            </p>
          </div>
          <div className="my-3 h-px bg-[#F0F1F7]" />
          <div>
            <p className="text-xs font-semibold text-[#4F46E5]">After (3초 훅)</p>
            <p className="mt-1 text-[15px] font-bold text-[#4F46E5]">
              {TONE_AFTER_EXAMPLES[tone]}
            </p>
          </div>
        </section>

        {/* 1. Writing Tone */}
        <section className="mt-6">
          <h2 className="text-[15px] font-bold text-[#111827]">1. 내 라이팅 톤 선택</h2>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {TONES.map((item) => {
              const selected = tone === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTone(item)}
                  className={`min-h-[42px] rounded-full px-4 py-2 text-[13px] font-semibold transition-all whitespace-nowrap ${
                    selected
                      ? 'border-[1.5px] border-[#4F46E5] bg-[#EEF0FF] text-[#4F46E5]'
                      : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#C7D2FE]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Content Format */}
        <section className="mt-6">
          <h2 className="text-[15px] font-bold text-[#111827]">2. 주력 콘텐츠 포맷</h2>
          <div className="mt-2.5 flex flex-col gap-2.5">
            {FORMATS.map((item) => {
              const selected = format === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFormat(item.value)}
                  className={`flex min-h-[68px] w-full items-center justify-between rounded-2xl px-4 py-3.5 text-left transition-all ${
                    selected
                      ? 'border-[1.5px] border-[#4F46E5] bg-[#F4F5FF]'
                      : 'border border-[#EAEBF3] bg-white hover:border-[#C7D2FE]'
                  }`}
                >
                  <div className="pr-3">
                    <p
                      className={`text-[15px] font-bold ${
                        selected ? 'text-[#4F46E5]' : 'text-[#111827]'
                      }`}
                    >
                      {item.value}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-[#6B7280]">{item.desc}</p>
                  </div>
                  <div className="shrink-0">
                    {selected ? (
                      <CheckCircle2 className="h-6 w-6 fill-[#4F46E5] text-white" />
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#D1D5DB] bg-white" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Target Audience */}
        <section className="mt-6">
          <h2 className="text-[15px] font-bold text-[#111827]">3. 타깃 독자</h2>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {AUDIENCES.map((item) => {
              const selected = audience === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setAudience(item)}
                  className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all whitespace-nowrap ${
                    selected
                      ? 'border-[1.5px] border-[#4F46E5] bg-[#EEF0FF] text-[#4F46E5]'
                      : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#C7D2FE]'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                  {item}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#ECEEF5] bg-white/95 px-5 pt-2.5 pb-4 backdrop-blur-md">
        <div className="mx-auto max-w-2xl">
          <p className="text-center text-[11.5px] text-[#6B7280]">
            카드 등록 없이 무료 5크레딧 · 내 말투 데이터 비공개 · 언제든 변경 가능
          </p>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSubmit}
            className="mt-2 flex h-[50px] w-full items-center justify-center rounded-2xl bg-[#FF5A36] px-5 text-[15px] font-bold text-white shadow-[0_6px_16px_rgba(255,90,54,0.28)] transition-transform active:scale-[0.98] disabled:opacity-60"
          >
            {isSaving ? '설정 저장 중...' : '내 첫 3초 훅 바로 뽑기 (무료 5크레딧)'}
          </button>
        </div>
      </div>
    </div>
  );
}
