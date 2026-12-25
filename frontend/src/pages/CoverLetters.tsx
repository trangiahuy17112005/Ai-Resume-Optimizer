import { useCallback, useEffect, useMemo, useState } from "react";
import type { MouseEvent, ReactElement, ReactNode } from "react";
import { ArrowLeft, Mail, Plus, X } from "lucide-react";

import { PageHeader } from "../components/layout/PageHeader";
import { CoverLetterForm } from "../components/cover-letter/CoverLetterForm";
import { CoverLetterHistory } from "../components/cover-letter/CoverLetterHistory";
import { CoverLetterDetail } from "../components/cover-letter/CoverLetterDetail";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Skeleton } from "../components/ui/Skeleton";
import { useCoverLetters } from "../hooks/useCoverLetters";
import { coverLetterToneLabel } from "../lib/coverLetter";
import { relativeTime } from "../lib/utils";
import type { CoverLetter } from "../services/coverLetters";

interface CoverLetterFormModalProps {
  onClose: () => void;
  children: ReactNode;
}

export default function CoverLetters(): ReactElement {
  const { data: coverLetters, isLoading, error, refetch } = useCoverLetters();
  const [selectedLetterId, setSelectedLetterId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);

  const letterList = useMemo(
    (): CoverLetter[] => (coverLetters ? coverLetters : []),
    [coverLetters]
  );

  const selectedLetter = useMemo((): CoverLetter | null => {
    if (selectedLetterId === null) return null;
    const found = letterList.find((item) => item.id === selectedLetterId);
    return found ? found : null;
  }, [letterList, selectedLetterId]);

  const openForm = useCallback((): void => setIsFormOpen(true), []);
  const closeForm = useCallback((): void => setIsFormOpen(false), []);
  const openLetter = useCallback(
    (id: string): void => setSelectedLetterId(id),
    []
  );
  const backToList = useCallback((): void => setSelectedLetterId(null), []);

  function handleCreated(letter: CoverLetter): void {
    setIsFormOpen(false);
    setSelectedLetterId(letter.id);
  }

  function handleDeleted(id: string): void {
    if (selectedLetterId === id) {
      setSelectedLetterId(null);
    }
  }

  const isEmptyLibrary = !isLoading && !error && letterList.length === 0;
  const selectedTitle = useMemo((): string => {
    if (!selectedLetter) return "";
    const trimmedTitle = selectedLetter.jobTitle.trim();
    return trimmedTitle.length > 0 ? trimmedTitle : "Untitled role";
  }, [selectedLetter]);

  return (
    <div className="space-y-6">
      {selectedLetter ? (
        <>
          <PageHeader
            title={selectedTitle}
            description={`${letterDescription(selectedLetter)} · Updated ${relativeTime(
              selectedLetter.updatedAt
            )}`}
            actions={
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" onClick={backToList}>
                  <ArrowLeft size={14} /> All cover letters
                </Button>
                <Button type="button" variant="accent" onClick={openForm}>
                  <Plus size={14} /> New letter
                </Button>
              </div>
            }
          />
          <CoverLetterDetail
            key={selectedLetter.id}
            letter={selectedLetter}
            onDeleted={handleDeleted}
          />
        </>
      ) : (
        <>
          <PageHeader
            title="Cover Letters"
            description="Pick a saved cover letter to edit, improve, or export — or write a new one."
            actions={
              isEmptyLibrary ? undefined : (
                <Button type="button" variant="accent" onClick={openForm}>
                  <Plus size={15} /> New letter
                </Button>
              )
            }
          />

          {isLoading ? (
            <ListSkeleton />
          ) : error ? (
            <EmptyState
              icon={Mail}
              title="Couldn't load saved cover letters"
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
          ) : letterList.length === 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="min-w-0 lg:col-span-5 lg:sticky lg:top-4">
                <CoverLetterForm onCreated={handleCreated} />
              </div>
              <div className="min-w-0 lg:col-span-7">
                <EmptyState
                  icon={Mail}
                  title="No cover letter yet"
                  description="Choose a resume version and target role on the left to generate a tailored cover letter grounded in your real experience."
                />
              </div>
            </div>
          ) : (
            <CoverLetterHistory
              coverLetters={letterList}
              onSelect={openLetter}
              onDeleted={handleDeleted}
            />
          )}
        </>
      )}

      {isFormOpen && (
        <CoverLetterFormModal onClose={closeForm}>
          <CoverLetterForm onCreated={handleCreated} />
        </CoverLetterFormModal>
      )}
    </div>
  );
}

function letterDescription(letter: CoverLetter): string {
  const trimmedCompany = letter.companyName.trim();

  if (trimmedCompany.length > 0) {
    return `${trimmedCompany} · ${coverLetterToneLabel(letter.tone)} tone`;
  }

  return `${coverLetterToneLabel(letter.tone)} tone`;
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

function CoverLetterFormModal({
  onClose,
  children,
}: CoverLetterFormModalProps): ReactElement {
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
      aria-label="New cover letter"
    >
      <div className="relative w-full max-w-xl my-auto">
        <Button
          type="button"
          variant="ghost"
          size="iconSm"
          aria-label="Close new cover letter form"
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
