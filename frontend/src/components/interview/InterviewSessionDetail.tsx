import { useState } from "react";
import type { ChangeEvent, ReactElement } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Save,
  Send,
} from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../ui/Card";
import { Button } from "../ui/Button";
import {
  useCompleteInterview,
  useSubmitInterviewAnswers,
} from "../../hooks/useInterviews";
import type {
  InterviewAnswer,
  InterviewQuestion,
  InterviewSession,
} from "../../services/interviews";

interface InterviewSessionDetailProps {
  session: InterviewSession;
}

interface AnswerDraft {
  questionId: string;
  answer: string;
}

interface FeedbackListCardProps {
  title: string;
  icon: LucideIcon;
  tone: "success" | "warning" | "accent";
  items: string[];
  empty: string;
}

function findAnswer(
  answers: InterviewAnswer[],
  questionId: string
): InterviewAnswer | null {
  const found = answers.find((item) => item.questionId === questionId);
  return found ? found : null;
}

function draftsFromSession(session: InterviewSession): AnswerDraft[] {
  return session.questions.map((question) => {
    const existing = findAnswer(session.answers, question.id);
    return {
      questionId: question.id,
      answer: existing ? existing.answer : "",
    };
  });
}

function draftAnswerFor(drafts: AnswerDraft[], questionId: string): string {
  const found = drafts.find((item) => item.questionId === questionId);
  return found ? found.answer : "";
}

function toneIconClass(tone: "success" | "warning" | "accent"): string {
  if (tone === "success") {
    return "bg-[var(--success-soft)] text-[var(--success)]";
  }

  if (tone === "warning") {
    return "bg-[var(--warning-soft)] text-[var(--warning)]";
  }

  return "bg-[var(--accent-soft)] text-[var(--accent-strong)]";
}

function FeedbackListCard({
  title,
  icon: Icon,
  tone,
  items,
  empty,
}: FeedbackListCardProps): ReactElement {
  return (
    <Card padding="sm" className="h-full">
      <div className="flex items-center gap-2.5 mb-3">
        <div
          className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${toneIconClass(
            tone
          )}`}
        >
          <Icon size={15} />
        </div>
        <CardTitle className="text-base">{title}</CardTitle>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-[var(--ink-muted)]">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="mt-[7px] h-1.5 w-1.5 rounded-full bg-[var(--accent-strong)] shrink-0" />
              <p className="text-sm text-[var(--ink)] leading-relaxed">
                {item}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function InterviewFeedback({
  session,
}: InterviewSessionDetailProps): ReactElement {
  const score = session.overallScore;
  const questionCount = session.questions.length;

  return (
    <div className="space-y-4">
      <Card padding="sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <CardTitle className="text-base">Interview feedback</CardTitle>
            <CardDescription className="mt-0.5">
              AI evaluation across all {questionCount} answer
              {questionCount === 1 ? "" : "s"}
            </CardDescription>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="tabular-nums font-display text-3xl font-semibold text-[var(--success)]">
              {score !== null ? score : "—"}
            </span>
            <span className="text-xs text-[var(--ink-muted)]">/100 overall</span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <FeedbackListCard
          title="Strengths"
          icon={CheckCircle2}
          tone="success"
          items={session.strengths}
          empty="No strengths recorded."
        />
        <FeedbackListCard
          title="Areas to improve"
          icon={AlertCircle}
          tone="warning"
          items={session.weaknesses}
          empty="No improvement areas recorded."
        />
        <FeedbackListCard
          title="General tips"
          icon={Lightbulb}
          tone="accent"
          items={session.generalTips}
          empty="No general tips recorded."
        />
      </div>

      <Card padding="sm">
        <CardHeader className="mb-3">
          <div>
            <CardTitle className="text-base">Question by question</CardTitle>
            <CardDescription className="mt-0.5">
              Your answers with specific AI feedback and scores
            </CardDescription>
          </div>
        </CardHeader>

        <div className="space-y-4">
          {session.questions.map((question, index) => {
            const answer = findAnswer(session.answers, question.id);
            const answerText = answer ? answer.answer : "";
            const feedback = answer ? answer.feedback : "";
            const itemScore = answer ? answer.score : null;

            return (
              <div
                key={question.id}
                className="rounded-2xl border border-[var(--border)] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="h-6 w-6 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[11px] font-semibold tabular flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                        {question.category}
                      </div>
                      <p className="text-sm font-semibold text-[var(--ink)] leading-snug mt-0.5">
                        {question.question}
                      </p>
                    </div>
                  </div>

                  {itemScore !== null && (
                    <span
                      className="inline-flex items-baseline gap-0.5 whitespace-nowrap shrink-0"
                      title="Question score"
                    >
                      <span className="tabular-nums text-sm font-semibold text-emerald-600 [[data-theme=dark]_&]:text-emerald-400">
                        {itemScore}
                      </span>
                      <span className="text-xs font-normal text-[var(--ink-muted)]">
                        /100
                      </span>
                    </span>
                  )}
                </div>

                <div className="mt-3 rounded-xl bg-[var(--surface-2)] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium uppercase tracking-wide text-[var(--ink-muted)]">
                    Your answer
                  </div>
                  <p className="mt-1 text-sm text-[var(--ink)] leading-relaxed whitespace-pre-wrap">
                    {answerText.length > 0
                      ? answerText
                      : "No answer recorded for this question."}
                  </p>
                </div>

                <div className="mt-2.5 flex items-start gap-2">
                  <Bot
                    size={14}
                    className="text-[var(--accent-strong)] shrink-0 mt-0.5"
                  />
                  <p className="text-sm text-[var(--ink)] leading-relaxed whitespace-pre-wrap">
                    {feedback.length > 0
                      ? feedback
                      : "No feedback was returned for this answer."}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export function InterviewSessionDetail({
  session,
}: InterviewSessionDetailProps): ReactElement {
  const submitAnswers = useSubmitInterviewAnswers();
  const completeInterview = useCompleteInterview();
  const [drafts, setDrafts] = useState<AnswerDraft[]>(() =>
    draftsFromSession(session)
  );
  const [formError, setFormError] = useState<string>("");

  if (session.status === "completed") {
    return <InterviewFeedback session={session} />;
  }

  const total = session.questions.length;
  const answeredCount = drafts.reduce((count, draft) => {
    return draft.answer.trim().length > 0 ? count + 1 : count;
  }, 0);
  const hasAnyAnswer = answeredCount > 0;
  const allAnswered = total > 0 && answeredCount === total;
  const remaining = total - answeredCount;
  const progressPct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;
  const isDirty = drafts.some((draft) => {
    const existing = findAnswer(session.answers, draft.questionId);
    const saved = existing ? existing.answer : "";
    return draft.answer.trim() !== saved;
  });
  const isSaving = submitAnswers.isPending || completeInterview.isPending;

  const submitError = submitAnswers.error ? submitAnswers.error.message : "";
  const completeError = completeInterview.error
    ? completeInterview.error.message
    : "";
  const visibleError = formError
    ? formError
    : submitError
      ? submitError
      : completeError;

  function handleDraftChange(questionId: string, value: string): void {
    setDrafts((current) =>
      current.map((draft) =>
        draft.questionId === questionId ? { ...draft, answer: value } : draft
      )
    );
    if (formError) setFormError("");
  }

  async function handleSaveDraft(): Promise<void> {
    const answers = drafts
      .filter((draft) => draft.answer.trim().length > 0)
      .map((draft) => ({
        questionId: draft.questionId,
        answer: draft.answer.trim(),
      }));

    if (answers.length === 0) {
      setFormError("Write at least one answer to save a draft.");
      return;
    }

    setFormError("");

    try {
      const response = await submitAnswers.mutateAsync({
        id: session.id,
        payload: { answers },
      });
      setDrafts(draftsFromSession(response.session));
    } catch {
      /* surfaced via mutation error */
    }
  }

  async function handleFinish(): Promise<void> {
    if (!allAnswered) {
      setFormError("Answer all questions before finishing.");
      return;
    }

    setFormError("");
    const answers = drafts.map((draft) => ({
      questionId: draft.questionId,
      answer: draft.answer.trim(),
    }));

    try {
      await submitAnswers.mutateAsync({
        id: session.id,
        payload: { answers },
      });
      await completeInterview.mutateAsync(session.id);
    } catch {
      /* surfaced via mutation error */
    }
  }

  return (
    <div className="space-y-4">
      <Card padding="sm">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
          <div className="text-sm font-medium text-[var(--ink)]">
            {answeredCount} of {total} question{total === 1 ? "" : "s"} answered
          </div>
          <span className="text-xs text-[var(--ink-muted)] tabular">
            {progressPct}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-[var(--surface-2)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </Card>

      {session.questions.map((question: InterviewQuestion, index: number) => {
        const value = draftAnswerFor(drafts, question.id);
        const answerId = `interview-answer-${question.id}`;

        return (
          <Card key={question.id} padding="sm">
            <div className="flex items-start gap-3">
              <span className="h-7 w-7 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-strong)] text-xs font-semibold tabular flex items-center justify-center shrink-0 mt-0.5">
                {index + 1}
              </span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium tracking-tight bg-[var(--surface-2)] text-[var(--ink-muted)] border border-[var(--border)]">
                    {question.category}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    Question {index + 1} of {total}
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-[var(--ink)] leading-snug">
                  {question.question}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-muted)] leading-relaxed">
                  {question.purpose}
                </p>

                <details className="mt-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2">
                  <summary className="cursor-pointer text-xs font-medium text-[var(--accent-strong)] select-none">
                    Show answer outline
                  </summary>
                  <p className="mt-1.5 text-xs text-[var(--ink)] leading-relaxed whitespace-pre-wrap">
                    {question.answerOutline}
                  </p>
                </details>

                <label htmlFor={answerId} className="sr-only">
                  Your answer to question {index + 1}
                </label>
                <textarea
                  id={answerId}
                  value={value}
                  onChange={(event: ChangeEvent<HTMLTextAreaElement>): void =>
                    handleDraftChange(question.id, event.target.value)
                  }
                  maxLength={8000}
                  rows={5}
                  placeholder="Type your answer here..."
                  disabled={isSaving}
                  className="mt-2.5 w-full min-h-[120px] resize-y rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] outline-none transition-colors focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/15 disabled:opacity-60"
                />
                <div className="mt-1 text-right text-[11px] text-[var(--ink-muted)] tabular">
                  {value.length.toLocaleString()} / 8,000
                </div>
              </div>
            </div>
          </Card>
        );
      })}

      {visibleError && (
        <div className="text-xs text-[var(--danger)] bg-[var(--danger-soft)] rounded-xl px-3 py-2">
          {visibleError}
        </div>
      )}

      <Card padding="sm">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-sm font-medium text-[var(--ink)]">
              {allAnswered
                ? "All questions answered"
                : `${remaining} question${remaining === 1 ? "" : "s"} left`}
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Save a draft anytime. Finishing sends every answer to AI for
              scoring and feedback.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving || !hasAnyAnswer || !isDirty}
              onClick={() => void handleSaveDraft()}
            >
              {submitAnswers.isPending && !completeInterview.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Save size={14} /> Save draft
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="accent"
              size="sm"
              disabled={isSaving || !allAnswered}
              onClick={() => void handleFinish()}
            >
              {completeInterview.isPending ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Evaluating…
                </>
              ) : (
                <>
                  <Send size={14} /> Finish & get feedback
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
