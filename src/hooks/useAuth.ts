import { useCallback, useState } from 'react';
import { AuthApiError, authService, normalizeApiError } from '../services/api';
import type {
  AuthErrorCode,
  AuthSession,
  AuthView,
  FeedbackMessage,
  LoginFormValues,
  RegisterFormValues,
} from '../types/auth';

const SESSION_STORAGE_KEY = 'dio_auth_session_v1';

export interface AuthActionResult {
  ok: boolean;
  error?: AuthApiError;
}

export interface UseAuthReturn {
  session: AuthSession | null;
  view: AuthView;
  isSubmitting: boolean;
  feedback: FeedbackMessage | null;
  login: (values: LoginFormValues) => Promise<AuthActionResult>;
  register: (values: RegisterFormValues) => Promise<AuthActionResult>;
  logout: () => void;
  navigateTo: (nextView: AuthView) => void;
  clearFeedback: () => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidStoredSession(value: unknown): value is AuthSession {
  if (!isRecord(value)) return false;
  if (
    typeof value.token !== 'string' ||
    typeof value.expiresAt !== 'string' ||
    typeof value.persisted !== 'boolean' ||
    (value.source !== 'api' && value.source !== 'mock')
  ) {
    return false;
  }

  const user = value.user;
  if (!isRecord(user)) return false;

  const isProfileValid =
    typeof user.id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    typeof user.role === 'string' &&
    typeof user.track === 'string' &&
    typeof user.level === 'number' &&
    typeof user.xp === 'number' &&
    typeof user.completedChallenges === 'number' &&
    typeof user.createdAt === 'string';

  if (!isProfileValid) return false;

  const expiresTimestamp = Date.parse(value.expiresAt);
  return !Number.isNaN(expiresTimestamp) && expiresTimestamp > Date.now();
}

function readPersistedSession(): AuthSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidStoredSession(parsed)) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function persistSession(session: AuthSession): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    if (session.persisted) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Falha silenciosa de storage não impede o uso da sessão em memória.
  }
}

function clearPersistedSession(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Storage indisponível.
  }
}

function getErrorTitle(code: AuthErrorCode): string {
  switch (code) {
    case 'INVALID_CREDENTIALS':
      return 'Credenciais inválidas';
    case 'EMAIL_ALREADY_EXISTS':
      return 'E-mail já cadastrado';
    case 'NETWORK_ERROR':
      return 'Conexão indisponível';
    case 'VALIDATION_ERROR':
      return 'Dados inválidos';
    case 'SERVER_ERROR':
      return 'Instabilidade no servidor';
    default:
      return 'Não foi possível autenticar';
  }
}

export function useAuth(): UseAuthReturn {
  const [session, setSession] = useState<AuthSession | null>(() => readPersistedSession());
  const [view, setView] = useState<AuthView>(() => (session ? 'home' : 'login'));
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const clearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const navigateTo = useCallback(
    (nextView: AuthView) => {
      if (nextView === 'home' && !session) {
        setView('login');
        return;
      }

      setFeedback(null);
      setView(nextView);
    },
    [session]
  );

  const login = useCallback(async (values: LoginFormValues): Promise<AuthActionResult> => {
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const authenticatedSession = await authService.login(values);
      persistSession(authenticatedSession);
      setSession(authenticatedSession);
      setView('home');
      setFeedback({
        type: 'success',
        title: 'Autenticação concluída',
        message: `Bem-vindo(a) de volta, ${authenticatedSession.user.name}.`,
      });
      return { ok: true };
    } catch (error: unknown) {
      const normalized = normalizeApiError(error);
      setFeedback({
        type: 'error',
        title: getErrorTitle(normalized.code),
        message: normalized.message,
        code: normalized.code,
      });
      return { ok: false, error: normalized };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback(async (values: RegisterFormValues): Promise<AuthActionResult> => {
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const createdSession = await authService.register(values);
      persistSession(createdSession);
      setSession(createdSession);
      setView('home');
      setFeedback({
        type: 'success',
        title: 'Conta criada com sucesso',
        message: `Cadastro concluído para ${createdSession.user.name}. Sua sessão já está ativa.`,
      });
      return { ok: true };
    } catch (error: unknown) {
      const normalized = normalizeApiError(error);
      setFeedback({
        type: 'error',
        title: getErrorTitle(normalized.code),
        message: normalized.message,
        code: normalized.code,
      });
      return { ok: false, error: normalized };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearPersistedSession();
    setSession(null);
    setView('login');
    setFeedback({
      type: 'info',
      title: 'Sessão encerrada',
      message: 'Você saiu da sua conta com segurança.',
    });
  }, []);

  return {
    session,
    view,
    isSubmitting,
    feedback,
    login,
    register,
    logout,
    navigateTo,
    clearFeedback,
  };
}
