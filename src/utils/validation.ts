import type { RegisterOptions } from 'react-hook-form';
import type {
  LoginFormValues,
  PasswordStrength,
  RegisterFormValues,
} from '../types/auth';

export const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

export const NAME_MIN_LENGTH = 3;
export const PASSWORD_MIN_LENGTH = 6;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(normalizeEmail(value));
}

export function hasLetterAndNumber(value: string): boolean {
  return /[A-Za-z]/.test(value) && /\d/.test(value);
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: 'Não informada' };
  }

  let points = 0;

  if (password.length >= PASSWORD_MIN_LENGTH) points += 1;
  if (password.length >= 10) points += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) points += 1;

  const clampedScore = Math.min(4, Math.max(1, points)) as 1 | 2 | 3 | 4;

  const labels: Record<1 | 2 | 3 | 4, string> = {
    1: 'Fraca',
    2: 'Razoável',
    3: 'Boa',
    4: 'Forte',
  };

  return {
    score: clampedScore,
    label: labels[clampedScore],
  };
}

export function formatXp(xp: number): string {
  return new Intl.NumberFormat('pt-BR').format(xp);
}

export function formatSessionDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Data indisponível';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export interface LoginValidationRules {
  email: RegisterOptions<LoginFormValues, 'email'>;
  password: RegisterOptions<LoginFormValues, 'password'>;
}

export const loginValidationRules: LoginValidationRules = {
  email: {
    required: 'Informe seu e-mail para continuar.',
    validate: {
      format: (value) =>
        isValidEmail(value) || 'Informe um endereço de e-mail válido (ex.: nome@dominio.com).',
    },
  },
  password: {
    required: 'Informe sua senha para continuar.',
    minLength: {
      value: PASSWORD_MIN_LENGTH,
      message: `A senha deve ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres.`,
    },
    validate: {
      noWhitespaceOnly: (value) =>
        value.trim().length >= PASSWORD_MIN_LENGTH ||
        'A senha não pode conter apenas espaços em branco.',
    },
  },
};

export interface RegisterValidationRules {
  name: RegisterOptions<RegisterFormValues, 'name'>;
  email: RegisterOptions<RegisterFormValues, 'email'>;
  password: RegisterOptions<RegisterFormValues, 'password'>;
  confirmPassword: (
    getPassword: () => string
  ) => RegisterOptions<RegisterFormValues, 'confirmPassword'>;
  acceptTerms: RegisterOptions<RegisterFormValues, 'acceptTerms'>;
}

export const registerValidationRules: RegisterValidationRules = {
  name: {
    required: 'Informe seu nome completo.',
    minLength: {
      value: NAME_MIN_LENGTH,
      message: `O nome deve ter no mínimo ${NAME_MIN_LENGTH} caracteres.`,
    },
    validate: {
      trimmedLength: (value) =>
        value.trim().length >= NAME_MIN_LENGTH ||
        'Digite um nome válido sem depender apenas de espaços.',
    },
  },
  email: {
    required: 'Informe seu e-mail.',
    validate: {
      format: (value) =>
        isValidEmail(value) || 'Informe um endereço de e-mail válido (ex.: nome@dominio.com).',
    },
  },
  password: {
    required: 'Crie uma senha para sua conta.',
    minLength: {
      value: PASSWORD_MIN_LENGTH,
      message: `A senha deve ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres.`,
    },
    validate: {
      complexity: (value) =>
        hasLetterAndNumber(value) ||
        'A senha deve combinar pelo menos uma letra e um número.',
    },
  },
  confirmPassword: (getPassword) => ({
    required: 'Confirme a senha digitada.',
    validate: {
      matchesPassword: (value) =>
        value === getPassword() || 'As senhas informadas não coincidem.',
    },
  }),
  acceptTerms: {
    required: 'Você precisa aceitar os termos de uso para criar sua conta.',
  },
};
