import { useEffect, useMemo, useState } from 'react';
import { BottomNav, DesktopSidebar } from './components/BottomNav';
import { CalendarFeedbackView } from './components/CalendarFeedbackView';
import { DetailsEditorView } from './components/DetailsEditorView';
import { EnrollView } from './components/EnrollView';
import { HomeMarketplaceView } from './components/HomeMarketplaceView';
import { OnboardingView } from './components/OnboardingView';
import { ProfileView } from './components/ProfileView';
import {
  FALLBACK_FEEDBACKS,
  FALLBACK_HOOK_TEMPLATES,
  FALLBACK_SCRIPTS,
  FALLBACK_USER_PROFILE,
} from './data/fallbackData';
import {
  addScriptFeedback,
  computeRhythmScore,
  createScript,
  loadInitialData,
  saveUserProfile,
  updateScript,
  updateScriptFeedback,
} from './services/hooklabService';
import type {
  AppTab,
  ContentFormat,
  HookTemplate,
  Script,
  ScriptFeedback,
  TargetAudience,
  UserProfile,
  WritingTone,
} from './types/hooklab';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(FALLBACK_USER_PROFILE);
  const [templates, setTemplates] = useState<HookTemplate[]>(FALLBACK_HOOK_TEMPLATES);
  const [scripts, setScripts] = useState<Script[]>(FALLBACK_SCRIPTS);
  const [feedbacks, setFeedbacks] = useState<ScriptFeedback[]>(FALLBACK_FEEDBACKS);

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(true);
  const [isSavingOnboarding, setIsSavingOnboarding] = useState<boolean>(false);

  const [activeScriptId, setActiveScriptId] = useState<string>(FALLBACK_SCRIPTS[0].id);
  const [preselectedTemplate, setPreselectedTemplate] = useState<HookTemplate | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  useEffect(() => {
    let mounted = true;
    loadInitialData().then((data) => {
      if (!mounted) return;
      setProfile(data.profile);
      setTemplates(data.templates);
      setScripts(data.scripts);
      setFeedbacks(data.feedbacks);
      if (data.scripts.length > 0) {
        setActiveScriptId(data.scripts[0].id);
      }
      if (data.profile.onboarding_completed) {
        setShowOnboarding(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const activeScript = useMemo(() => {
    return scripts.find((s) => s.id === activeScriptId) ?? scripts[0] ?? FALLBACK_SCRIPTS[0];
  }, [scripts, activeScriptId]);

  const spendCredit = async (reason: string): Promise<boolean> => {
    if (profile.credits < 1) {
      notify('잔여 크레딧이 부족합니다. 프로필에서 크레딧을 충전해 주세요.');
      setActiveTab('profile');
      return false;
    }
    const nextCredits = profile.credits - 1;
    const updated = await saveUserProfile(profile, { credits: nextCredits });
    setProfile(updated);
    notify(`${reason} (잔여 ${nextCredits} 크레딧)`);
    return true;
  };

  const handleCompleteOnboarding = async (selections: {
    writing_tone: WritingTone;
    content_format: ContentFormat;
    target_audience: TargetAudience;
  }) => {
    setIsSavingOnboarding(true);
    try {
      const updated = await saveUserProfile(profile, {
        ...selections,
        credits: Math.max(profile.credits, 5),
        onboarding_completed: true,
      });
      setProfile(updated);
      setShowOnboarding(false);
      setActiveTab('home');
      notify('맞춤 톤과 포맷이 저장되었습니다. 무료 5크레딧 지급 완료!');
    } finally {
      setIsSavingOnboarding(false);
    }
  };

  const handleApplyTemplateFromHome = async (template: HookTemplate) => {
    const ok = await spendCredit('선택한 훅 템플릿을 적용했습니다');
    if (!ok) return;
    setPreselectedTemplate(template);
    setActiveTab('enroll');
  };

  const handleCreateScriptFromEnroll = async (payload: {
    title: string;
    topic_input: string;
    tags: string[];
    content_format: string;
    key_takeaway: string;
    hook_text: string;
    outline_steps: string[];
    body_text: string;
  }) => {
    const score = computeRhythmScore(payload.hook_text, payload.body_text).score;
    const created = await createScript({
      user_id: profile.id,
      title: payload.title,
      topic_input: payload.topic_input,
      tags: payload.tags,
      content_format: payload.content_format,
      key_takeaway: payload.key_takeaway,
      hook_text: payload.hook_text,
      outline_steps: payload.outline_steps,
      body_text: payload.body_text,
      cta_text: '저장해두고 내일 써먹기 (클릭률 6.8%)',
      rhythm_score: score,
      status: 'draft',
      scheduled_at: null,
    });
    setScripts((prev) => [created, ...prev]);
    setActiveScriptId(created.id);
    setPreselectedTemplate(null);
    setActiveTab('editor');
    notify('새 대본 초안이 에디터에 생성되었습니다.');
  };

  const handleUpdateActiveScript = async (patch: Partial<Script>) => {
    const updated = await updateScript(activeScript, patch);
    setScripts((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleApplyFeedbackPatch = async (fb: ScriptFeedback) => {
    if (!fb.suggested_patch) return;
    let patch: Partial<Script> = {};
    if (fb.suggested_patch.includes('클릭률')) {
      patch = { cta_text: fb.suggested_patch };
    } else {
      const nextBody = `${fb.suggested_patch}\n\n${activeScript.body_text}`;
      patch = {
        body_text: nextBody,
        rhythm_score: computeRhythmScore(activeScript.hook_text, nextBody).score,
      };
    }

    const updatedScript = await updateScript(activeScript, patch);
    setScripts((prev) => prev.map((s) => (s.id === updatedScript.id ? updatedScript : s)));

    const updatedFb = await updateScriptFeedback(fb, { is_applied: true, is_resolved: true });
    setFeedbacks((prev) => prev.map((item) => (item.id === updatedFb.id ? updatedFb : item)));
    notify('피드백이 대본에 원클릭 반영되었습니다.');
  };

  const handleToggleFeedbackResolved = async (fb: ScriptFeedback) => {
    const updatedFb = await updateScriptFeedback(fb, { is_resolved: !fb.is_resolved });
    setFeedbacks((prev) => prev.map((item) => (item.id === updatedFb.id ? updatedFb : item)));
  };

  const handleSendComment = async (commentText: string) => {
    const created = await addScriptFeedback({
      script_id: activeScript.id,
      author_name: profile.display_name.slice(1) || profile.display_name,
      author_role: '작성자',
      comment_text: commentText,
    });
    setFeedbacks((prev) => [...prev, created]);
    notify('코멘트가 스레드에 등록되었습니다.');
  };

  const handleConfirmSchedule = async (slotTimeLabel: string, dateNum: number) => {
    const scheduledIso = `2026-12-${String(dateNum).padStart(2, '0')}T${slotTimeLabel}:00+09:00`;
    const updated = await updateScript(activeScript, {
      status: 'scheduled',
      scheduled_at: scheduledIso,
    });
    setScripts((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    notify(`${dateNum}일 ${slotTimeLabel} 골든타임 발행 예약이 확정되었습니다!`);
  };

  const handleUpgradePro = async () => {
    const updated = await saveUserProfile(profile, {
      plan: 'Pro',
      credits: profile.credits + 100,
    });
    setProfile(updated);
    notify('HookLab Pro가 시작되었습니다! (+100 크레딧 지급)');
  };

  const handleTopUpCredits = async () => {
    const updated = await saveUserProfile(profile, {
      credits: profile.credits + 30,
    });
    setProfile(updated);
    notify('30 크레딧 단품 충전이 완료되었습니다.');
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111827]">
      {showOnboarding ? (
        <OnboardingView
          profile={profile}
          isSaving={isSavingOnboarding}
          onComplete={handleCompleteOnboarding}
        />
      ) : (
        <div className="mx-auto flex min-h-screen max-w-7xl">
          <DesktopSidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            profile={profile}
            onOpenOnboarding={() => setShowOnboarding(true)}
          />

          <main className="min-w-0 flex-1 px-4 pt-5 sm:px-6 lg:px-8 lg:pt-7">
            <div className="mx-auto max-w-5xl">
              {activeTab === 'home' && (
                <HomeMarketplaceView
                  profile={profile}
                  templates={templates}
                  onApplyTemplate={handleApplyTemplateFromHome}
                  onCopyHook={() => notify('훅 문구가 클립보드에 복사되었습니다.')}
                />
              )}

              {activeTab === 'enroll' && (
                <EnrollView
                  profile={profile}
                  preselectedTemplate={preselectedTemplate}
                  onClearPreselected={() => setPreselectedTemplate(null)}
                  onTransformSpendCredit={() => spendCredit('3초 훅·아웃라인 변환 완료')}
                  onCreateScript={handleCreateScriptFromEnroll}
                />
              )}

              {activeTab === 'editor' && (
                <DetailsEditorView
                  profile={profile}
                  script={activeScript}
                  onBack={() => setActiveTab('home')}
                  onUpdateScript={handleUpdateActiveScript}
                  onSpendCreditForRefine={() => spendCredit('AI 문장 호흡 다듬기 완료')}
                  onReserveSchedule={async () => {
                    await handleUpdateActiveScript({ status: 'review' });
                    setActiveTab('calendar');
                  }}
                />
              )}

              {activeTab === 'calendar' && (
                <CalendarFeedbackView
                  script={activeScript}
                  feedbacks={feedbacks}
                  onApplyFeedbackPatch={handleApplyFeedbackPatch}
                  onToggleResolved={handleToggleFeedbackResolved}
                  onSendComment={handleSendComment}
                  onConfirmSchedule={handleConfirmSchedule}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  profile={profile}
                  onUpgradePro={handleUpgradePro}
                  onTopUpCredits={handleTopUpCredits}
                  onReopenOnboarding={() => setShowOnboarding(true)}
                />
              )}
            </div>
          </main>

          <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
        </div>
      )}

      {/* Subtle Floating Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#111827] px-4 py-2 text-xs font-semibold text-white shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
