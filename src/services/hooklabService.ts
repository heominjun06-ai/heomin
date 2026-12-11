import {
  DEFAULT_SCRIPT_ID,
  DEFAULT_USER_ID,
  FALLBACK_FEEDBACKS,
  FALLBACK_HOOK_TEMPLATES,
  FALLBACK_SCRIPTS,
  FALLBACK_USER_PROFILE,
} from '../data/fallbackData';
import { supabase } from '../lib/supabase';
import type {
  HookCandidate,
  HookTemplate,
  Script,
  ScriptFeedback,
  UserProfile,
} from '../types/hooklab';

const STORAGE_KEYS = {
  profile: 'hooklab_profile_v1',
  scripts: 'hooklab_scripts_v1',
  feedbacks: 'hooklab_feedbacks_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export async function loadInitialData(): Promise<{
  profile: UserProfile;
  templates: HookTemplate[];
  scripts: Script[];
  feedbacks: ScriptFeedback[];
  supabaseConnected: boolean;
}> {
  const localProfile = readLocal<UserProfile>(STORAGE_KEYS.profile, FALLBACK_USER_PROFILE);
  const localScripts = readLocal<Script[]>(STORAGE_KEYS.scripts, FALLBACK_SCRIPTS);
  const localFeedbacks = readLocal<ScriptFeedback[]>(STORAGE_KEYS.feedbacks, FALLBACK_FEEDBACKS);

  if (!supabase) {
    return {
      profile: localProfile,
      templates: FALLBACK_HOOK_TEMPLATES,
      scripts: localScripts,
      feedbacks: localFeedbacks,
      supabaseConnected: false,
    };
  }

  let supabaseConnected = false;
  let profile = localProfile;
  let templates = FALLBACK_HOOK_TEMPLATES;
  let scripts = localScripts;
  let feedbacks = localFeedbacks;

  try {
    const [profileRes, templatesRes, scriptsRes, feedbacksRes] = await Promise.all([
      supabase.from('user_profiles').select('*').limit(1),
      supabase.from('hook_templates').select('*').order('trend_rank', { ascending: true, nullsFirst: false }),
      supabase.from('scripts').select('*').order('updated_at', { ascending: false }),
      supabase.from('script_feedbacks').select('*').order('created_at', { ascending: true }),
    ]);

    if (!profileRes.error && profileRes.data && profileRes.data.length > 0) {
      const row = profileRes.data[0];
      profile = {
        ...FALLBACK_USER_PROFILE,
        ...row,
      };
      supabaseConnected = true;
      writeLocal(STORAGE_KEYS.profile, profile);
    }

    if (!templatesRes.error && templatesRes.data && templatesRes.data.length > 0) {
      templates = templatesRes.data.map((row, idx) => ({
        ...FALLBACK_HOOK_TEMPLATES[idx % FALLBACK_HOOK_TEMPLATES.length],
        ...row,
      }));
      supabaseConnected = true;
    }

    if (!scriptsRes.error && scriptsRes.data && scriptsRes.data.length > 0) {
      scripts = scriptsRes.data.map((row) => ({
        ...FALLBACK_SCRIPTS[0],
        ...row,
        tags: Array.isArray(row.tags) ? row.tags : FALLBACK_SCRIPTS[0].tags,
        outline_steps: Array.isArray(row.outline_steps)
          ? row.outline_steps
          : FALLBACK_SCRIPTS[0].outline_steps,
      }));
      supabaseConnected = true;
      writeLocal(STORAGE_KEYS.scripts, scripts);
    }

    if (!feedbacksRes.error && feedbacksRes.data && feedbacksRes.data.length > 0) {
      feedbacks = feedbacksRes.data.map((row) => ({
        ...row,
        is_resolved: Boolean(row.is_resolved),
      }));
      supabaseConnected = true;
      writeLocal(STORAGE_KEYS.feedbacks, feedbacks);
    }
  } catch {
    // Graceful fallback to local/sample data
  }

  return {
    profile,
    templates,
    scripts,
    feedbacks,
    supabaseConnected,
  };
}

export async function saveUserProfile(
  profile: UserProfile,
  patch: Partial<UserProfile>,
): Promise<UserProfile> {
  const updated: UserProfile = {
    ...profile,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  writeLocal(STORAGE_KEYS.profile, updated);

  if (supabase) {
    try {
      const payload = {
        id: updated.id || DEFAULT_USER_ID,
        display_name: updated.display_name,
        handle: updated.handle,
        plan: updated.plan,
        credits: updated.credits,
        writing_tone: updated.writing_tone,
        content_format: updated.content_format,
        target_audience: updated.target_audience,
        streak_days: updated.streak_days,
        avg_retention_rate: updated.avg_retention_rate,
        cta_click_rate: updated.cta_click_rate,
        weekly_publish_rate: updated.weekly_publish_rate,
        onboarding_completed: updated.onboarding_completed,
      };
      const { error } = await supabase
        .from('user_profiles')
        .upsert(payload, { onConflict: 'id' });
      if (error) {
        await supabase
          .from('user_profiles')
          .update({
            credits: updated.credits,
            writing_tone: updated.writing_tone,
            content_format: updated.content_format,
            target_audience: updated.target_audience,
            plan: updated.plan,
          })
          .eq('id', updated.id);
      }
    } catch {
      // Persisted locally as fallback
    }
  }

  return updated;
}

export async function createScript(newScriptInput: Omit<Script, 'id' | 'created_at' | 'updated_at'>): Promise<Script> {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `script-${Date.now()}`;
  const now = new Date().toISOString();
  const created: Script = {
    ...newScriptInput,
    id,
    created_at: now,
    updated_at: now,
  };

  const existing = readLocal<Script[]>(STORAGE_KEYS.scripts, FALLBACK_SCRIPTS);
  const nextList = [created, ...existing];
  writeLocal(STORAGE_KEYS.scripts, nextList);

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('scripts')
        .insert({
          user_id: created.user_id,
          title: created.title,
          topic_input: created.topic_input,
          tags: created.tags,
          content_format: created.content_format,
          key_takeaway: created.key_takeaway,
          hook_text: created.hook_text,
          outline_steps: created.outline_steps,
          body_text: created.body_text,
          cta_text: created.cta_text,
          rhythm_score: created.rhythm_score,
          status: created.status,
          scheduled_at: created.scheduled_at,
        })
        .select()
        .single();

      if (!error && data) {
        const synced: Script = { ...created, ...data };
        writeLocal(STORAGE_KEYS.scripts, [synced, ...existing]);
        return synced;
      }
    } catch {
      // Fallback already persisted locally
    }
  }

  return created;
}

export async function updateScript(script: Script, patch: Partial<Script>): Promise<Script> {
  const updated: Script = {
    ...script,
    ...patch,
    updated_at: new Date().toISOString(),
  };

  const existing = readLocal<Script[]>(STORAGE_KEYS.scripts, FALLBACK_SCRIPTS);
  const nextList = existing.some((s) => s.id === updated.id)
    ? existing.map((s) => (s.id === updated.id ? updated : s))
    : [updated, ...existing];
  writeLocal(STORAGE_KEYS.scripts, nextList);

  if (supabase) {
    try {
      await supabase
        .from('scripts')
        .update({
          title: updated.title,
          key_takeaway: updated.key_takeaway,
          hook_text: updated.hook_text,
          body_text: updated.body_text,
          cta_text: updated.cta_text,
          rhythm_score: updated.rhythm_score,
          status: updated.status,
          scheduled_at: updated.scheduled_at,
          updated_at: updated.updated_at,
        })
        .eq('id', updated.id);
    } catch {
      // Local persistence already updated
    }
  }

  return updated;
}

export async function addScriptFeedback(input: {
  script_id: string;
  author_name: string;
  author_role: string;
  comment_text: string;
}): Promise<ScriptFeedback> {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `fb-${Date.now()}`;
  const created: ScriptFeedback = {
    id,
    script_id: input.script_id || DEFAULT_SCRIPT_ID,
    author_name: input.author_name,
    author_role: input.author_role,
    comment_text: input.comment_text,
    is_resolved: false,
    is_applied: false,
    created_at: '방금 전',
  };

  const existing = readLocal<ScriptFeedback[]>(STORAGE_KEYS.feedbacks, FALLBACK_FEEDBACKS);
  writeLocal(STORAGE_KEYS.feedbacks, [...existing, created]);

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('script_feedbacks')
        .insert({
          script_id: created.script_id,
          author_name: created.author_name,
          author_role: created.author_role,
          comment_text: created.comment_text,
          is_resolved: false,
        })
        .select()
        .single();

      if (!error && data) {
        return {
          ...created,
          ...data,
          created_at: '방금 전',
        };
      }
    } catch {
      // Local persistence already updated
    }
  }

  return created;
}

export async function updateScriptFeedback(
  feedback: ScriptFeedback,
  patch: Partial<ScriptFeedback>,
): Promise<ScriptFeedback> {
  const updated: ScriptFeedback = {
    ...feedback,
    ...patch,
  };

  const existing = readLocal<ScriptFeedback[]>(STORAGE_KEYS.feedbacks, FALLBACK_FEEDBACKS);
  const nextList = existing.map((f) => (f.id === updated.id ? updated : f));
  writeLocal(STORAGE_KEYS.feedbacks, nextList);

  if (supabase) {
    try {
      await supabase
        .from('script_feedbacks')
        .update({
          is_resolved: updated.is_resolved,
        })
        .eq('id', updated.id);
    } catch {
      // Local persistence already updated
    }
  }

  return updated;
}

/**
 * Domain helpers: speech duration, rhythm analysis, sentence splitting, and hook generation
 */
export function analyzeHookMetrics(hookText: string): { charCount: number; seconds: string; isOk: boolean } {
  const cleaned = hookText.replace(/[“”"'\s]/g, '');
  const charCount = cleaned.length;
  const rawSeconds = Math.max(0.8, Number((charCount * 0.2).toFixed(1)));
  return {
    charCount,
    seconds: rawSeconds.toFixed(1),
    isOk: rawSeconds <= 3.2,
  };
}

export function findLongParagraphIndex(bodyText: string): { index: number; lineCount: number } | null {
  const paragraphs = bodyText.split(/\n\n+/);
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i].trim();
    // Estimate mobile card wrapping (~19 chars per line)
    const estimatedLines = Math.ceil(p.length / 19);
    if (estimatedLines >= 4 || p.length >= 64) {
      return { index: i, lineCount: Math.max(4, estimatedLines) };
    }
  }
  return null;
}

export function splitParagraphIntoTwo(paragraph: string): string {
  const trimmed = paragraph.trim();
  const connectors = ['과정을 ', '때문에 ', '하지만 ', '그래서 ', '전부 적고 ', '하고 '];
  for (const conn of connectors) {
    const pos = trimmed.indexOf(conn);
    if (pos > 16 && pos < trimmed.length - 12) {
      const splitPoint = pos + conn.length - 1;
      const part1 = trimmed.slice(0, splitPoint).trim();
      const part2 = trimmed.slice(splitPoint).trim();
      const normalized1 = part1.endsWith('.') || part1.endsWith('다') ? part1 : `${part1} 때문이에요.`;
      return `${normalized1}\n\n${part2}`;
    }
  }

  const mid = Math.floor(trimmed.length / 2);
  const spaceAfterMid = trimmed.indexOf(' ', mid);
  const splitAt = spaceAfterMid !== -1 ? spaceAfterMid : mid;
  const first = trimmed.slice(0, splitAt).trim();
  const second = trimmed.slice(splitAt).trim();
  return `${first}.\n\n${second}`;
}

export function computeRhythmScore(hookText: string, bodyText: string): {
  score: number;
  label: string;
} {
  const hookMetrics = analyzeHookMetrics(hookText);
  const longPara = findLongParagraphIndex(bodyText);
  let score = 95;
  if (!hookMetrics.isOk) score -= 8;
  if (longPara) score -= 8;
  const paragraphs = bodyText.split(/\n\n+/).filter((p) => p.trim().length > 0);
  if (paragraphs.length < 2) score -= 4;
  score = Math.max(62, Math.min(98, score));

  const label = score >= 90 ? '최적' : score >= 82 ? '매우 좋음' : score >= 72 ? '양호' : '호흡 조절 필요';
  return { score, label };
}

export function generateHooksFromTopic(
  topicInput: string,
  tags: string[],
  tone: string,
): {
  candidates: HookCandidate[];
  outline: string[];
  title: string;
  keyTakeaway: string;
  bodyDraft: string;
} {
  const normalized = topicInput.trim();
  if (!normalized || normalized.includes('뽀모도로') || normalized.includes('밤샘')) {
    return {
      candidates: [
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
      ],
      outline: ['1. 3초 훅', '2. 공감 문제', '3. 핵심 불릿 3개', '4. 반전 팁', '5. 저장 CTA'],
      title: 'Z세대 시간관리 숏폼 대본',
      keyTakeaway: "한 줄 핵심 결론: 대학생은 '계획표'가 아니라 '시작 5분 루틴'에 반응한다",
      bodyDraft:
        '매번 거창한 주간 계획표부터 세우니까 월요일 저녁부터 지칩니다. 딱 5분만 책상에 앉는 루틴으로 바꿔보세요.\n\n아침에 일어나자마자 오늘 할 일 열 가지를 전부 적고 시간대별로 색깔을 칠하는 과정 자체가 이미 에너지를 다 써버리는 원인이 됩니다.',
    };
  }

  // Extract concise keyword phrase
  const cleanedTopic = normalized
    .replace(/[.,!?…]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .join(' ');

  const shortKeyword = cleanedTopic || '콘텐츠 루틴';
  const hasReversal = tags.includes('#반전');
  const hasStory = tags.includes('#경험담');

  const candidates: HookCandidate[] = [
    {
      id: 'cand-1',
      type_label: hasReversal ? '① 반전형 · 강조' : '① 반전형',
      hook_text: `“${shortKeyword}, 열심히 할수록 손해 보는 진짜 이유”`,
    },
    {
      id: 'cand-2',
      type_label: '② 손실회피형',
      hook_text: `“아직도 ${shortKeyword} 때문에 시간 버리고 있다면?”`,
    },
    {
      id: 'cand-3',
      type_label: '③ 숫자형 · 추천',
      recommended: true,
      hook_text: `“딱 3분만 바꿔도 ${shortKeyword} 반응이 달라집니다”`,
    },
  ];

  const outline =
    tone === '정보형(요약)'
      ? ['1. 3초 훅', '2. 핵심 요약 1줄', '3. 실전 체크리스트 3개', '4. 흔한 실수', '5. 저장 CTA']
      : hasStory
        ? ['1. 3초 훅', '2. 실패 경험담', '3. 전환점 1가지', '4. 바로 쓰는 팁', '5. 댓글 유도 CTA']
        : ['1. 3초 훅', '2. 공감 문제', '3. 핵심 불릿 3개', '4. 반전 팁', '5. 저장 CTA'];

  return {
    candidates,
    outline,
    title: `${shortKeyword} 숏폼 대본`,
    keyTakeaway: `한 줄 핵심 결론: 독자는 복잡한 설명보다 '${shortKeyword}'의 첫 3분 실행법에 반응한다`,
    bodyDraft: `${normalized}\n\n대부분 처음부터 완벽하게 해내려고 하다가 시작 단계에서 에너지를 다 써버리는 경우가 많습니다. 오늘 딱 한 가지 기준만 남기고 나머지는 과감히 덜어내 보세요.`,
  };
}

export function refineScriptWithPolish(hookText: string, bodyText: string): {
  hook_text: string;
  body_text: string;
} {
  const paragraphs = bodyText
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      if (p.length >= 60) {
        return splitParagraphIntoTwo(p);
      }
      return p;
    });

  return {
    hook_text: hookText.trim(),
    body_text: paragraphs.join('\n\n'),
  };
}
