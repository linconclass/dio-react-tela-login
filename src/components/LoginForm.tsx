import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import type { AuthActionResult } from '../hooks/useAuth';
import { DEMO_ACCOUNT } from '../services/api';
import type { LoginFormValues } from '../types/auth';
import { loginValidationRules } from '../utils/validation';

interface LoginFormProps {
  isSubmitting: boolean;
  onSubmitLogin: (values: LoginFormValues) => Promise<AuthActionResult>;
  onSwitchToRegister: () => void;
  onClearFeedback: () => void;
}

export function LoginForm({
  isSubmitting,
  onSubmitLogin,
  onSwitchToRegister,
  onClearFeedback,
}: LoginFormProps) {
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    clearErrors,
    formState: { errors },
  } = useForm<LoginFormValues>({
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const handleFormSubmit = async (values: LoginFormValues) => {
    const result = await onSubmitLogin(values);

    if (!result.ok && result.error?.code === 'INVALID_CREDENTIALS') {
      setFocus('password');
    }
  };

  const handleFillDemoAccount = () => {
    onClearFeedback();
    clearErrors();
    setValue('email', DEMO_ACCOUNT.email, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue('password', DEMO_ACCOUNT.password, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
    setValue('rememberMe', true, { shouldDirty: true });
  };

  const emailErrorId = errors.email ? 'login-email-error' : undefined;
  const passwordErrorId = errors.password ? 'login-password-error' : undefined;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-5">
      <div>
        <label
          htmlFor="login-email"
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
            id="login-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="nome@dominio.com"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={emailErrorId}
            {...register('email', loginValidationRules.email)}
            className={`min-h-[46px] w-full rounded-lg border bg-[#1E192C] pl-10 pr-4 text-sm text-white placeholder:text-white/40 transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.email
                ? 'border-[#E4105D] focus:border-[#E4105D]'
                : 'border-white/15 hover:border-white/30 focus:border-[#23DD7A]'
            }`}
          />
        </div>
        {errors.email ? (
          <p
            id="login-email-error"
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
          htmlFor="login-password"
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
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Digite sua senha"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={passwordErrorId}
            {...register('password', loginValidationRules.password)}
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
            className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-white/65 transition-colors duration-150 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password ? (
          <p
            id="login-password-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#FF6B9E]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.password.message}</span>
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-4 pt-0.5">
        <label
          htmlFor="login-remember"
          className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-white/80 select-none"
        >
          <input
            id="login-remember"
            type="checkbox"
            disabled={isSubmitting}
            {...register('rememberMe')}
            className="h-4 w-4 rounded border-white/30 bg-[#1E192C] accent-[#23DD7A]"
          />
          <span>Manter sessão neste navegador</span>
        </label>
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
            <span>Validando credenciais...</span>
          </>
        ) : (
          <span>Entrar na conta</span>
        )}
      </button>

      <div className="border-t border-white/10 pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white/85">Conta de demonstração</p>
            <p className="mt-0.5 truncate font-mono text-xs text-white/60">
              {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
            </p>
          </div>
          <button
            type="button"
            onClick={handleFillDemoAccount}
            disabled={isSubmitting}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-[#23DD7A]/40 px-3.5 py-2 text-xs font-semibold text-[#23DD7A] transition-colors duration-150 hover:border-[#23DD7A] hover:bg-[#23DD7A]/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Preencher conta de teste
          </button>
        </div>
      </div>

      <p className="text-center text-sm text-white/70">
        Ainda não tem conta?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          disabled={isSubmitting}
          className="font-semibold text-[#23DD7A] underline-offset-4 transition-colors duration-150 hover:underline disabled:opacity-50"
        >
          Criar conta gratuita
        </button>
      </p>
    </form>
  );
}
