import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/shared/api";
import { dashboardKeys } from "@/features/dashboard";
import { profileKeys } from "../api/profile.keys";
import { profileService } from "../api/profile.service";
import type {
  UpdateBusinessRequest,
  UpdateBusinessResult,
} from "../api/profile.types";

export function useUpdateBusinessProfile() {
  const queryClient = useQueryClient();

  return useMutation<UpdateBusinessResult, ApiError, UpdateBusinessRequest>({
    mutationFn: (payload) => profileService.updateBusiness(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: profileKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}
