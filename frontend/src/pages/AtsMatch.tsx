import { useCallback, useEffect, useMemo, useState } from "react";
import type { MouseEvent, ReactElement, ReactNode } from "react";
import { ArrowLeft, Gauge, Plus, Target, X } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import { JobMatchForm } from "../components/ats/JobMatchForm";
import { JobMatchResult } from "../components/ats/JobMatchResult";
import { JobMatchHistory } from "../components/ats/JobMatchHistory";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Skeleton } from "../components/ui/Skeleton";
import { useJobMatches } from "../hooks/useAts";
import { relativeTime } from "../lib/utils";
import type { JobMatch } from "../services/ats";

interface MatchFormModalProps {
  onClose: () => void;
  children: ReactNode;
}

export default function AtsMatch(): ReactElement {
  const { data: matches, isLoading, error, refetch } = useJobMatches();
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);

  const matchList = useMemo(
    (): JobMatch[] => (matches ? matches : []),
    [matches]
  );

  const selectedMatch = useMemo((): JobMatch | null => {
    if (selectedMatchId === null) return null;
    const found = matchList.find((item) => item.id === selectedMatchId);
    return found ? found : null;
  }, [matchList, selectedMatchId]);

  const openForm = useCallback((): void => setIsFormOpen(true), []);
  const closeForm = useCallback((): void => setIsFormOpen(false), []);
  const openMatch = useCallback(
    (id: string): void => setSelectedMatchId(id),
    []
  );
  const backToList = useCallback((): void => setSelectedMatchId(null), []);

  function handleCreated(match: JobMatch): void {
    setIsFormOpen(false);
    setSelectedMatchId(match.id);
  }

  function handleDeleted(id: string): void {
    if (selectedMatchId === id) {
      setSelectedMatchId(null);
    }
  }

  const selectedTitle = useMemo((): string => {
    if (!selectedMatch) return "";
    const trimmedTitle = selectedMatch.jobTitle.trim();
    return trimmedTitle.length > 0 ? trimmedTitle : "Untitled role";
  }, [selectedMatch]);

  const isEmptyLibrary = !isLoading && !error && matchList.length === 0;

  return (
    <div className="space-y-6">
      {selectedMatch ? (
        <>
          <PageHeader
            title={selectedTitle}
            description={`${matchSubtitle(selectedMatch)} · ${
              selectedMatch.matchingKeywords.length
            } matched · ${
              selectedMatch.missingKeywords.length
            } missing keywords`}
            actions={
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" onClick={backToList}>
                  <ArrowLeft size={14} /> All matches
                </Button>
                <Button type="button" variant="accent" onClick={openForm}>
                  <Plus size={14} /> New match
                </Button>
              </div>
            }
          />
          <JobMatchResult match={selectedMatch} />
        </>
      ) : (
        <>
          <PageHeader
            title="ATS Job Matching"
            description="Pick a saved match to review its score, or run a new match."
            actions={
              isEmptyLibrary ? undefined : (
                <Button type="button" variant="accent" onClick={openForm}>
                  <Plus size={15} /> New match
                </Button>
              )
            }
          />

          {isLoading ? (
            <ListSkeleton />
          ) : error ? (
            <EmptyState
              icon={Target}
              title="Couldn't load saved matches"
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
          ) : matchList.length === 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="min-w-0 lg:col-span-5 lg:sticky lg:top-4">
                <JobMatchForm onCreated={handleCreated} />
              </div>
              <div className="min-w-0 lg:col-span-7">
                <EmptyState
                  icon={Gauge}
                  title="No score yet"
                  description="Paste a job description on the left and run a match to see fit score, keyword gaps, and tailored suggestions."
                />
              </div>
            </div>
          ) : (
            <JobMatchHistory
              matches={matchList}
              onSelect={openMatch}
              onDeleted={handleDeleted}
            />
          )}
        </>
      )}

      {isFormOpen && (
        <MatchFormModal onClose={closeForm}>
          <JobMatchForm onCreated={handleCreated} />
        </MatchFormModal>
      )}
    </div>
  );
}

function matchSubtitle(match: JobMatch): string {
  const trimmedCompany = match.companyName.trim();
  const time = relativeTime(match.createdAt);

  if (trimmedCompany.length > 0) {
    return `${trimmedCompany} · ${time}`;
  }

  return time;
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

function MatchFormModal({
  onClose,
  children,
}: MatchFormModalProps): ReactElement {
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
      aria-label="New job match"
    >
      <div className="relative w-full max-w-xl my-auto">
        <Button
          type="button"
          variant="ghost"
          size="iconSm"
          aria-label="Close new match form"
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
