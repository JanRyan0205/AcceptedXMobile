export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  phone?: string;
  graduationYear?: number;
  grade?: string;
  schoolsAppliedTo?: string;
  targetSchools?: string;
  name?: string;
  isAPaidMember?: boolean;
  hasAddedCollege?: boolean;
  requestConsult?: boolean;
  isConsulted?: boolean;
  role?: string;
  formTracker?: boolean | string | number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  graduationYear?: number;
  grade?: string;
}

export interface GoogleLoginData {
  email: string;
  googleId: string;
  firstName?: string;
  lastName?: string;
  picture?: string;
  idToken?: string;
  isConsulted?: boolean;
}
