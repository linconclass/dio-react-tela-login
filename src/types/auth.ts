export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_ALREADY_EXISTS'
  | 'NETWORK_ERROR'
  | 'VALIDATION_ERROR'
  | 'SERVER_ERROR'
  | 'UNKNOWN_ERROR';

export type AuthView = 'login' | 'register' | 'home';

export type AuthSource = 'api' | 'mock';

export interface LoginFormValues {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  track: string;
  level: number;
  xp: number;
  completedChallenges: number;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
  expiresAt: string;
  persisted: boolean;
  source: AuthSource;
}

export interface ApiErrorResponse {
  message: string;
  code?: AuthErrorCode;
  statusCode?: number;
  fieldErrors?: Partial<Record<string, string>>;
}

export type FeedbackType = 'success' | 'error' | 'info';

export interface FeedbackMessage {
  type: FeedbackType;
  title: string;
  message: string;
  code?: AuthErrorCode;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
}

export interface DemoAccountCredentials {
  name: string;
  email: string;
  password: string;
}
