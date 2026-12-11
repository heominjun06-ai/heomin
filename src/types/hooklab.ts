export type AppTab = 'home' | 'editor' | 'enroll' | 'calendar' | 'profile';

export type WritingTone = '두괄식(결론 먼저)' | '공감형(스토리)' | '정보형(요약)';
export type ContentFormat = '숏폼 대본 (릴스/쇼츠)' | '뉴스레터' | '카드뉴스';
export type TargetAudience = '1인 창작자' | '대학생' | '실무 마케터' | '브랜드 고객';

export type HookCategory = '전체' | '숏폼 훅' | '소제목 계층' | 'CTA 마이크로카피';

/**
 * Supabase `user_profiles` table schema
 */
export interface UserProfile {
  id: string;
  display_name: string;
  handle: string;
  plan: 'Starter' | 'Pro';
  credits: number;
  writing_tone: WritingTone;
  content_format: ContentFormat;
  target_audience: TargetAudience;
  streak_days: number;
  avg_retention_rate: number;
  cta_click_rate: number;
  weekly_publish_rate: number;
  weekly_published_count?: number;
  weekly_target_count?: number;
  onboarding_completed: boolean;
  updated_at?: string;
}

/**
 * Supabase `hook_templates` table schema
 */
export interface HookTemplate {
  id: string;
  category: Exclude<HookCategory, '전체'>;
  badge_label: string;
  hook_text: string;
  outline_preview: string;
  trend_rank: number | null;
  trend_title?: string;
  retention_rate: number;
  copy_count: number;
  tone?: string;
}

/**
 * Supabase `scripts` table schema
 */
export interface Script {
  id: string;
  user_id: string;
  title: string;
  topic_input: string;
  tags: string[];
  content_format: string;
  key_takeaway: string;
  hook_text: string;
  outline_steps: string[];
  body_text: string;
  cta_text: string;
  rhythm_score: number;
  status: 'draft' | 'review' | 'scheduled' | 'published';
  scheduled_at: string | null;
  created_at?: string;
  updated_at?: string;
}

/**
 * Supabase `script_feedbacks` table schema
 */
export interface ScriptFeedback {
  id: string;
  script_id: string;
  author_name: string;
  author_role: string;
  comment_text: string;
  suggested_patch?: string;
  is_resolved: boolean;
  is_applied?: boolean;
  created_at: string;
}

export interface HookCandidate {
  id: string;
  type_label: string;
  recommended?: boolean;
  hook_text: string;
}

export interface CalendarSlot {
  id: string;
  day_index: number; // 0 (월 12) ~ 6 (일 18)
  day_label: string;
  date_num: number;
  time_label: string;
  channel_label: string;
  script_id: string;
  is_golden_time?: boolean;
}
