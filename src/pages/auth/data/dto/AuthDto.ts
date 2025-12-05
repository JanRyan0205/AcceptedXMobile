export interface UserDto {
  _id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  phone?: string;
  graduation_year?: number;
  grade?: string;
  schools_applied_to?: string;
  target_schools?: string;
  name?: string;
  isAPaidMember?: boolean;
  hasAddedCollege?: boolean;
  request_consult?: boolean;
  isConsulted?: boolean;
  form_tracker?: boolean | string | number;
  roleDetails?: {
    role_name?: string;
  };
}

export interface LoginResponseDto {
  response: string;
  data?: UserDto;
  role?: string;
  message?: string;
  token?: string;
  refreshToken?: string;
}

export interface RegisterResponseDto {
  response: string;
  data?: UserDto;
  message?: string;
  token?: string;
  refreshToken?: string;
}

export interface ScoreResponseDto {
  response: string;
  data?: any;
}
