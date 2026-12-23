import axios, { type AxiosInstance } from 'axios';
import type {
  ApiErrorResponse,
  AuthErrorCode,
  AuthSession,
  DemoAccountCredentials,
  LoginFormValues,
  RegisterFormValues,
  UserProfile,
} from '../types/auth';
import { normalizeEmail } from '../utils/validation';

interface MockStoredUser {
  profile: UserProfile;
  password: string;
}

interface AuthApiSuccessPayload {
  token: string;
  user: UserProfile;
  expiresAt?: string;
}

const DEFAULT_API_BASE_URL = 'http://localhost:8001';
const MOCK_USERS_STORAGE_KEY = 'dio_auth_mock_users_v1';
const SESSION_DURATION_MS = 1000 * 60 * 60 * 8; // 8 horas

const API_BASE_URL =
  typeof import.meta.env.VITE_API_BASE_URL === 'string' &&
  import.meta.env.VITE_API_BASE_URL.trim().length > 0
    ? import.meta.env.VITE_API_BASE_URL.trim()
    : DEFAULT_API_BASE_URL;

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';

export const AUTH_API_CONFIG = {
  baseUrl: API_BASE_URL,
  useMockApi: USE_MOCK_API,
} as const;

export const DEMO_ACCOUNT: DemoAccountCredentials = {
  name: 'Marina Costa',
  email: 'dev.react@dio.me',
  password: 'Dio@2026',
};

export const MOCK_CONFLICT_EMAIL = 'existing@dio.me';
export const MOCK_NETWORK_ERROR_EMAIL = 'offline@dio.me';

const INITIAL_MOCK_USERS: readonly MockStoredUser[] = [
  {
    profile: {
      id: 'usr-dio-001',
      name: DEMO_ACCOUNT.name,
      email: DEMO_ACCOUNT.email,
      role: 'Desenvolvedora Front-End',
      track: 'Formação React Developer',
      level: 14,
      xp: 12480,
      completedChallenges: 9,
      createdAt: '2026-01-15T14:30:00.000Z',
    },
    password: DEMO_ACCOUNT.password,
  },
  {
    profile: {
      id: 'usr-dio-002',
      name: 'Lucas Andrade',
      email: MOCK_CONFLICT_EMAIL,
      role: 'Engenheiro Full Stack',
      track: 'Formação TypeScript Fullstack',
      level: 19,
      xp: 18920,
      completedChallenges: 14,
      createdAt: '2025-11-04T10:15:00.000Z',
    },
    password: DEMO_ACCOUNT.password,
  },
];

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export class AuthApiError extends Error {
  public readonly code: AuthErrorCode;
  public readonly statusCode: number;
  public readonly fieldErrors?: Partial<Record<string, string>>;

  constructor(
    message: string,
    code: AuthErrorCode,
    statusCode: number,
    fieldErrors?: Partial<Record<string, string>>
  ) {
    super(message);
    this.name = 'AuthApiError';
    this.code = code;
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return isRecord(value) && typeof value.message === 'string';
}

function isUserProfile(value: unknown): value is UserProfile {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.role === 'string' &&
    typeof value.track === 'string' &&
    typeof value.level === 'number' &&
    typeof value.xp === 'number' &&
    typeof value.completedChallenges === 'number' &&
    typeof value.createdAt === 'string'
  );
}

function isMockStoredUser(value: unknown): value is MockStoredUser {
  return (
    isRecord(value) &&
    typeof value.password === 'string' &&
    isUserProfile(value.profile)
  );
}

function simulateLatency(minMs = 650, maxMs = 950): Promise<void> {
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => {
    window.setTimeout(resolve, delay);
  });
}

function readMockUsers(): MockStoredUser[] {
  if (typeof window === 'undefined') {
    return [...INITIAL_MOCK_USERS];
  }

  try {
    const raw = window.localStorage.getItem(MOCK_USERS_STORAGE_KEY);
    if (!raw) {
      return [...INITIAL_MOCK_USERS];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...INITIAL_MOCK_USERS];
    }

    const validUsers = parsed.filter(isMockStoredUser);
    const knownEmails = new Set(validUsers.map((item) => normalizeEmail(item.profile.email)));
    const merged = [...validUsers];

    for (const seedUser of INITIAL_MOCK_USERS) {
      if (!knownEmails.has(normalizeEmail(seedUser.profile.email))) {
        merged.push(seedUser);
      }
    }

    return merged;
  } catch {
    return [...INITIAL_MOCK_USERS];
  }
}

function saveMockUsers(users: MockStoredUser[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Armazenamento indisponível no navegador; segue apenas em memória na sessão atual.
  }
}

function generateMockToken(userId: string): string {
  const timestamp = Date.now().toString(36);
  const entropy = Math.random().toString(36).slice(2, 10);
  return `dio_jwt_${userId}_${timestamp}_${entropy}`;
}

export function normalizeApiError(error: unknown): AuthApiError {
  if (error instanceof AuthApiError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const responseData: unknown = error.response?.data;
    const serverPayload = isApiErrorResponse(responseData) ? responseData : undefined;

    if (!error.response || error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
      return new AuthApiError(
        'Não foi possível conectar ao servidor de autenticação. Verifique sua conexão ou a disponibilidade da API.',
        'NETWORK_ERROR',
        0
      );
    }

    if (status === 401) {
      return new AuthApiError(
        serverPayload?.message ??
          'E-mail ou senha inválidos. Verifique suas credenciais e tente novamente.',
        'INVALID_CREDENTIALS',
        401,
        serverPayload?.fieldErrors
      );
    }

    if (status === 409) {
      return new AuthApiError(
        serverPayload?.message ??
          'Este endereço de e-mail já está cadastrado. Faça login ou informe outro e-mail.',
        'EMAIL_ALREADY_EXISTS',
        409,
        serverPayload?.fieldErrors
      );
    }

    if (status === 400 || status === 422) {
      return new AuthApiError(
        serverPayload?.message ?? 'Revise os dados informados no formulário.',
        'VALIDATION_ERROR',
        status,
        serverPayload?.fieldErrors
      );
    }

    if (typeof status === 'number' && status >= 500) {
      return new AuthApiError(
        serverPayload?.message ??
          'O servidor encontrou uma instabilidade temporária. Tente novamente em instantes.',
        'SERVER_ERROR',
        status
      );
    }

    return new AuthApiError(
      serverPayload?.message ?? 'Não foi possível concluir a autenticação.',
      serverPayload?.code ?? 'UNKNOWN_ERROR',
      status ?? 0,
      serverPayload?.fieldErrors
    );
  }

  if (error instanceof Error) {
    return new AuthApiError(error.message, 'UNKNOWN_ERROR', 0);
  }

  return new AuthApiError(
    'Ocorreu um erro inesperado ao processar a solicitação.',
    'UNKNOWN_ERROR',
    0
  );
}

async function mockLogin(values: LoginFormValues): Promise<AuthSession> {
  await simulateLatency();

  const normalizedEmail = normalizeEmail(values.email);

  if (normalizedEmail === MOCK_NETWORK_ERROR_EMAIL) {
    throw new AuthApiError(
      'Serviço temporariamente indisponível. Não foi possível estabelecer conexão com a API.',
      'NETWORK_ERROR',
      0
    );
  }

  const users = readMockUsers();
  const matched = users.find(
    (entry) =>
      normalizeEmail(entry.profile.email) === normalizedEmail &&
      entry.password === values.password
  );

  if (!matched) {
    throw new AuthApiError(
      'E-mail ou senha inválidos. Confira os dados digitados ou use a conta de teste.',
      'INVALID_CREDENTIALS',
      401
    );
  }

  return {
    token: generateMockToken(matched.profile.id),
    user: matched.profile,
    expiresAt: new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
    persisted: values.rememberMe,
    source: 'mock',
  };
}

async function mockRegister(values: RegisterFormValues): Promise<AuthSession> {
  await simulateLatency(750, 1050);

  const normalizedEmail = normalizeEmail(values.email);

  if (normalizedEmail === MOCK_NETWORK_ERROR_EMAIL) {
    throw new AuthApiError(
      'Serviço temporariamente indisponível. Não foi possível concluir o cadastro agora.',
      'NETWORK_ERROR',
      0
    );
  }

  const users = readMockUsers();
  const alreadyExists = users.some(
    (entry) => normalizeEmail(entry.profile.email) === normalizedEmail
  );

  if (alreadyExists) {
    throw new AuthApiError(
      'Já existe uma conta cadastrada com este e-mail. Tente entrar ou utilize outro endereço.',
      'EMAIL_ALREADY_EXISTS',
      409,
      { email: 'Este e-mail já está em uso.' }
    );
  }

  const createdAt = new Date().toISOString();
  const newUser: UserProfile = {
    id: `usr-dio-${Date.now().toString(36)}`,
    name: values.name.trim(),
    email: normalizedEmail,
    role: 'Desenvolvedor(a) em Formação',
    track: 'Trilha React & TypeScript',
    level: 1,
    xp: 250,
    completedChallenges: 1,
    createdAt,
  };

  saveMockUsers([...users, { profile: newUser, password: values.password }]);

  return {
    token: generateMockToken(newUser.id),
    user: newUser,
    expiresAt: new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
    persisted: true,
    source: 'mock',
  };
}

export const authService = {
  async login(values: LoginFormValues): Promise<AuthSession> {
    if (USE_MOCK_API) {
      return mockLogin(values);
    }

    try {
      const { data } = await apiClient.post<AuthApiSuccessPayload>('/auth/login', {
        email: normalizeEmail(values.email),
        password: values.password,
      });

      return {
        token: data.token,
        user: data.user,
        expiresAt:
          data.expiresAt ?? new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
        persisted: values.rememberMe,
        source: 'api',
      };
    } catch (error: unknown) {
      throw normalizeApiError(error);
    }
  },

  async register(values: RegisterFormValues): Promise<AuthSession> {
    if (USE_MOCK_API) {
      return mockRegister(values);
    }

    try {
      const { data } = await apiClient.post<AuthApiSuccessPayload>('/auth/register', {
        name: values.name.trim(),
        email: normalizeEmail(values.email),
        password: values.password,
      });

      return {
        token: data.token,
        user: data.user,
        expiresAt:
          data.expiresAt ?? new Date(Date.now() + SESSION_DURATION_MS).toISOString(),
        persisted: true,
        source: 'api',
      };
    } catch (error: unknown) {
      throw normalizeApiError(error);
    }
  },
};
