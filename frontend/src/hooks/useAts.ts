import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";

import { useToast } from "../context/UIContext";
import { atsApi } from "../services/ats";
import type {
  CreateJobMatchPayload,
  JobMatch,
  JobMatchResponse,
} from "../services/ats";

export const atsKeys = {
  matchListPrefix: ["ats", "matches"],
  matches: (resumeId?: string): unknown[] =>
    resumeId ? ["ats", "matches", resumeId] : ["ats", "matches"],
};

// Fetch saved job matches for the current user, optionally for one resume.
export function useJobMatches(
  resumeId?: string
): UseQueryResult<JobMatch[]> {
  return useQuery({
    queryKey: atsKeys.matches(resumeId),
    queryFn: (): Promise<JobMatch[]> =>
      atsApi.listMatches(resumeId).then((data) => data.matches),
  });
}

// Run a new job match and prepend it to every cached match list.
export function useCreateJobMatch(): UseMutationResult<
  JobMatchResponse,
  Error,
  CreateJobMatchPayload
> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (payload: CreateJobMatchPayload): Promise<JobMatchResponse> =>
      atsApi.match(payload),
    onSuccess: (data: JobMatchResponse): void => {
      queryClient.setQueriesData<JobMatch[]>(
        { queryKey: atsKeys.matchListPrefix },
        (current): JobMatch[] | undefined => {
          if (!current) {
            return current;
          }

          return [
            data.match,
            ...current.filter((item) => item.id !== data.match.id),
          ];
        }
      );
      queryClient.invalidateQueries({ queryKey: atsKeys.matchListPrefix });
      toast.success(
        "Match complete",
        `Match score ${data.match.matchScore} / 100`
      );
    },
    onError: (error: Error): void => {
      toast.error("Job match failed", error.message);
    },
  });
}

// Delete one saved job match and remove it from cached lists.
export function useDeleteJobMatch(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (id: string): Promise<void> => atsApi.removeMatch(id),
    onSuccess: (_data: void, id: string): void => {
      queryClient.setQueriesData<JobMatch[]>(
        { queryKey: atsKeys.matchListPrefix },
        (current): JobMatch[] | undefined => {
          if (!current) {
            return current;
          }

          return current.filter((item) => item.id !== id);
        }
      );
      queryClient.invalidateQueries({ queryKey: atsKeys.matchListPrefix });
      toast.info("Match deleted");
    },
    onError: (error: Error): void => {
      toast.error("Couldn't delete match", error.message);
    },
  });
}
