import type { AuthActionResult } from '../hooks/useAuth';
import type {
  AuthView,
  FeedbackMessage,
  LoginFormValues,
  RegisterFormValues,
} from '../types/auth';
import { FeedbackBanner } from './FeedbackBanner';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

interface AuthCardProps {
  view: Extract<AuthView, 'login' | 'register'>;
  isSubmitting: boolean;
  feedback: FeedbackMessage | null;
  onSubmitLogin: (values: LoginFormValues) => Promise<AuthActionResult>;
  onSubmitRegister: (values: RegisterFormValues) => Promise<AuthActionResult>;
  onNavigate: (nextView: 'login' | 'register') => void;
  onClearFeedback: () => void;
}

export function AuthCard({
  view,
  isSubmitting,
  feedback,
  onSubmitLogin,
  onSubmitRegister,
  onNavigate,
  onClearFeedback,
}: AuthCardProps) {
  const isLogin = view === 'login';

  return (
    <section
      aria-labelledby="auth-card-title"
      className="w-full rounded-xl border border-white/10 bg-[#262038] p-6 sm:p-8"
    >
      <div
        role="tablist"
        aria-label="Alternar entre entrar e criar conta"
        className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-[#1E192C] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isLogin}
          disabled={isSubmitting}
          onClick={() => onNavigate('login')}
          className={`min-h-[40px] rounded-md px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-150 disabled:opacity-60 ${
            isLogin
              ? 'bg-[#262038] text-white'
              : 'text-white/65 hover:text-white'
          }`}
        >
          Entrar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isLogin}
          disabled={isSubmitting}
          onClick={() => onNavigate('register')}
          className={`min-h-[40px] rounded-md px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-150 disabled:opacity-60 ${
            !isLogin
              ? 'bg-[#262038] text-white'
              : 'text-white/65 hover:text-white'
          }`}
        >
          Criar conta
        </button>
      </div>

      <div className="mb-6">
        <h2 id="auth-card-title" className="text-2xl font-bold tracking-tight text-white">
          {isLogin ? 'Faça seu login' : 'Comece agora grátis'}
        </h2>
        <p className="mt-1.5 text-sm text-white/70">
          {isLogin
            ? 'Entre com suas credenciais para acessar o painel da trilha.'
            : 'Preencha os campos abaixo para criar sua conta e testar a sessão.'}
        </p>
      </div>

      {feedback ? (
        <div className="mb-5">
          <FeedbackBanner feedback={feedback} onDismiss={onClearFeedback} />
        </div>
      ) : null}

      {isLogin ? (
        <LoginForm
          isSubmitting={isSubmitting}
          onSubmitLogin={onSubmitLogin}
          onSwitchToRegister={() => onNavigate('register')}
          onClearFeedback={onClearFeedback}
        />
      ) : (
        <RegisterForm
          isSubmitting={isSubmitting}
          onSubmitRegister={onSubmitRegister}
          onSwitchToLogin={() => onNavigate('login')}
        />
      )}
    </section>
  );
}
