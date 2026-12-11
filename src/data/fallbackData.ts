import type {
  CalendarSlot,
  HookCandidate,
  HookTemplate,
  Script,
  ScriptFeedback,
  UserProfile,
} from '../types/hooklab';

export const DEFAULT_USER_ID = '00000000-0000-4000-8000-000000000001';
export const DEFAULT_SCRIPT_ID = '10000000-0000-4000-8000-000000000001';

export const FALLBACK_USER_PROFILE: UserProfile = {
  id: DEFAULT_USER_ID,
  display_name: '김도연',
  handle: '@doyeon_log',
  plan: 'Starter',
  credits: 5,
  writing_tone: '두괄식(결론 먼저)',
  content_format: '숏폼 대본 (릴스/쇼츠)',
  target_audience: '1인 창작자',
  streak_days: 7,
  avg_retention_rate: 72.4,
  cta_click_rate: 6.8,
  weekly_publish_rate: 88,
  weekly_published_count: 7,
  weekly_target_count: 8,
  onboarding_completed: false,
};

export const FALLBACK_HOOK_TEMPLATES: HookTemplate[] = [
  {
    id: 'ht-trend-1',
    category: '숏폼 훅',
    badge_label: '3초 이탈 방지 · 두괄식',
    trend_rank: 1,
    trend_title: '#1 반전형 숏폼 오프닝',
    hook_text: '“남들 다 쓰는 그 템플릿, 조회수 망하는 지름길입니다”',
    outline_preview: '[훅] → [핵심 3줄 불릿] → [저장 유도 CTA]',
    retention_rate: 78,
    copy_count: 1420,
    tone: '두괄식(결론 먼저)',
  },
  {
    id: 'ht-trend-2',
    category: '숏폼 훅',
    badge_label: '숫자 대비 · 정보형',
    trend_rank: 2,
    trend_title: '#2 숫자 대비형 3초 오프닝',
    hook_text: '“딱 25분만 바꿔도 내일 아침 집중력이 3배 달라집니다”',
    outline_preview: '[숫자 훅] → [실험 전후 비교] → [실천 루틴 3가지]',
    retention_rate: 74,
    copy_count: 980,
    tone: '정보형(요약)',
  },
  {
    id: 'ht-trend-3',
    category: '소제목 계층',
    badge_label: '손실 회피 · 두괄식',
    trend_rank: 3,
    trend_title: '#3 손실회피형 문제 제기',
    hook_text: '“매일 야근하는데 결과물이 안 남는 사람들의 공통 습관 1가지”',
    outline_preview: '[문제 진단] → [원인 짚기] → [대체 루틴 제안]',
    retention_rate: 71,
    copy_count: 845,
    tone: '두괄식(결론 먼저)',
  },
  {
    id: 'ht-cta-1',
    category: 'CTA 마이크로카피',
    badge_label: '마이크로카피 템플릿 · 공감형',
    trend_rank: null,
    hook_text: '“팔로우 버튼 누르기 망설이는 독자용 마지막 1줄”',
    outline_preview: '[공감 질문] → [가치 1줄 요약] → [부드러운 팔로우 유도]',
    retention_rate: 69,
    copy_count: 612,
    tone: '공감형(스토리)',
  },
  {
    id: 'ht-sub-1',
    category: '소제목 계층',
    badge_label: '스캔 가능 구조 · 정보형',
    trend_rank: null,
    hook_text: '“스크롤 내리는 손가락을 멈추는 3단 소제목 공식”',
    outline_preview: '[결론 소제목] → [핵심 근거 2줄] → [체크리스트 요약]',
    retention_rate: 73,
    copy_count: 530,
    tone: '정보형(요약)',
  },
  {
    id: 'ht-cta-2',
    category: 'CTA 마이크로카피',
    badge_label: '저장 전환 +6.8% · 두괄식',
    trend_rank: null,
    hook_text: '“저장만 해두고 안 보는 사람도 바로 따라 하는 5분 루틴”',
    outline_preview: '[저장 이유 제시] → [3단계 요약] → [댓글 키워드 트리거]',
    retention_rate: 76,
    copy_count: 790,
    tone: '두괄식(결론 먼저)',
  },
];

export const FALLBACK_HOOK_CANDIDATES: HookCandidate[] = [
  {
    id: 'cand-1',
    type_label: '① 반전형',
    hook_text: '“밤샘 공부가 성적 망치는 진짜 이유”',
  },
  {
    id: 'cand-2',
    type_label: '② 손실회피형',
    hook_text: '“커피 3잔 마시고도 집중 안 된다면?”',
  },
  {
    id: 'cand-3',
    type_label: '③ 숫자형 · 추천',
    recommended: true,
    hook_text: '“딱 25분만 바꿔도 내일 아침이 달라집니다”',
  },
];

export const FALLBACK_SCRIPTS: Script[] = [
  {
    id: DEFAULT_SCRIPT_ID,
    user_id: DEFAULT_USER_ID,
    title: 'Z세대 시간관리 숏폼 대본',
    topic_input: '대학생 시험기간 밤샘 공부 대신 25분 뽀모도로, 카페인 줄이기, 다음날 컨디션 망함...',
    tags: ['#반전', '#경험담', '#리스트형'],
    content_format: '숏폼 대본',
    key_takeaway: "한 줄 핵심 결론: 대학생은 '계획표'가 아니라 '시작 5분 루틴'에 반응한다",
    hook_text: '“다이어리 쓰다가 3일 만에 포기한 이유?”',
    outline_steps: ['1. 3초 훅', '2. 공감 문제', '3. 핵심 불릿 3개', '4. 반전 팁', '5. 저장 CTA'],
    body_text:
      '매번 거창한 주간 계획표부터 세우니까 월요일 저녁부터 지칩니다. 딱 5분만 책상에 앉는 루틴으로 바꿔보세요.\n\n아침에 일어나자마자 오늘 할 일 열 가지를 전부 적고 시간대별로 색깔을 칠하는 과정 자체가 이미 에너지를 다 써버리는 원인이 됩니다.',
    cta_text: '저장해두고 내일 써먹기 (클릭률 6.8%)',
    rhythm_score: 87,
    status: 'review',
    scheduled_at: '2026-12-17T20:00:00+09:00',
    created_at: '2026-12-10T18:00:00Z',
    updated_at: '2026-12-10T20:10:00Z',
  },
];

export const FALLBACK_FEEDBACKS: ScriptFeedback[] = [
  {
    id: 'fb-1',
    script_id: DEFAULT_SCRIPT_ID,
    author_name: '민지',
    author_role: '편집자',
    comment_text: "서론이 조금 길어요! 2번 '25분 루틴'을 첫 문장으로 올리면 유지율이 오를 듯해요.",
    suggested_patch: '딱 25분 루틴으로 바꿔보세요. 거창한 주간 계획표 대신 첫 5분만 책상에 앉아 시작하는 겁니다.',
    is_resolved: false,
    is_applied: false,
    created_at: '12분 전',
  },
  {
    id: 'fb-2',
    script_id: DEFAULT_SCRIPT_ID,
    author_name: '수현',
    author_role: '마케터',
    comment_text: '마지막 저장 유도 문구는 클릭률 6.8% 버전으로 고정하면 좋겠어요.',
    suggested_patch: '저장해두고 내일 써먹기 (클릭률 6.8%)',
    is_resolved: false,
    is_applied: false,
    created_at: '5분 전',
  },
];

export const FALLBACK_CALENDAR_DAYS: Array<{
  day_index: number;
  day_label: string;
  date_num: number;
}> = [
  { day_index: 0, day_label: '월', date_num: 12 },
  { day_index: 1, day_label: '화', date_num: 13 },
  { day_index: 2, day_label: '수', date_num: 14 },
  { day_index: 3, day_label: '목', date_num: 15 },
  { day_index: 4, day_label: '금', date_num: 16 },
  { day_index: 5, day_label: '토', date_num: 17 },
  { day_index: 6, day_label: '일', date_num: 18 },
];

export const FALLBACK_CALENDAR_SLOTS: CalendarSlot[] = [
  {
    id: 'slot-thu-20',
    day_index: 3,
    day_label: '목',
    date_num: 15,
    time_label: '20:00',
    channel_label: '릴스',
    script_id: DEFAULT_SCRIPT_ID,
    is_golden_time: true,
  },
];

export const STREAK_HEATMAP_LEVELS: number[] = [
  0, 1, 3, 0, 1, 3, 3,
  3, 3, 1, 3, 3, 3, 4, // 4 = today's coral highlight
];
