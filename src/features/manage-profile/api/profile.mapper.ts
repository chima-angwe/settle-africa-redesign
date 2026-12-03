import { ApiError } from "@/shared/api";
import type {
  UpdateBusinessFormInput,
  UpdateBusinessRequest,
  UpdateBusinessResponseDto,
  UpdateBusinessResult,
} from "./profile.types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function mapUpdateBusinessInputToRequest(
  input: UpdateBusinessFormInput,
): UpdateBusinessRequest {
  return {
    business: {
      phone: input.phone.trim(),
      address: input.address.trim(),
      do: input.dateOfIncorporation.trim(),
    },
    authdata: {
      biotoken: input.biotoken.trim(),
    },
  };
}

function isValidUpdateBusinessResponse(
  value: unknown,
): value is UpdateBusinessResponseDto {
  if (!isRecord(value)) {
    return false;
  }

  return typeof value.status === "string" && typeof value.message === "string";
}

export function mapUpdateBusinessResponseToDomain(
  dto: unknown,
): UpdateBusinessResult {
  if (!isValidUpdateBusinessResponse(dto)) {
    throw new ApiError({
      message: "Unexpected business update response structure from server.",
      code: "INVALID_RESPONSE",
      details: dto,
    });
  }

  if (dto.status.trim().toLowerCase() !== "success") {
    throw new ApiError({
      message: dto.message || "Unable to update business details.",
      code: "BAD_REQUEST",
      details: dto,
    });
  }

  return {
    status: dto.status,
    message: dto.message,
  };
}
