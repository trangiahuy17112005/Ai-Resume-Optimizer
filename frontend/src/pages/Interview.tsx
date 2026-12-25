import { useCallback, useEffect, useMemo, useState } from "react";
import type { MouseEvent, ReactElement, ReactNode } from "react";
import { ArrowLeft, Bot, Plus, X } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import { InterviewSetupForm } from "../components/interview/InterviewSetupForm";
import { InterviewHistory } from "../components/interview/InterviewHistory";
import { InterviewStats } from "../components/interview/InterviewStats";
import { InterviewSessionDetail } from "../components/interview/InterviewSessionDetail";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Skeleton } from "../components/ui/Skeleton";
import { useInterviews } from "../hooks/useInterviews";
import { interviewSessionTypeLabel } from "../lib/interview";
import { relativeTime } from "../lib/utils";
import type { InterviewSession } from "../services/interviews";

interface InterviewFormModalProps {
  onClose: () => void;
  children: ReactNode;
}

export default function Interview(): ReactElement {
  const { data: sessions, isLoading, error, refetch } = useInterviews();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    null
  );
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);

  const sessionList = useMemo(
    (): InterviewSession[] => (sessions ? sessions : []),
    [sessions]
  );

  const selectedSession = useMemo((): InterviewSession | null => {
    if (selectedSessionId === null) return null;
    const found = sessionList.find((item) => item.id === selectedSessionId);
    return found ? found : null;
  }, [sessionList, selectedSessionId]);

  const openForm = useCallback((): void => setIsFormOpen(true), []);
  const closeForm = useCallback((): void => setIsFormOpen(false), []);
  const openSession = useCallback(
    (id: string): void => setSelectedSessionId(id),
    []
  );
  const backToList = useCallback((): void => setSelectedSessionId(null), []);

  function handleCreated(session: InterviewSession): void {
    setIsFormOpen(false);
    setSelectedSessionId(session.id);
  }

  function handleDeleted(id: string): void {
    if (selectedSessionId === id) {
      setSelectedSessionId(null);
    }
  }

  const isEmptyLibrary = !isLoading && !error && sessionList.length === 0;
  const selectedTitle = useMemo((): string => {
    if (!selectedSession) return "";
    const trimmedTitle = selectedSession.jobTitle.trim();
    return trimmedTitle.length > 0 ? trimmedTitle : "Untitled role";
  }, [selectedSession]);

  return (
    <div className="space-y-6">
      {selectedSession ? (
        <>
          <PageHeader
            title={selectedTitle}
            description={`${sessionDescription(selectedSession)} · Created ${relativeTime(
              selectedSession.createdAt
            )}`}
            actions={
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" onClick={backToList}>
                  <ArrowLeft size={14} /> All interviews
                </Button>
                <Button type="button" variant="accent" onClick={openForm}>
                  <Plus size={14} /> New interview
                </Button>
              </div>
            }
          />
          <InterviewSessionDetail
            key={selectedSession.id}
            session={selectedSession}
          />
        </>
      ) : (
        <>
          <PageHeader
            title="Interview Prep"
            description="Pick a saved session to practice or review feedback — or start a new mock interview."
            actions={
              isEmptyLibrary ? undefined : (
                <Button type="button" variant="accent" onClick={openForm}>
                  <Plus size={15} /> New interview
                </Button>
              )
            }
          />

          {isLoading ? (
            <ListSkeleton />
          ) : error ? (
            <EmptyState
              icon={Bot}
              title="Couldn't load saved interviews"
              description={error.message}
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void refetch()}
                >
                  Try again
                </Button>
              }
            />
          ) : sessionList.length === 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="min-w-0 lg:col-span-5 lg:sticky lg:top-4">
                <InterviewSetupForm onCreated={handleCreated} />
              </div>
              <div className="min-w-0 lg:col-span-7">
                <EmptyState
                  icon={Bot}
                  title="No interview yet"
                  description="Choose a resume version and target role on the left to generate tailored interview questions, then answer them to get AI feedback."
                />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <InterviewStats />
              <InterviewHistory
                sessions={sessionList}
                onSelect={openSession}
                onDeleted={handleDeleted}
              />
            </div>
          )}
        </>
      )}

      {isFormOpen && (
        <InterviewFormModal onClose={closeForm}>
          <InterviewSetupForm onCreated={handleCreated} />
        </InterviewFormModal>
      )}
    </div>
  );
}

function sessionDescription(session: InterviewSession): string {
  const trimmedCompany = session.companyName.trim();
  const companyPrefix =
    trimmedCompany.length > 0 ? `${trimmedCompany} · ` : "";
  const questionCount = session.questions.length;
  const statusLabel =
    session.status === "completed" ? "Completed" : "In progress";

  return `${companyPrefix}${interviewSessionTypeLabel(
    session.sessionType
  )} · ${questionCount} question${questionCount === 1 ? "" : "s"} · ${statusLabel}`;
}

function ListSkeleton(): ReactElement {
  return (
    <div className="space-y-3">
      <Skeleton className="h-[88px] rounded-2xl" />
      <Skeleton className="h-[88px] rounded-2xl" />
      <Skeleton className="h-[88px] rounded-2xl" />
    </div>
  );
}

function InterviewFormModal({
  onClose,
  children,
}: InterviewFormModalProps): ReactElement {
  useEffect((): (() => void) => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return (): void => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>): void {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm sm:items-center"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="New interview session"
    >
      <div className="relative w-full max-w-xl my-auto">
        <Button
          type="button"
          variant="ghost"
          size="iconSm"
          aria-label="Close new interview form"
          onClick={onClose}
          className="absolute right-3 top-3 z-10"
        >
          <X size={14} />
        </Button>
        {children}
      </div>
    </div>
  );
}
