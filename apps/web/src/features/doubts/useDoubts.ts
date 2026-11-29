import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/AuthContext";
import {
  fetchDoubts,
  createDoubt,
  updateDoubt,
  deleteDoubt,
  DoubtItem,
} from "./api";
import type { CreateDoubtInput, UpdateDoubtInput } from "@prep-os/shared";

export function useDoubts() {
  const { user } = useAuth();
  return useQuery<DoubtItem[], Error>({
    queryKey: ["doubts", user?.id],
    queryFn: fetchDoubts,
    enabled: Boolean(user?.id),
  });
}

export function useCreateDoubt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation<DoubtItem, Error, CreateDoubtInput>({
    mutationFn: createDoubt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doubts", user?.id] });
    },
  });
}

export function useUpdateDoubt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation<DoubtItem, Error, { id: string; data: UpdateDoubtInput }>({
    mutationFn: ({ id, data }) => updateDoubt(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doubts", user?.id] });
    },
  });
}

export function useDeleteDoubt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation<void, Error, string>({
    mutationFn: deleteDoubt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["doubts", user?.id] });
    },
  });
}
