import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";

import { useToast } from "../context/UIContext";
import { interviewApi } from "../services/interviews";
import type {
  CreateInterviewPayload,
  InterviewSession,
  InterviewSessionResponse,
  InterviewStats,
  SubmitInterviewAnswersPayload,
} from "../services/interviews";

export interface SubmitInterviewAnswersVariables {
  id: string;
  payload: SubmitInterviewAnswersPayload;
}

export const interviewKeys = {
  all: ["interviews"],
  listPrefix: ["interviews", "list"],
  list: (): string[] => ["interviews", "list"],
  stats: (): string[] => ["interviews", "stats"],
  detail: (id: string): string[] => ["interviews", "detail", id],
};

function replaceSession(current: InterviewSession[] | undefined, session: InterviewSession): InterviewSession[] | undefined {
  if (!current) {
    return current;
  }

  return current.map((item) => (item.id === session.id ? session : item));
}

// Fetch all saved interview sessions, newest first.
export function useInterviews(): UseQueryResult<InterviewSession[]> {
  return useQuery({
    queryKey: interviewKeys.list(),
    queryFn: (): Promise<InterviewSession[]> =>
      interviewApi.list().then((data) => data.sessions),
  });
}

// Fetch aggregate interview practice stats.
export function useInterviewStats(): UseQueryResult<InterviewStats> {
  return useQuery({
    queryKey: interviewKeys.stats(),
    queryFn: (): Promise<InterviewStats> => interviewApi.stats(),
  });
}

// Fetch one interview session by id.
export function useInterview(id: string): UseQueryResult<InterviewSession> {
  return useQuery({
    queryKey: interviewKeys.detail(id),
    queryFn: (): Promise<InterviewSession> =>
      interviewApi.get(id).then((data) => data.session),
  });
}

// Generate questions with AI and prepend the new session to the list.
export function useCreateInterview(): UseMutationResult<
  InterviewSessionResponse,
  Error,
  CreateInterviewPayload
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (
      payload: CreateInterviewPayload
    ): Promise<InterviewSessionResponse> => interviewApi.create(payload),
    onSuccess: (data: InterviewSessionResponse): void => {
      queryClient.setQueryData<InterviewSession[]>(
        interviewKeys.list(),
        (current): InterviewSession[] | undefined => {
          if (!current) {
            return [data.session];
          }

          return [
            data.session,
            ...current.filter((item) => item.id !== data.session.id),
          ];
        }
      );
      queryClient.invalidateQueries({ queryKey: interviewKeys.listPrefix });
      queryClient.invalidateQueries({ queryKey: interviewKeys.stats() });
      toast.success(
        "Interview ready",
        `${data.session.questions.length} questions generated`
      );
    },
    onError: (error: Error): void => {
      toast.error("Couldn't prepare interview", error.message);
    },
  });
}

// Save draft answers for an in-progress interview session.
export function useSubmitInterviewAnswers(): UseMutationResult<
  InterviewSessionResponse,
  Error,
  SubmitInterviewAnswersVariables
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (
      variables: SubmitInterviewAnswersVariables
    ): Promise<InterviewSessionResponse> =>
      interviewApi.submitAnswers(variables.id, variables.payload),
    onSuccess: (data: InterviewSessionResponse): void => {
      queryClient.setQueryData<InterviewSession>(
        interviewKeys.detail(data.session.id),
        data.session
      );
      queryClient.setQueryData<InterviewSession[]>(
        interviewKeys.list(),
        (current): InterviewSession[] | undefined =>
          replaceSession(current, data.session)
      );
      queryClient.invalidateQueries({ queryKey: interviewKeys.listPrefix });
      toast.success("Answers saved");
    },
    onError: (error: Error): void => {
      toast.error("Couldn't save answers", error.message);
    },
  });
}

// Send all answers to AI for scoring and feedback, completing the session.
export function useCompleteInterview(): UseMutationResult<
  InterviewSessionResponse,
  Error,
  string
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (id: string): Promise<InterviewSessionResponse> =>
      interviewApi.complete(id),
    onSuccess: (data: InterviewSessionResponse): void => {
      queryClient.setQueryData<InterviewSession>(
        interviewKeys.detail(data.session.id),
        data.session
      );
      queryClient.setQueryData<InterviewSession[]>(
        interviewKeys.list(),
        (current): InterviewSession[] | undefined =>
          replaceSession(current, data.session)
      );
      queryClient.invalidateQueries({ queryKey: interviewKeys.listPrefix });
      queryClient.invalidateQueries({ queryKey: interviewKeys.stats() });
      const score = data.session.overallScore;
      const description =
        score !== null ? `Overall score ${score} / 100` : "Feedback is ready";
      toast.success("Interview evaluated", description);
    },
    onError: (error: Error): void => {
      toast.error("Couldn't evaluate interview", error.message);
    },
  });
}

// Delete one saved interview session and remove it from caches.
export function useDeleteInterview(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (id: string): Promise<void> => interviewApi.remove(id),
    onSuccess: (_data: void, id: string): void => {
      queryClient.setQueryData<InterviewSession[]>(
        interviewKeys.list(),
        (current): InterviewSession[] | undefined => {
          if (!current) {
            return current;
          }

          return current.filter((item) => item.id !== id);
        }
      );
      queryClient.removeQueries({ queryKey: interviewKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: interviewKeys.listPrefix });
      queryClient.invalidateQueries({ queryKey: interviewKeys.stats() });
      toast.info("Interview deleted");
    },
    onError: (error: Error): void => {
      toast.error("Couldn't delete interview", error.message);
    },
  });
}
