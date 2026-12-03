import { apiClient, dashboardEndpoints } from "@/shared/api";
import { mapDashboardCentralResponseToDomain } from "./dashboard.mapper";
import type {
  DashboardCentralResponseDto,
  DashboardSummary,
} from "./dashboard.types";

export interface GetCentralOptions {
  signal?: AbortSignal;
  skipUnauthorizedHandler?: boolean;
}

export const dashboardService = {
  getCentral: async (
    signalOrOptions?: AbortSignal | GetCentralOptions,
  ): Promise<DashboardSummary> => {
    const options: GetCentralOptions =
      signalOrOptions instanceof AbortSignal
        ? { signal: signalOrOptions }
        : (signalOrOptions ?? {});

    const response = await apiClient.get<DashboardCentralResponseDto>(
      dashboardEndpoints.central,
      {
        signal: options.signal,
        skipUnauthorizedHandler: options.skipUnauthorizedHandler,
      },
    );

    return mapDashboardCentralResponseToDomain(response.data);
  },
};
