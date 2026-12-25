import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";

import { useToast } from "../context/UIContext";
import { coverLetterApi } from "../services/coverLetters";
import type {
  CoverLetter,
  CoverLetterResponse,
  CreateCoverLetterPayload,
  ImproveCoverLetterPayload,
  UpdateCoverLetterPayload,
} from "../services/coverLetters";

export interface UpdateCoverLetterVariables {
  id: string;
  payload: UpdateCoverLetterPayload;
}

export interface ImproveCoverLetterVariables {
  id: string;
  payload: ImproveCoverLetterPayload;
}

export const coverLetterKeys = {
  all: ["cover-letters"],
  list: (): string[] => ["cover-letters", "list"],
};

// Fetch the current user's saved cover letters, newest first.
export function useCoverLetters(): UseQueryResult<CoverLetter[]> {
  return useQuery({
    queryKey: coverLetterKeys.list(),
    queryFn: (): Promise<CoverLetter[]> =>
      coverLetterApi.list().then((data) => data.coverLetters),
  });
}

// Generate a new cover letter and prepend it to the cached list.
export function useCreateCoverLetter(): UseMutationResult<
  CoverLetterResponse,
  Error,
  CreateCoverLetterPayload
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (
      payload: CreateCoverLetterPayload
    ): Promise<CoverLetterResponse> => coverLetterApi.create(payload),
    onSuccess: (data: CoverLetterResponse): void => {
      queryClient.setQueryData<CoverLetter[]>(
        coverLetterKeys.list(),
        (current): CoverLetter[] | undefined => {
          if (!current) {
            return [data.coverLetter];
          }

          return [
            data.coverLetter,
            ...current.filter((item) => item.id !== data.coverLetter.id),
          ];
        }
      );
      queryClient.invalidateQueries({ queryKey: coverLetterKeys.all });
      toast.success("Cover letter ready", `${data.coverLetter.jobTitle} at ${data.coverLetter.companyName}`);
    },
    onError: (error: Error): void => {
      toast.error("Couldn't generate cover letter", error.message);
    },
  });
}

// Save manual edits to an existing cover letter.
export function useUpdateCoverLetter(): UseMutationResult<
  CoverLetterResponse,
  Error,
  UpdateCoverLetterVariables
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (variables: UpdateCoverLetterVariables): Promise<CoverLetterResponse> =>
      coverLetterApi.update(variables.id, variables.payload),
    onSuccess: (data: CoverLetterResponse): void => {
      queryClient.setQueryData<CoverLetter[]>(
        coverLetterKeys.list(),
        (current): CoverLetter[] | undefined => {
          if (!current) {
            return current;
          }

          return current.map((item) =>
            item.id === data.coverLetter.id ? data.coverLetter : item
          );
        }
      );
      queryClient.invalidateQueries({ queryKey: coverLetterKeys.all });
      toast.success("Cover letter saved");
    },
    onError: (error: Error): void => {
      toast.error("Couldn't save cover letter", error.message);
    },
  });
}

// Rewrite a cover letter with AI guidance and store the result.
export function useImproveCoverLetter(): UseMutationResult<
  CoverLetterResponse,
  Error,
  ImproveCoverLetterVariables
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (
      variables: ImproveCoverLetterVariables
    ): Promise<CoverLetterResponse> =>
      coverLetterApi.improve(variables.id, variables.payload),
    onSuccess: (data: CoverLetterResponse): void => {
      queryClient.setQueryData<CoverLetter[]>(
        coverLetterKeys.list(),
        (current): CoverLetter[] | undefined => {
          if (!current) {
            return current;
          }

          return current.map((item) =>
            item.id === data.coverLetter.id ? data.coverLetter : item
          );
        }
      );
      queryClient.invalidateQueries({ queryKey: coverLetterKeys.all });
      toast.success("Cover letter improved");
    },
    onError: (error: Error): void => {
      toast.error("Couldn't improve cover letter", error.message);
    },
  });
}

// Delete one saved cover letter and remove it from the cache.
export function useDeleteCoverLetter(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (id: string): Promise<void> => coverLetterApi.remove(id),
    onSuccess: (_data: void, id: string): void => {
      queryClient.setQueryData<CoverLetter[]>(
        coverLetterKeys.list(),
        (current): CoverLetter[] | undefined => {
          if (!current) {
            return current;
          }

          return current.filter((item) => item.id !== id);
        }
      );
      queryClient.invalidateQueries({ queryKey: coverLetterKeys.all });
      toast.info("Cover letter deleted");
    },
    onError: (error: Error): void => {
      toast.error("Couldn't delete cover letter", error.message);
    },
  });
}
