import { apiClient, profileEndpoints } from "@/shared/api";
import { mapUpdateBusinessResponseToDomain } from "./profile.mapper";
import type {
  UpdateBusinessRequest,
  UpdateBusinessResponseDto,
  UpdateBusinessResult,
} from "./profile.types";

export const profileService = {
  updateBusiness: async (
    payload: UpdateBusinessRequest,
  ): Promise<UpdateBusinessResult> => {
    const response = await apiClient.post<UpdateBusinessResponseDto>(
      profileEndpoints.updateBusiness,
      payload,
    );

    return mapUpdateBusinessResponseToDomain(response.data);
  },
};
