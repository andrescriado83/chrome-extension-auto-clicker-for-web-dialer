import { createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// The backend is a Chrome extension project — settings are stored in chrome.storage,
// not the canister. These hooks provide local state management.
export function useAutoClickerSettings() {
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();

  // Read from local storage as fallback (extension manages state via chrome.storage)
  const { data: enabled = true, isLoading } = useQuery<boolean>({
    queryKey: ["autoClickerEnabled"],
    queryFn: async () => {
      // actor has no backend methods yet; default to true
      void actor;
      void isFetching;
      return true;
    },
    staleTime: Number.POSITIVE_INFINITY,
  });

  const { mutateAsync: toggle, isPending: isToggling } = useMutation({
    mutationFn: async (newEnabled: boolean) => {
      return newEnabled;
    },
    onSuccess: (newEnabled: boolean) => {
      queryClient.setQueryData(["autoClickerEnabled"], newEnabled);
    },
  });

  return {
    enabled,
    isLoading,
    toggle,
    isToggling,
  };
}
