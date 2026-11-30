import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/AuthContext";
import { fetchRoadmapProgress, updateRoadmapProgress, NodeStatus } from "./api";
import type { UpdateRoadmapProgressInput } from "@prep-os/shared";

export function useRoadmapProgress(key: string) {
  const { user } = useAuth();
  return useQuery<Record<string, NodeStatus>, Error>({
    queryKey: ["roadmap", user?.id, key],
    queryFn: () => fetchRoadmapProgress(key),
    enabled: Boolean(user?.id),
  });
}

export function useUpdateRoadmapProgress() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation<
    Record<string, NodeStatus>,
    Error,
    { key: string; data: UpdateRoadmapProgressInput },
    { previous?: Record<string, NodeStatus> }
  >({
    mutationFn: ({ key, data }) => updateRoadmapProgress(key, data),
    onMutate: async ({ key, data }) => {
      const queryKey = ["roadmap", user?.id, key];
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Record<string, NodeStatus>>(queryKey);
      queryClient.setQueryData<Record<string, NodeStatus>>(queryKey, (old = {}) => ({
        ...old,
        ...data.nodeStatuses,
      }));
      return { previous };
    },
    onError: (_err, variables, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(["roadmap", user?.id, variables.key], context.previous);
      }
    },
    onSettled: (_data, _err, variables) => {
      queryClient.invalidateQueries({ queryKey: ["roadmap", user?.id, variables.key] });
    },
  });
}
