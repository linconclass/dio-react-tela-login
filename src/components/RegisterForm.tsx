import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import type { AuthActionResult } from '../hooks/useAuth';
import type { PasswordStrength, RegisterFormValues } from '../types/auth';
import {
  evaluatePasswordStrength,
  registerValidationRules,
} from '../utils/validation';

interface RegisterFormProps {
  isSubmitting: boolean;
  onSubmitRegister: (values: RegisterFormValues) => Promise<AuthActionResult>;
  onSwitchToLogin: () => void;
}

const STRENGTH_BAR_COLORS: Record<PasswordStrength['score'], string> = {
  0: 'bg-white/10',
  1: 'bg-[#E4105D]',
  2: 'bg-amber-400',
  3: 'bg-[#23DD7A]/80',
  4: 'bg-[#23DD7A]',
};

export function RegisterForm({
  isSubmitting,
  onSubmitRegister,
  onSwitchToLogin,
}: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const passwordValue = watch('password');
  const strength = evaluatePasswordStrength(passwordValue);

  const handleFormSubmit = async (values: RegisterFormValues) => {
    const result = await onSubmitRegister(values);

    if (!result.ok && result.error?.code === 'EMAIL_ALREADY_EXISTS') {
      setError(
        'email',
        {
          type: 'server',
          message:
            result.error.fieldErrors?.email ??
            'Este endereço de e-mail já está cadastrado.',
        },
        { shouldFocus: true }
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="register-name"
          className="mb-1.5 block text-sm font-medium text-white/90"
        >
          Nome completo
        </label>
        <div className="relative">
          <User
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
            aria-hidden="true"
          />
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Ex.: Ana Silva"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            {...register('name', registerValidationRules.name)}
            className={`min-h-[46px] w-full rounded-lg border bg-[#1E192C] pl-10 pr-4 text-sm text-white placeholder:text-white/40 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.name
                ? 'border-[#E4105D] focus:border-[#E4105D]'
                : 'border-white/15 hover:border-white/30 focus:border-[#23DD7A]'
            }`}
          />
        </div>
        {errors.name ? (
          <p
            id="register-name-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#FF6B9E]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.name.message}</span>
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="register-email"
          className="mb-1.5 block text-sm font-medium text-white/90"
        >
          E-mail
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
            aria-hidden="true"
          />
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="nome@dominio.com"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            {...register('email', registerValidationRules.email)}
            className={`min-h-[46px] w-full rounded-lg border bg-[#1E192C] pl-10 pr-4 text-sm text-white placeholder:text-white/40 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.email
                ? 'border-[#E4105D] focus:border-[#E4105D]'
                : 'border-white/15 hover:border-white/30 focus:border-[#23DD7A]'
            }`}
          />
        </div>
        {errors.email ? (
          <p
            id="register-email-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#FF6B9E]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.email.message}</span>
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="register-password"
          className="mb-1.5 block text-sm font-medium text-white/90"
        >
          Senha
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
            aria-hidden="true"
          />
          <input
            id="register-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Mínimo 6 caracteres com letra e número"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'register-password-error' : 'register-password-strength'
            }
            {...register('password', registerValidationRules.password)}
            className={`min-h-[46px] w-full rounded-lg border bg-[#1E192C] pl-10 pr-12 text-sm text-white placeholder:text-white/40 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.password
                ? 'border-[#E4105D] focus:border-[#E4105D]'
                : 'border-white/15 hover:border-white/30 focus:border-[#23DD7A]'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isSubmitting}
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            aria-pressed={showPassword}
            className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-white/65 transition-colors duration-150 hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div id="register-password-strength" className="mt-2">
          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((segment) => {
              const isFilled = strength.score >= segment;
              const barColor =
                isFilled && strength.score > 0
                  ? STRENGTH_BAR_COLORS[strength.score]
                  : 'bg-white/10';
              return (
                <span
                  key={segment}
                  className={`h-1 rounded-full transition-colors duration-150 ${barColor}`}
                />
              );
            })}
          </div>
          <p className="mt-1 text-xs text-white/65">
            Força da senha: <span className="font-medium text-white/90">{strength.label}</span>
          </p>
        </div>

        {errors.password ? (
          <p
            id="register-password-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#FF6B9E]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.password.message}</span>
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="register-confirm-password"
          className="mb-1.5 block text-sm font-medium text-white/90"
        >
          Confirmar senha
        </label>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
            aria-hidden="true"
          />
          <input
            id="register-confirm-password"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repita sua senha"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword ? 'register-confirm-password-error' : undefined
            }
            {...register(
              'confirmPassword',
              registerValidationRules.confirmPassword(() => getValues('password'))
            )}
            className={`min-h-[46px] w-full rounded-lg border bg-[#1E192C] pl-10 pr-12 text-sm text-white placeholder:text-white/40 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.confirmPassword
                ? 'border-[#E4105D] focus:border-[#E4105D]'
                : 'border-white/15 hover:border-white/30 focus:border-[#23DD7A]'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            disabled={isSubmitting}
            aria-label={
              showConfirmPassword
                ? 'Ocultar confirmação de senha'
                : 'Mostrar confirmação de senha'
            }
            aria-pressed={showConfirmPassword}
            className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-white/65 transition-colors duration-150 hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            {showConfirmPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.confirmPassword ? (
          <p
            id="register-confirm-password-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#FF6B9E]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.confirmPassword.message}</span>
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="register-terms"
          className="flex cursor-pointer items-start gap-2.5 text-sm text-white/80 select-none"
        >
          <input
            id="register-terms"
            type="checkbox"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.acceptTerms)}
            aria-describedby={errors.acceptTerms ? 'register-terms-error' : undefined}
            {...register('acceptTerms', registerValidationRules.acceptTerms)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/30 bg-[#1E192C] accent-[#23DD7A]"
          />
          <span className="leading-snug">
            Concordo com os termos de uso e com a política de privacidade da plataforma.
          </span>
        </label>
        {errors.acceptTerms ? (
          <p
            id="register-terms-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#FF6B9E]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.acceptTerms.message}</span>
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#E4105D] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#c90d52] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Criando sua conta...</span>
          </>
        ) : (
          <span>Criar minha conta</span>
        )}
      </button>

      <p className="pt-1 text-center text-sm text-white/70">
        Já possui cadastro?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          disabled={isSubmitting}
          className="font-semibold text-[#23DD7A] underline-offset-4 transition-colors duration-150 hover:underline disabled:opacity-50"
        >
          Fazer login
        </button>
      </p>
    </form>
  );
}
