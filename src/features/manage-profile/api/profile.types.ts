export interface UpdateBusinessDetailsPayload {
  phone: string;
  address: string;
  do: string;
}

export interface UpdateBusinessAuthDataPayload {
  biotoken: string;
}

export interface UpdateBusinessRequest {
  business: UpdateBusinessDetailsPayload;
  authdata: UpdateBusinessAuthDataPayload;
}

export interface UpdateBusinessFormInput {
  phone: string;
  address: string;
  dateOfIncorporation: string;
  biotoken: string;
}

export interface UpdateBusinessResponseDto {
  status: string;
  message: string;
}

export interface UpdateBusinessResult {
  status: string;
  message: string;
}
